package main

// Opens the map in a window of its own, in place of a browser tab. This follows window.cjs.
//   view    the web engine built into macOS, in a small program of ours
//   app     Chrome, Edge or Chromium, without tabs or an address bar
//   direct  a trial on macOS: drawn straight to the graphics card, without a page

import (
	"bufio"
	"bytes"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"

	harbor "codeharbor"
)

type window struct {
	cmd    *exec.Cmd
	closed chan struct{}
	end    sync.Once
	input  io.WriteCloser
}

// Ends the window and waits until its files are gone.
func (w *window) close() {
	w.end.Do(func() { w.cmd.Process.Kill() })
	<-w.closed
}

// What to try, in order.
func waysFor(kind, system string) []string {
	mac := system == "darwin"
	switch {
	case kind == "app" || kind == "view" && !mac:
		return []string{"app"}
	case kind == "view":
		return []string{"view", "app"}
	case mac:
		return []string{"direct"}
	}
	return nil
}

func findBrowser(system string, env func(string) string, there func(string) bool) string {
	// Another browser of the same family can be named.
	if named := env("CODE_HARBOR_BROWSER"); named != "" {
		if there(named) {
			return named
		}
		return ""
	}
	places := []string{}
	switch system {
	case "darwin":
		for _, top := range []string{"/Applications", env("HOME") + "/Applications"} {
			for _, name := range []string{"Google Chrome", "Microsoft Edge", "Chromium", "Brave Browser"} {
				places = append(places, top+"/"+name+".app/Contents/MacOS/"+name)
			}
		}
	case "windows":
		for _, name := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`, `Chromium\Application\chrome.exe`} {
			for _, top := range []string{env("ProgramFiles(x86)"), env("ProgramFiles"), env("LOCALAPPDATA")} {
				if top != "" {
					places = append(places, top+`\`+name)
				}
			}
		}
	default:
		for _, name := range []string{"google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "microsoft-edge-stable", "brave-browser"} {
			for _, top := range strings.Split(env("PATH"), ":") {
				if top != "" {
					places = append(places, top+"/"+name)
				}
			}
		}
	}
	for _, place := range places {
		if there(place) {
			return place
		}
	}
	return ""
}

// Nil when no window could be opened, or when it was stopped before one was.
func openWindow(kind, address string, pages func() int, stop chan os.Signal) *window {
	ways := waysFor(kind, runtime.GOOS)
	if len(ways) == 0 {
		fmt.Fprintln(os.Stderr, "Drawing without a web page works on macOS only, for now.")
	}
	for _, way := range ways {
		room, err := os.MkdirTemp("", "code-harbor-")
		if err == nil {
			var w *window
			if way == "app" {
				w, err = startApp(address, room, pages, stop)
			} else {
				w, err = startNative(way, address, room, stop)
			}
			if err == nil {
				return w
			}
		}
		fmt.Fprintln(os.Stderr, "No window: "+err.Error())
		if errors.Is(err, errStopped) {
			return nil
		}
	}
	return nil
}

var errStopped = errors.New("stopped")

// Waits for the end of a window in the background, then removes its files.
func begin(cmd *exec.Cmd, room string) (*window, error) {
	w := &window{cmd: cmd, closed: make(chan struct{})}
	if err := cmd.Start(); err != nil {
		os.RemoveAll(room)
		return nil, err
	}
	go func() {
		cmd.Wait()
		// A browser's helpers can take a moment longer to let go of their files.
		for i := 0; i < 25 && os.RemoveAll(room) != nil; i++ {
			time.Sleep(100 * time.Millisecond)
		}
		close(w.closed)
	}()
	return w, nil
}

// A stop during the start goes back on the list, for the caller to see.
func halt(w *window, stop chan os.Signal, signal os.Signal) error {
	w.close()
	stop <- signal
	return errStopped
}

func startApp(address, room string, pages func() int, stop chan os.Signal) (*window, error) {
	browser := findBrowser(runtime.GOOS, os.Getenv, func(path string) bool { _, err := os.Stat(path); return err == nil })
	if browser == "" {
		os.RemoveAll(room)
		return nil, errors.New("Chrome, Edge or Chromium was not found.")
	}
	// A profile of its own, so that closing the window ends the program.
	w, err := begin(exec.Command(browser, "--app="+address, "--user-data-dir="+filepath.Join(room, "profile"), "--window-size=1400,900",
		"--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-background-networking", "--disable-component-update",
		// Without these macOS asks for the keychain.
		"--use-mock-keychain", "--password-store=basic"), room)
	if err != nil {
		return nil, err
	}
	// On macOS a browser stays open after its last window closes. The page that was
	// following the project is gone then, and does not come back.
	up := make(chan struct{})
	go func() {
		shown, seen, missed := false, false, 0
		for started := time.Now(); ; {
			select {
			case <-w.closed:
				return
			case <-time.After(250 * time.Millisecond):
			}
			if !shown && time.Since(started) > 2500*time.Millisecond {
				close(up)
				shown = true
			}
			if pages() > 0 {
				seen, missed = true, 0
			} else if missed++; seen && missed >= 16 {
				w.close()
				return
			}
		}
	}()
	select {
	case <-w.closed:
		return nil, fmt.Errorf("%s closed at once (code %d).", filepath.Base(browser), w.cmd.ProcessState.ExitCode())
	case signal := <-stop:
		return nil, halt(w, stop, signal)
	case <-up:
	}
	return w, nil
}

func startNative(way, address, room string, stop chan os.Signal) (*window, error) {
	name := "code-harbor-" + way
	for _, file := range []string{name, "stage.js"} {
		body, err := harbor.Native.ReadFile(harbor.NativeFolder + file)
		if err == nil {
			err = os.WriteFile(filepath.Join(room, file), body, 0o700)
		}
		if err != nil {
			os.RemoveAll(room)
			return nil, errors.New("This build has no window for macOS. Use make mac.")
		}
	}
	cmd := exec.Command(filepath.Join(room, name))
	// The address goes in this way, as other users can see a command line. When this
	// program ends, the input ends, and the window closes.
	input, err := cmd.StdinPipe()
	if err != nil {
		return nil, err
	}
	said, tell := io.Pipe()
	var trouble bytes.Buffer
	cmd.Stdout, cmd.Stderr = tell, &trouble
	w, err := begin(cmd, room)
	if err != nil {
		return nil, err
	}
	w.input = input
	io.WriteString(input, address+"\n")
	ready := make(chan struct{})
	go func() {
		for lines, told := bufio.NewScanner(said), false; lines.Scan(); {
			if !told && lines.Text() == "ready" {
				told = true
				close(ready)
			}
		}
	}()
	select {
	case <-ready:
		return w, nil
	case <-w.closed:
		lines := strings.Split(strings.TrimSpace(trouble.String()), "\n")
		if last := lines[len(lines)-1]; last != "" {
			return nil, errors.New(last)
		}
		return nil, errors.New("The window closed at once.")
	case signal := <-stop:
		return nil, halt(w, stop, signal)
	case <-time.After(30 * time.Second):
		w.close()
		return nil, errors.New("The window did not open in time.")
	}
}
