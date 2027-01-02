package main

import (
	"encoding/json"
	"os"
	"reflect"
	"testing"
)

// server-test.cjs gives the names in JavaScript's own order.
func TestNames(t *testing.T) {
	names := []string{"1.js", "10.js", "2.js", "a.js", "A.js", "b.js", "z.js"}
	if list := os.Getenv("NAMES"); list != "" {
		body, err := os.ReadFile(list)
		if err != nil {
			t.Fatal(err)
		}
		if err := json.Unmarshal(body, &names); err != nil {
			t.Fatal(err)
		}
	}
	for i := 1; i < len(names); i++ {
		if compareNames(names[i-1], names[i]) > 0 {
			t.Errorf("%q comes before %q", names[i-1], names[i])
		}
	}
}

func TestWindows(t *testing.T) {
	for _, c := range []struct {
		kind, system string
		ways         []string
	}{{"view", "darwin", []string{"view", "app"}}, {"view", "linux", []string{"app"}}, {"app", "darwin", []string{"app"}}, {"direct", "darwin", []string{"direct"}}, {"direct", "windows", nil}} {
		if got := waysFor(c.kind, c.system); !reflect.DeepEqual(got, c.ways) {
			t.Errorf("%s on %s: %v", c.kind, c.system, got)
		}
	}
	for _, c := range []struct{ system, name, value, there, want string }{
		{"darwin", "HOME", "/Users/a", "/Users/a/Applications/Chromium.app/Contents/MacOS/Chromium", "/Users/a/Applications/Chromium.app/Contents/MacOS/Chromium"},
		{"windows", "ProgramFiles(x86)", `C:\P`, `C:\P\Microsoft\Edge\Application\msedge.exe`, `C:\P\Microsoft\Edge\Application\msedge.exe`},
		{"linux", "PATH", "/usr/bin:/opt/bin", "/opt/bin/chromium", "/opt/bin/chromium"},
		{"linux", "PATH", "/usr/bin", "", ""},
		{"linux", "CODE_HARBOR_BROWSER", "/none", "/usr/bin/chromium", ""},
	} {
		env := func(name string) string {
			if name == c.name {
				return c.value
			}
			return ""
		}
		if got := findBrowser(c.system, env, func(path string) bool { return path == c.there }); got != c.want {
			t.Errorf("%s: %q", c.system, got)
		}
	}
}
