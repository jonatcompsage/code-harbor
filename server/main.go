// Code Harbor as one program, without Node.js. It reads a project, serves the page
// that draws it and tells the page about each saved change. `node start.cjs` does
// the same, and server-test.cjs compares the two.
package main

import (
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"syscall"
	"time"

	harbor "codeharbor"
)

//go:embed GO-LICENSE
var goLicense string

const usage = `code-harbor ["/path/to/project" | https://github.com/owner/name] [--window [app|direct]] [--history 5] [--max-files 500] [--activity counts.json] [--port 7070] [--timelapse [minutes] [--reverse] | --snapshot] [--no-open]`

func version() string {
	var about struct{ Version string }
	json.Unmarshal(harbor.Package, &about)
	return about.Version
}

// The project to map when none was named: the folder this was started in.
func currentFolder() (string, error) {
	real := func(folder string) string {
		if at, err := filepath.EvalSymlinks(folder); err == nil {
			return at
		}
		return folder
	}
	here, err := os.Getwd()
	if err != nil {
		return "", err
	}
	here = real(here)
	home, _ := os.UserHomeDir()
	// Started by a double click, this is the home folder or the whole disk.
	if home != "" && here == real(home) || filepath.Dir(here) == here {
		return "", errors.New(`This is not a project folder. Go to one first, or name it: code-harbor "/path/to/project"`)
	}
	return here, nil
}

var (
	whole    = regexp.MustCompile(`^\d+$`).MatchString
	decimal  = regexp.MustCompile(`^(\d+(\.\d+)?|\.\d+)$`).MatchString
	isRemote = regexp.MustCompile(`(?i)^(https?://|git@|(www\.)?github\.com/)`).MatchString
)

type options struct {
	where, activity, window  string
	count, most, port        int // count and most are -1 when not given
	still, play, back, open_ bool
	minutes                  float64
}

func parse(args []string) (options, error) {
	wrong := errors.New(usage)
	// The Docker image sets both. Elsewhere only this computer can open the map.
	o := options{where: args[0], count: -1, most: -1, minutes: -1, open_: os.Getenv("CODE_HARBOR_HOST") == ""}
	if p := os.Getenv("CODE_HARBOR_PORT"); p != "" {
		n, err := strconv.Atoi(p)
		if err != nil {
			n = -1
		}
		o.port = n
	}
	for i := 1; i < len(args); i++ {
		next := ""
		if i+1 < len(args) {
			next = args[i+1]
		}
		number := func(to *int) error {
			n, err := strconv.Atoi(next)
			if !whole(next) || err != nil {
				return wrong
			}
			*to = n
			i++
			return nil
		}
		var err error
		switch args[i] {
		case "--no-open":
			o.open_ = false
		case "--snapshot":
			o.still = true
		case "--reverse":
			o.play, o.back = true, true
		case "--window":
			o.window = "view"
			if next == "app" || next == "direct" {
				o.window = next
				i++
			}
		case "--timelapse", "--playback":
			o.play = true
			if decimal(next) {
				o.minutes, _ = strconv.ParseFloat(next, 64)
				i++
			}
		case "--history":
			err = number(&o.count)
		case "--max-files":
			err = number(&o.most)
		case "--port":
			err = number(&o.port)
		case "--activity":
			if next == "" {
				return o, wrong
			}
			o.activity, err = filepath.Abs(next)
			i++
		default:
			return o, wrong
		}
		if err != nil {
			return o, err
		}
	}
	switch {
	case o.port < 0 || o.port > 65535:
		return o, errors.New("The port must be 0 to 65535.")
	case o.window != "" && !o.open_:
		return o, errors.New("--window needs a screen. Leave out --no-open, and run it outside Docker.")
	case o.window == "direct" && (o.play || o.still):
		return o, errors.New("--window direct shows live changes only.")
	case o.play && o.still:
		return o, errors.New("Choose --timelapse or --snapshot, not both.")
	case o.minutes != -1 && (o.minutes < .1 || o.minutes > 10):
		return o, errors.New("A timelapse takes up to 10 minutes, for example --timelapse 5.")
	}
	return o, nil
}

