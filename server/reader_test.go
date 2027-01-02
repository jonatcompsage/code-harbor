package main

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

func saveFixture(t testing.TB, root, name, text string) {
	t.Helper()
	path := filepath.Join(root, name)
	if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte(text), 0600); err != nil {
		t.Fatal(err)
	}
}

func fixtureServer(t *testing.T, root string, still bool) *server {
	t.Helper()
	p, err := openProject(root, 0, "", 500)
	if err != nil {
		t.Fatal(err)
	}
	s := newServer(p, still, nil)
	s.host = "127.0.0.1:7070"
	return s
}

func requestFixture(s *server, route string) *httptest.ResponseRecorder {
	r := httptest.NewRequest("GET", s.prefix+route, nil)
	r.Host = s.host
	w := httptest.NewRecorder()
	s.ServeHTTP(w, r)
	return w
}

func TestFrozenSnapshot(t *testing.T) {
	root := t.TempDir()
	saveFixture(t, root, "main.go", "v1")
	s := fixtureServer(t, root, true)
	original := requestFixture(s, "snapshot").Body.String()
	saveFixture(t, root, "main.go", "v2 changed")
	for _, tc := range []struct {
		route  string
		status int
	}{
		{"snapshot?most=100", 409}, {"snapshot?most=500", 200}, {"snapshot?since=1", 204}, {"events?since=1", 404}, {"snapshot", 200},
	} {
		w := requestFixture(s, tc.route)
		if w.Code != tc.status || tc.status == 200 && w.Body.String() != original {
			t.Errorf("%s: %d %s", tc.route, w.Code, w.Body.String())
		}
	}
}

func TestPageContract(t *testing.T) {
	for _, s := range []*server{fixtureServer(t, t.TempDir(), false), newServer(nil, false, nil)} {
		s.host = "127.0.0.1:7070"
		if len(s.prefix) != 50 {
			t.Fatal(s.prefix)
		}
		for file := range s.assets {
			w := requestFixture(s, file)
			if w.Code != 200 || w.Body.Len() == 0 || w.Header().Get("Cache-Control") != "no-store" || w.Header().Get("Referrer-Policy") != "no-referrer" || w.Header().Get("X-Content-Type-Options") != "nosniff" || w.Header().Get("Cross-Origin-Resource-Policy") != "same-origin" || w.Header().Get("Access-Control-Allow-Origin") != "" || !strings.Contains(w.Header().Get("Content-Security-Policy"), "frame-ancestors 'none'") {
				t.Errorf("wrong asset response for %s", file)
			}
		}
		for _, route := range []string{"snapshot?most=0", "snapshot?most=3001", "snapshot?most=x", "snapshot?since=1&most=2", "order?x", "events?since=x", "app.js?x", "../package.json", "web/app.js", "%61pp.js", "embed.go", "LICENSE"} {
			if w := requestFixture(s, route); w.Code != 404 {
				t.Errorf("%s: %d", route, w.Code)
			}
		}
		for _, tc := range []struct {
			method, host, origin, site, path string
			status                           int
		}{
			{"GET", s.host, "http://" + s.host, "same-origin", s.prefix, 200},
			{"GET", s.host, "", "none", s.prefix + "?repo=a/b", 200},
			{"GET", s.host, "", "same-site", s.prefix, 404},
			{"GET", s.host, "", "cross-site", s.prefix, 404},
			{"GET", s.host, "null", "", s.prefix, 404},
			{"GET", s.host, "https://example.org", "", s.prefix, 404},
			{"GET", "localhost:7070", "", "", s.prefix, 404},
			{"GET", s.host, "", "", "/app.js", 404},
			{"HEAD", s.host, "", "", s.prefix, 404},
			{"POST", s.host, "", "", s.prefix, 404},
			{"OPTIONS", s.host, "", "", s.prefix, 404},
		} {
			r := httptest.NewRequest(tc.method, tc.path, nil)
			r.Host = tc.host
			r.Header.Set("Origin", tc.origin)
			r.Header.Set("Sec-Fetch-Site", tc.site)
			w := httptest.NewRecorder()
			s.ServeHTTP(w, r)
			if w.Code != tc.status {
				t.Errorf("%v: %d", tc, w.Code)
			}
		}
	}
}

func TestReadDuringReplacement(t *testing.T) {
	root := t.TempDir()
	saveFixture(t, root, "main.go", "old")
	stat, err := regularFile(root, "main.go")
	if err != nil {
		t.Fatal(err)
	}
	saveFixture(t, root, "new", "replacement")
	path := filepath.Join(root, "main.go")
	if err := os.Rename(filepath.Join(root, "new"), path); err != nil {
		t.Fatal(err)
	}
	body, ok, err := readRegular(root, "main.go", stat)
	if err != nil || !ok || string(body) != "replacement" {
		t.Fatal(string(body), ok, err)
	}
	if err := os.Remove(path); err != nil {
		t.Fatal(err)
	}
	if _, ok, err = readRegular(root, "main.go", stat); err != nil || ok {
		t.Fatal(ok, err)
	}
}

