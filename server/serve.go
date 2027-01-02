package main

// Serves the page to this computer only, and pushes each saved change to it.

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"io/fs"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	harbor "codeharbor"
)

type film struct {
	Seconds float64 `json:"seconds"`
	Reverse bool    `json:"reverse"`
}

type server struct {
	project *project // nil when the page reads GitHub by itself
	still   bool
	film    *film
	prefix  string
	host    string
	assets  map[string][]byte
	feed    *feed
	order   sync.Once
	born    []byte
}

var kinds = map[string]string{".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".js": "text/javascript"}

func newServer(p *project, still bool, f *film) *server {
	secret := make([]byte, 24)
	if _, err := rand.Read(secret); err != nil {
		panic(err)
	}
	s := &server{project: p, still: still, film: f, prefix: "/" + hex.EncodeToString(secret) + "/", assets: map[string][]byte{}}
	files, _ := fs.Glob(harbor.Web, "web/*")
	for _, name := range files {
		body, err := harbor.Web.ReadFile(name)
		if err != nil {
			panic(err)
		}
		if p != nil && name == "web/index.html" {
			body = []byte(strings.Replace(string(body), "<head>", `<head><meta name="code-harbor-local" content="1">`, 1))
		}
		s.assets[path.Base(name)] = body
	}
	if p != nil {
		s.feed = &feed{project: p, pages: map[*page]bool{}}
		p.tell = func(c change) { s.feed.send("change", c.Revision, c) }
	}
	return s
}

var (
	eventsRoute   = regexp.MustCompile(`^events(?:\?since=(\d+))?$`)
	snapshotRoute = regexp.MustCompile(`^snapshot(?:\?(?:since=(\d+)|most=(\d{1,4})))?$`)
)

func (s *server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	h := w.Header()
	h.Set("Cache-Control", "no-store")
	h.Set("Referrer-Policy", "no-referrer")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Cross-Origin-Resource-Policy", "same-origin")
	far := ""
	if s.project == nil {
		far = "connect-src https://api.github.com https://raw.githubusercontent.com; "
	}
	h.Set("Content-Security-Policy", "default-src 'self'; "+far+"style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
	reply := func(code int, body []byte, kind string) {
		h.Set("Content-Type", kind+"; charset=utf-8")
		if code != http.StatusNoContent {
			h.Set("Content-Length", strconv.Itoa(len(body)))
		}
		w.WriteHeader(code)
		w.Write(body)
	}
	missing := func() { reply(404, []byte("Not found"), "text/plain") }
	origin, site := r.Header.Get("Origin"), r.Header.Get("Sec-Fetch-Site")
	if r.Method != "GET" || r.Host != s.host || !strings.HasPrefix(r.RequestURI, s.prefix) ||
		origin != "" && origin != "http://"+s.host || site != "" && site != "none" && site != "same-origin" {
		missing()
		return
	}
	route := r.RequestURI[len(s.prefix):]
	name := route
	if route == "" || route[0] == '?' {
		name = "index.html"
	}
	if body, ok := s.assets[name]; ok {
		reply(200, body, kinds[path.Ext(name)])
		return
	}
	if s.project == nil {
		missing()
		return
	}
	if m := eventsRoute.FindStringSubmatch(route); m != nil && !s.still {
		s.feed.follow(w, r, m[1])
		return
	}
	// When each file first came in, for the timelapse.
	if route == "order" {
		s.order.Do(func() { s.born = toJSON(firstCommits(s.project)) })
		reply(200, s.born, "application/json")
		return
	}
	m := snapshotRoute.FindStringSubmatch(route)
	if m == nil {
		missing()
		return
	}
	most, _ := strconv.Atoi(m[2])
	if m[2] != "" && (most < 1 || most > mostFiles) {
		missing()
		return
	}
	// A snapshot stays as it was when the server started.
	version, err := 1, error(nil)
	if s.still && most > 0 && most != s.project.limits.Files {
		reply(http.StatusConflict, []byte("Restart with --max-files to change a frozen snapshot."), "text/plain")
		return
	}
	if most > 0 && !s.still {
		version, err = s.project.resize(most)
	} else if !s.still {
		version, err = s.project.scan()
	}
	if err != nil {
		reply(503, []byte("Unable to refresh the project. Retry the scan."), "text/plain")
		return
	}
	if m[1] != "" && m[1] == strconv.Itoa(version) {
		reply(204, nil, "text/plain")
		return
	}
	out := s.project.snapshot(m[1] == "")
	out.Still, out.Film = s.still, s.film
	reply(200, toJSON(out), "application/json")
}

// The open pages. Nothing is read while there are none.
type feed struct {
	project *project
	lock    sync.Mutex
	pages   map[*page]bool
	stop    chan struct{}
}

// What a page has yet to receive. One that cannot keep up is let go. It connects
// again and catches up.
type page struct {
	lock    sync.Mutex
	waiting [][]byte
	size    int
	wake    chan struct{}
	gone    bool
}

func (p *page) give(text []byte) {
	p.lock.Lock()
	defer p.lock.Unlock()
	if p.size > 48e6 {
		p.gone = true
	}
	if !p.gone {
		p.waiting = append(p.waiting, text)
		p.size += len(text)
	}
	select {
	case p.wake <- struct{}{}:
	default:
	}
}

func event(kind string, revision int, data any) []byte {
	id := ""
	if revision > 0 {
		id = fmt.Sprintf("id: %d\n", revision)
	}
	return []byte(id + "event: " + kind + "\ndata: " + string(toJSON(data)) + "\n\n")
}

func (f *feed) each(text []byte) {
	f.lock.Lock()
	defer f.lock.Unlock()
	for p := range f.pages {
		p.give(text)
	}
}
func (f *feed) send(kind string, revision int, data any) { f.each(event(kind, revision, data)) }
func (f *feed) size() int {
	if f == nil {
		return 0
	}
	f.lock.Lock()
	defer f.lock.Unlock()
	return len(f.pages)
}

func (f *feed) follow(w http.ResponseWriter, r *http.Request, since string) {
	if last := r.Header.Get("Last-Event-ID"); last != "" {
		since = last
	}
	me := &page{wake: make(chan struct{}, 1)}
	me.give([]byte("retry: 1500\n\n"))
	// No change can come between the look at the revision and the first message.
	f.project.lock.Lock()
	f.lock.Lock()
	full := len(f.pages) >= 24
	if !full {
		f.pages[me] = true
		if f.stop == nil {
			f.stop = make(chan struct{})
			go f.watch(f.stop)
		}
		if since != strconv.Itoa(f.project.revision) {
			me.give(event("stale", 0, struct{}{}))
		}
	}
	f.lock.Unlock()
	f.project.lock.Unlock()
	if full {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.WriteHeader(503)
		w.Write([]byte("Too many open pages."))
		return
	}
	defer func() {
		f.lock.Lock()
		defer f.lock.Unlock()
		delete(f.pages, me)
		if len(f.pages) == 0 {
			close(f.stop)
			f.stop = nil
		}
	}()
	w.Header().Set("Content-Type", "text/event-stream; charset=utf-8")
	w.Header().Set("X-Accel-Buffering", "no")
	out := http.NewResponseController(w)
	beat := time.NewTicker(20 * time.Second)
	defer beat.Stop()
	for {
		me.lock.Lock()
		now, gone := me.waiting, me.gone
		me.waiting = nil
		me.lock.Unlock()
		if gone {
			return
		}
		for _, text := range now {
			if _, err := w.Write(text); err != nil {
				return
			}
			me.lock.Lock()
			me.size -= len(text)
			me.lock.Unlock()
		}
		if len(now) > 0 && out.Flush() != nil {
			return
		}
		select {
		case <-me.wake:
		case <-beat.C:
			me.give([]byte(": still here\n\n"))
		case <-r.Context().Done():
			return
		}
	}
}

// Looks for saved changes for as long as a page is open: several times a second at
// the dates of files and folders, and now and then at everything in any case.
func (f *feed) watch(stop chan struct{}) {
	every := 5 * time.Second
	if os.Getenv("CODE_HARBOR_HOST") != "" {
		// Inside a container, dates can come late.
		every = 1500 * time.Millisecond
	}
	scan := func() {
		if _, err := f.project.scan(); err != nil {
			f.send("trouble", 0, struct{}{})
		}
	}
	places := f.project.places()
	seen, full := stampsOf(places), time.Now()
	// Catch edits between the initial snapshot and the first subscriber.
	scan()
	rest := 100 * time.Millisecond
	for {
		select {
		case <-stop:
			return
		case <-time.After(rest):
		}
		from := time.Now()
		now := stampsOf(places)
		// A large project on a slow disk is looked at less often.
		rest = max(100*time.Millisecond, 25*time.Since(from))
		if now == seen && time.Since(full) < every {
			continue
		}
		// A file is often written in two steps, so wait until it is quiet.
		for i := 0; now != seen && i < 5; i++ {
			seen = now
			time.Sleep(70 * time.Millisecond)
			now = stampsOf(places)
		}
		// What is new after this look is seen in the next one.
		places = f.project.places()
		seen, full = stampsOf(places), time.Now()
		select {
		case <-stop:
			return
		default:
			scan()
		}
	}
}

// Every folder that can hold source files, and the files that matter in them.
func (p *project) places() []string {
	out := []string{}
	if p.activity != "" {
		out = append(out, p.activity)
	}
	var visit func(dir, prefix string)
	visit = func(dir, prefix string) {
		// More than this is left to the full look.
		if len(out) > 20000 {
			return
		}
		out = append(out, dir)
		items, _ := os.ReadDir(dir)
		for _, item := range items {
			full := filepath.Join(dir, item.Name())
			if item.IsDir() && !skipFolder(item.Name()) {
				visit(full, prefix+item.Name()+"/")
			} else if item.Type().IsRegular() && (item.Name() == ".gitignore" || wanted(prefix+item.Name())) {
				out = append(out, full)
			}
		}
	}
	visit(p.root, "")
	return out
}

func stampsOf(places []string) uint64 {
	// FNV-1a over each file's dates and size.
	sum := uint64(14695981039346656037)
	for _, place := range places {
		text := "-"
		if stat, err := os.Lstat(place); err == nil {
			text = stampOf(stat)
		}
		for i := 0; i < len(text); i++ {
			sum = (sum ^ uint64(text[i])) * 1099511628211
		}
		sum = (sum ^ 255) * 1099511628211
	}
	return sum
}