func run(args []string) error {
	if len(args) == 1 {
		switch args[0] {
		case "--help", "-h":
			fmt.Println(usage)
			return nil
		case "--version", "-v":
			fmt.Println("Code Harbor " + version())
			return nil
		case "--licenses":
			fmt.Print("Code Harbor\n\n", harbor.License, "\n\nGo\n\n", goLicense)
			return nil
		}
	}
	if len(args) == 0 || strings.HasPrefix(args[0], "-") {
		here, err := currentFolder()
		if err != nil {
			return err
		}
		args = append([]string{here}, args...)
	}
	o, err := parse(args)
	if err != nil {
		return err
	}
	var f *film
	if o.play {
		f = &film{Seconds: math.Max(0, o.minutes) * 60, Reverse: o.back}
	}
	remote := isRemote(o.where)
	if remote {
		if _, err := os.Stat(o.where); err == nil {
			remote = false
		}
	}
	var s *server
	query := ""
	if remote {
		if o.window == "direct" {
			return errors.New("--window direct shows a folder on this computer only.")
		}
		if query, err = fromGitHub(o, f); err != nil {
			return err
		}
		s = newServer(nil, false, nil)
	} else {
		p, err := fromFolder(o, f)
		if err != nil {
			return err
		}
		s = newServer(p, o.still, f)
	}
	listenOn := os.Getenv("CODE_HARBOR_HOST")
	if listenOn == "" {
		listenOn = "127.0.0.1"
	}
	door, err := net.Listen("tcp", net.JoinHostPort(listenOn, strconv.Itoa(o.port)))
	if err != nil {
		if inUse(err) {
			return fmt.Errorf("Port %d is in use. Choose another with --port.", o.port)
		}
		return err
	}
	s.host = "127.0.0.1:" + strconv.Itoa(door.Addr().(*net.TCPAddr).Port)
	failed := make(chan error, 1)
	go func() { failed <- (&http.Server{Handler: s, ReadHeaderTimeout: 10 * time.Second}).Serve(door) }()
	address := "http://" + s.host + s.prefix + query
	fmt.Println("Open " + address)
	fmt.Println("Keep this address private. Press Ctrl+C to stop.")
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM, syscall.SIGHUP)
	var closed <-chan struct{}
	if o.window != "" {
		// The window and this program end together.
		shown := openWindow(o.window, address, s.feed.size, stop)
		if shown == nil {
			fmt.Fprintln(os.Stderr, "Open the address above in a browser instead.")
		} else {
			defer shown.close()
			closed = shown.closed
		}
	} else if o.open_ {
		openBrowser(address)
	}
	select {
	case <-stop:
	case <-closed:
	case err := <-failed:
		return err
	}
	return nil
}

func inUse(err error) bool {
	// 10048 is how Windows says it.
	return errors.Is(err, syscall.EADDRINUSE) || errors.Is(err, syscall.Errno(10048))
}

// The address is always printed, so a machine without a browser still works.
func openBrowser(address string) {
	command := []string{"xdg-open", address}
	if runtime.GOOS == "darwin" {
		command = []string{"open", address}
	} else if runtime.GOOS == "windows" {
		command = []string{"rundll32", "url.dll,FileProtocolHandler", address}
	}
	cmd := exec.Command(command[0], command[1:]...)
	if cmd.Start() == nil {
		go cmd.Wait()
	}
}

var (
	gitAddress = regexp.MustCompile(`(?i)^git@github\.com:`)
	webAddress = regexp.MustCompile(`(?i)^(?:https?://)?(?:www\.)?github\.com/`)
	afterPath  = regexp.MustCompile(`[?#]` + jsAny + `*$`)
	lastSlash  = regexp.MustCompile(`/+$`)
	dotGit     = regexp.MustCompile(`(?i)\.git$`)
	ownerName  = regexp.MustCompile(`^[\w-]+$`).MatchString
	repoName   = regexp.MustCompile(`^[\w.-]+$`).MatchString
	onlyDots   = regexp.MustCompile(`^\.+$`).MatchString
)