func TestHistoryAndResizeRollback(t *testing.T) {
	root := t.TempDir()
	gitRun := func(args ...string) {
		cmd := exec.Command("git", append([]string{"-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=" + filepath.Join(root, "no-hooks")}, args...)...)
		cmd.Dir = root
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("%v: %v %s", args, err, out)
		}
	}
	gitRun("init", "-q")
	saveFixture(t, root, "a.js", "one")
	saveFixture(t, root, "b.js", "two")
	saveFixture(t, root, ".gitignore", "ignored.js\n")
	gitRun("add", ".")
	gitRun("commit", "-qm", "initial")
	saveFixture(t, root, "ignored.js", "hidden")
	activity := filepath.Join(root, "activity.json")
	saveFixture(t, root, "activity.json", "{}")
	p, err := openProject(root, 2, activity, 500)
	if err != nil {
		t.Fatal(err)
	}
	s := newServer(p, false, nil)
	s.host = "127.0.0.1:7070"
	before := p.snapshot(true)
	if len(before.Current.Files) != 2 || len(before.History) != 1 || len(before.History[0].Files) != 2 {
		t.Fatal(before)
	}
	saveFixture(t, root, "activity.json", "invalid")
	if w := requestFixture(s, "snapshot?most=1"); w.Code != 503 {
		t.Fatal(w.Code)
	}
	if string(toJSON(p.snapshot(true))) != string(toJSON(before)) {
		t.Fatal("a failed resize changed the project")
	}
	saveFixture(t, root, "activity.json", "{}")
	if w := requestFixture(s, "snapshot?most=1"); w.Code != 200 {
		t.Fatal(w.Code)
	}
	after := p.snapshot(true)
	if after.Limits.Files != 1 || len(after.Current.Files) != 1 || len(after.History[0].Files) != 1 || after.Revision != 2 {
		t.Fatal(after)
	}
}

func BenchmarkSavedEdit(b *testing.B) {
	for _, n := range []int{500, 1500, 3000} {
		b.Run(fmt.Sprint(n), func(b *testing.B) {
			root := b.TempDir()
			for i := 0; i < n; i++ {
				saveFixture(b, root, fmt.Sprintf("group%d/f%d.js", i%25, i), "export const value = 1")
			}
			p, err := openProject(root, 0, "", n)
			if err != nil {
				b.Fatal(err)
			}
			p.tell = func(c change) {
				if len(c.Files) != 1 {
					b.Fatal("expected one changed file")
				}
			}
			b.ReportAllocs()
			b.ResetTimer()
			for i := 0; i < b.N; i++ {
				saveFixture(b, root, "group0/f0.js", strings.Repeat("x", 1+i%2))
				if revision, err := p.scan(); err != nil || revision != i+2 {
					b.Fatal(revision, err)
				}
			}
		})
	}
}

// The last disconnect must release the watcher. A save made before
// subscription must also reach the first listener.
func TestWatcherLifetime(t *testing.T) {
	root := t.TempDir()
	s := fixtureServer(t, root, false)
	saveFixture(t, root, "before.js", "saved")
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	req := httptest.NewRequest("GET", s.prefix+"events?since=1", nil).WithContext(ctx)
	req.Host = s.host
	w := httptest.NewRecorder()
	done := make(chan struct{})
	go func() { s.ServeHTTP(w, req); close(done) }()
	deadline := time.Now().Add(4 * time.Second)
	for s.project.snapshot(false).Revision == 1 {
		if time.Now().After(deadline) {
			t.Fatal("missed save before subscription")
		}
		time.Sleep(10 * time.Millisecond)
	}
	cancel()
	select {
	case <-done:
	case <-time.After(time.Second):
		t.Fatal("subscriber did not exit")
	}
	if s.feed.size() != 0 || s.feed.stop != nil || w.Code != http.StatusOK {
		t.Fatal("watcher still running")
	}
}

// Record live heap after full collections, including Go's event serialization
// but excluding a slow client or any browser memory.
func BenchmarkRetainedHeap(b *testing.B) {
	root := b.TempDir()
	for i := 0; i < 500; i++ {
		saveFixture(b, root, fmt.Sprintf("f%d.js", i), "x")
	}
	p, err := openProject(root, 0, "", 500)
	if err != nil {
		b.Fatal(err)
	}
	newServer(p, false, nil)
	b.ResetTimer()
	for i := 1; i <= b.N; i++ {
		saveFixture(b, root, fmt.Sprintf("f%d.js", i%100), strings.Repeat("x", 65536+i))
		if _, err := p.scan(); err != nil {
			b.Fatal(err)
		}
		if i%400 == 0 {
			runtime.GC()
			var mem runtime.MemStats
			runtime.ReadMemStats(&mem)
			b.ReportMetric(float64(mem.HeapAlloc)/(1<<20), fmt.Sprintf("MiB-after-%d", i))
		}
	}
	runtime.KeepAlive(p)
}