// Owner, name and the branch with a folder, as web/github.js reads an address.
func repoFrom(text string) []string {
	at := trim(text)
	for _, re := range []*regexp.Regexp{gitAddress, webAddress, afterPath, lastSlash} {
		at = re.ReplaceAllString(at, "")
	}
	parts := strings.Split(at, "/")
	if len(parts) < 2 {
		return nil
	}
	name := dotGit.ReplaceAllString(parts[1], "")
	if !ownerName(parts[0]) || !repoName(name) || onlyDots(name) {
		return nil
	}
	out := []string{parts[0], name}
	if len(parts) > 3 && parts[2] == "tree" {
		out = append(out, "tree")
		for _, part := range parts[3:] {
			plain, err := url.PathUnescape(part)
			if err != nil {
				return nil
			}
			out = append(out, plain)
		}
	}
	return out
}

// The same signs stay as they are as with encodeURIComponent.
func escape(text string) string {
	var out strings.Builder
	for i := 0; i < len(text); i++ {
		if c := text[i]; c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || strings.IndexByte("-_.!~*'()", c) >= 0 {
			out.WriteByte(c)
		} else {
			fmt.Fprintf(&out, "%%%02X", c)
		}
	}
	return out.String()
}

// The browser reads the repository by itself. This only serves the page.
func fromGitHub(o options, f *film) (string, error) {
	repo := repoFrom(o.where)
	if repo == nil {
		return "", errors.New("Use an address such as https://github.com/owner/name.")
	}
	if o.activity != "" || o.still {
		return "", errors.New("--activity and --snapshot are for a folder on this computer.")
	}
	if o.most != -1 && (o.most < 1 || o.most > mostFiles) {
		return "", fmt.Errorf("Max files must be 1 to %d.", mostFiles)
	}
	parts := []string{}
	for _, part := range repo {
		parts = append(parts, escape(part))
	}
	query := "?repo=" + strings.Join(parts, "/")
	if o.most != -1 {
		query += "&max=" + strconv.Itoa(o.most)
	}
	if o.count != -1 {
		query += "&history=" + strconv.Itoa(min(10, o.count))
	}
	if f != nil {
		query += "&timelapse="
		if f.Seconds > 0 {
			query += strconv.FormatFloat(f.Seconds/60, 'f', -1, 64)
		}
		if f.Reverse {
			query += "&reverse"
		}
	}
	fmt.Println("GitHub: the page reads " + repo[0] + "/" + repo[1] + " by itself and looks for new commits. No folder on this computer is read.")
	return query, nil
}

func fromFolder(o options, f *film) (*project, error) {
	count, most := max(0, o.count), o.most
	if f != nil {
		count = 0
	}
	if most == -1 {
		most = 500
	}
	p, err := openProject(o.where, count, o.activity, most)
	if err != nil {
		return nil, err
	}
	kind := "Plain directory."
	if p.tracked {
		kind = "Git working tree."
	}
	files := len(p.now.files)
	fmt.Printf("%d source files, %d skipped, %d Git revisions. %s\n", files, p.now.skipped, len(p.past), kind)
	switch {
	case f != nil && f.Reverse:
		fmt.Println("Timelapse: the city is taken down to nothing when the page opens, and follows your edits.")
	case f != nil:
		fmt.Println("Timelapse: the city is built from nothing when the page opens, and follows your edits.")
	case o.still:
		fmt.Println("Snapshot: the city as it is now. Later edits are not shown.")
	case files == 0:
		fmt.Println("No supported source files here yet. The city grows as they are saved.")
	}
	if p.over > 0 {
		hint := fmt.Sprintf("Add --max-files %d to include them.", files+p.over)
		if files+p.over > mostFiles {
			hint = fmt.Sprintf("Choose a subfolder, or add --max-files %d.", mostFiles)
		}
		fmt.Printf("%d files are over the limit and not on the map. %s\n", p.over, hint)
	}
	if p.tracked && count == 0 && f == nil {
		fmt.Println("Add --history 5 to put recent commits on the timeline.")
	}
	return p, nil
}

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "Code Harbor — "+err.Error())
		os.Exit(1)
	}
}
