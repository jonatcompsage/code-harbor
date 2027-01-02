package main

// What belongs on the map, how it is read, and what changed between two moments.
// This follows web/project.js and web/feed.js. Projects are only read.

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"syscall"
)

const mostFiles, largestFile, mostManifests = 3000, 650000, 200

type limits struct {
	Files        int   `json:"files"`
	Bytes        int64 `json:"bytes"`
	HistoryBytes int64 `json:"historyBytes"`
	HistoryPaths int   `json:"historyPaths"`
}

// How much one snapshot may hold. Every other budget grows in step with the files.
func limitsFor(files int) limits {
	scale := math.Max(1, float64(files)/480)
	round := func(n float64) int64 { return int64(math.Floor(n + .5)) }
	return limits{files, round(18e6 * scale), round(math.Min(40e6*scale, 150e6)), int(round(720 * scale))}
}

var (
	skipped       = regexp.MustCompile(`(?i)^(node_modules|dist|vendor|build|target|out|venv|__pycache__|bower_components|Pods|bin|obj|cache|generated|third_party)$`)
	minified      = regexp.MustCompile(`(?i)\.min\.`)
	sourceName    = regexp.MustCompile(`(?i)\.(?:[cm]?[jt]sx?|py|rs|go|java|c|cc|cpp|cs|h|hpp|rb|php|kt|kts|swift|scala|lua|exs?|dart|html?|s?css|vue|svelte|sql|sh|r|pl|gd|m|mm|clj|fs|zig|astro)$`)
	isManifest    = regexp.MustCompile(`^(?:package\.json|pyproject\.toml|requirements(?:[-_.][\w.-]+)?\.txt|setup\.cfg|Pipfile|go\.mod|Cargo\.toml|Gemfile|composer\.json|pom\.xml|build\.gradle(?:\.kts)?|[\w.-]+\.csproj|project\.pbxproj)$`).MatchString
	absolute      = regexp.MustCompile(`(?i)^([a-z]:)?/`)
	pageOrExample = regexp.MustCompile(`(?i)(^|/)(docs?|examples?|samples?|fixtures?|benchmarks?|demos?)/|\.(html?|s?css)$`)
	isTest        = regexp.MustCompile(`(?i)(^|/)(tests?|__tests__|specs?|e2e)/|[._-](test|spec)\.|(^|/)test_`)
	secretInURL   = regexp.MustCompile(`://[^` + jsSpace + `/@"']+@`)
)

func skipFolder(name string) bool { return strings.HasPrefix(name, ".") || skipped.MatchString(name) }
func allowedSource(name string) bool {
	return !strings.HasPrefix(name, ".") && !minified.MatchString(name) && sourceName.MatchString(name)
}
func baseOf(path string) string { return path[strings.LastIndexByte(path, '/')+1:] }

// Whether a path, as Git writes it, belongs on the map or says something about it.
func wanted(name string) bool {
	parts := strings.Split(name, "/")
	base := parts[len(parts)-1]
	if name == "" || strings.Contains(name, `\`) || absolute.MatchString(name) {
		return false
	}
	for _, part := range parts[:len(parts)-1] {
		if part == "" || skipFolder(part) {
			return false
		}
	}
	return base == "lcov.info" || isCompose(base) || isManifest(base) || allowedSource(base)
}

// When not everything fits, code comes before tests, and tests before pages and
// examples. Only the path counts, so the choice stays the same as files change.
func worth(path string) int {
	if pageOrExample.MatchString(path) {
		return 2
	} else if isTest.MatchString(path) {
		return 1
	}
	return 0
}

// One source file. It never changes once made, so scans can share it.
type file struct {
	path, text, meta string
	hits             [][2]any // [line, was it run], or nil without coverage
}

func (f *file) MarshalJSON() ([]byte, error) { return toJSON([]any{f.path, f.text, f.hits}), nil }

type batch struct {
	files         []*file
	by            map[string]*file
	skipped, over int
	compose       []service
	manifests     [][2]string
}

func gone(err error) bool {
	return errors.Is(err, os.ErrNotExist) || errors.Is(err, syscall.ENOTDIR) || errors.Is(err, syscall.ELOOP)
}

func listFolder(dir, prefix string, out []string) ([]string, error) {
	items, err := os.ReadDir(dir)
	if err != nil {
		// A subfolder can disappear during a scan. The project root cannot.
		if prefix != "" && gone(err) {
			return out, nil
		}
		return nil, err
	}
	for _, item := range items {
		name := prefix + decode([]byte(item.Name()))
		if item.IsDir() && !skipFolder(item.Name()) {
			if out, err = listFolder(filepath.Join(dir, item.Name()), name+"/", out); err != nil {
				return nil, err
			}
		} else if item.Type().IsRegular() && wanted(name) {
			out = append(out, name)
		}
	}
	return out, nil
}

// Nil when it is not a plain file. Every part of the path is looked at, so a linked
// folder cannot lead outside the project. The root itself has been resolved before.
func regularFile(root, name string) (os.FileInfo, error) {
	current, parts := root, strings.Split(name, "/")
	for i, part := range parts {
		current = filepath.Join(current, part)
		stat, err := os.Lstat(current)
		if err != nil {
			if gone(err) {
				return nil, nil
			}
			return nil, err
		}
		if last := i == len(parts)-1; last && stat.Mode().IsRegular() {
			return stat, nil
		} else if last || !stat.IsDir() {
			return nil, nil
		}
	}
	return nil, nil
}

// Not ok when the file is gone. Editors replace files at any moment, so a file that
// moved between the check and the read is checked again.
func readRegular(root, name string, stat os.FileInfo) ([]byte, bool, error) {
	for attempt := 0; stat != nil && attempt < 20; attempt++ {
		body, err := func() ([]byte, error) {
			f, err := os.OpenFile(filepath.Join(root, filepath.FromSlash(name)), os.O_RDONLY|noFollow, 0)
			if err != nil {
				return nil, err
			}
			defer f.Close()
			check, err := f.Stat()
			if err != nil || !check.Mode().IsRegular() || !os.SameFile(check, stat) || check.Size() != stat.Size() {
				return nil, err
			}
			body, err := io.ReadAll(f)
			if body == nil {
				body = []byte{}
			}
			return body, err
		}()
		if err != nil && !gone(err) {
			return nil, false, err
		}
		if err == nil && body != nil {
			return body, true, nil
		}
		if stat, err = regularFile(root, name); err != nil {
			return nil, false, err
		}
	}
	if stat != nil {
		return nil, false, errors.New("File kept changing during the scan: " + name)
	}
	return nil, false, nil
}

func workingTree(root string, tracked bool, limits limits, before *batch) (*batch, error) {
	var names []string
	if tracked {
		out, err := git(root, nil, "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ".")
		if err != nil {
			return nil, err
		}
		for _, name := range strings.Split(decode(out), "\x00") {
			if wanted(name) {
				names = append(names, name)
			}
		}
		// Coverage reports are often ignored by Git. Only these two are read anyway.
		names = append(names, "coverage/lcov.info", "lcov.info")
	} else {
		var err error
		if names, err = listFolder(root, "", nil); err != nil {
			return nil, err
		}
	}
	seen, entries := map[string]bool{}, []string{}
	stats := make(map[string]os.FileInfo, len(names))
	for _, name := range names {
		if seen[name] {
			continue
		}
		seen[name] = true
		if stat, err := regularFile(root, name); err != nil {
			return nil, err
		} else if stat != nil {
			entries = append(entries, name)
			stats[name] = stat
		}
	}
	return readBatch(root, entries, stats, before, limits)
}

func readBatch(root string, entries []string, stats map[string]os.FileInfo, before *batch, limits limits) (*batch, error) {
	out := &batch{by: map[string]*file{}, compose: []service{}, manifests: [][2]string{}}
	// The manifests closest to the top say the most about a project.
	lists, top, count := map[string]bool{}, []string{}, 0
	for _, path := range entries {
		if isManifest(baseOf(path)) {
			top = append(top, path)
		}
		if allowedSource(baseOf(path)) {
			count++
		}
	}
	sort.SliceStable(top, func(i, j int) bool {
		a, b := strings.Count(top[i], "/"), strings.Count(top[j], "/")
		return a < b || a == b && top[i] < top[j]
	})
	for _, path := range top[:min(mostManifests, len(top))] {
		lists[path] = true
	}
	tight := count > limits.Files
	sort.SliceStable(entries, func(i, j int) bool {
		if tight {
			if a, b := worth(entries[i]), worth(entries[j]); a != b {
				return a < b
			}
		}
		return compareNames(entries[i], entries[j]) < 0
	})
	used, reports := int64(0), []string{}
	for _, path := range entries {
		base := baseOf(path)
		source := allowedSource(base)
		full := source && len(out.files) >= limits.Files
		if full {
			out.skipped++
			out.over++
			if !lists[path] {
				continue
			}
		}
		// Use the metadata already collected for this scan. readRegular
		// checks the opened file against it before accepting the bytes.
		stat := stats[path]
		size := stat.Size()
		// Read at most once, and only when something asks for it.
		var body []byte
		read, there := false, false
		text := func() (string, error) {
			if !read {
				var err error
				if body, there, err = readRegular(root, path, stat); err != nil {
					return "", err
				}
				read = true
			}
			return decode(body), nil
		}
		if isCompose(base) {
			if size <= 200000 {
				t, err := text()
				if err != nil {
					return nil, err
				}
				out.compose = append(out.compose, readCompose(path, t)...)
			}
			continue
		}
		if lists[path] && isXcode(path) {
			if size <= 12e6 {
				t, err := text()
				if err != nil {
					return nil, err
				}
				if found := xcodeTargets(path, t, func(p string) bool { return allowedSource(baseOf(p)) }); len(found) > 0 {
					out.manifests = append(out.manifests, [2]string{path, string(toJSON(found))})
				}
			}
			continue
		}
		if lists[path] && size <= 200000 {
			t, err := text()
			if err != nil {
				return nil, err
			}
			// A package address can hold a password. It stays behind.
			if t != "" {
				out.manifests = append(out.manifests, [2]string{path, secretInURL.ReplaceAllString(t, "://")})
			}
		}
		if full {
			continue
		}
		if strings.HasSuffix(path, "lcov.info") {
			if size <= 4e6 {
				t, err := text()
				if err != nil {
					return nil, err
				}
				reports = append(reports, t)
			}
			continue
		}
		if !source {
			continue
		}
		if size > largestFile || size+used > limits.Bytes {
			out.skipped++
			continue
		}
		key := stampOf(stat)
		var item *file
		if before != nil && before.by[path] != nil && before.by[path].meta == key {
			item = before.by[path]
		} else {
			t, err := text()
			if err != nil {
				return nil, err
			} else if !there {
				continue
			}
			item = &file{path: path, text: t, meta: key}
		}
		if strings.Contains(item.text, "\x00") {
			out.skipped++
			continue
		}
		out.files = append(out.files, item)
		out.by[path] = item
		used += size
	}
	if tight {
		sort.SliceStable(out.files, func(i, j int) bool { return compareNames(out.files[i].path, out.files[j].path) < 0 })
	}
	coverage := readCoverage(strings.Join(reports, "\n"), out.by)
	for i, f := range out.files {
		if hits := coverage[f.path]; hits != nil || f.hits != nil {
			copied := *f
			copied.hits = hits
			out.files[i], out.by[f.path] = &copied, &copied
		}
	}
	sort.SliceStable(out.manifests, func(i, j int) bool { return out.manifests[i][0] < out.manifests[j][0] })
	return out, nil
}

func readCoverage(text string, files map[string]*file) map[string][][2]any {
	out, at, current := map[string][][2]any{}, map[string]map[float64]int{}, ""
	for _, line := range strings.Split(text, "\n") {
		line = strings.TrimSuffix(line, "\r")
		if rest, ok := strings.CutPrefix(line, "SF:"); ok {
			path := strings.TrimPrefix(strings.ReplaceAll(rest, `\`, "/"), "./")
			for files[path] == nil && strings.Contains(path, "/") {
				path = path[strings.IndexByte(path, '/')+1:]
			}
			if current = path; files[path] == nil {
				current = ""
			} else if out[path] == nil {
				out[path], at[path] = [][2]any{}, map[float64]int{}
			}
		} else if rest, ok := strings.CutPrefix(line, "DA:"); ok && current != "" {
			parts := strings.Split(rest, ",")
			num, hit := toNumber(parts[0]), len(parts) > 1 && toNumber(parts[1]) > 0
			if !(num > 0) || math.IsInf(num, 0) {
				continue
			}
			if i, seen := at[current][num]; seen {
				out[current][i][1] = hit
			} else {
				at[current][num] = len(out[current])
				out[current] = append(out[current], [2]any{num, hit})
			}
		}
	}
	return out
}

// An optional export from instrumentation. Only counts for files on the map are
// kept, even if the producer includes more.
func activityData(filename string, b *batch) (requests [][2]any, retired []string, err error) {
	retired = []string{}
	if filename == "" {
		return nil, retired, nil
	}
	stat, err := os.Lstat(filename)
	if err != nil {
		return nil, nil, err
	}
	if !stat.Mode().IsRegular() || stat.Size() > 1000000 {
		return nil, nil, errors.New("Use a regular activity JSON file up to 1 MB.")
	}
	body, err := os.ReadFile(filename)
	if err != nil {
		return nil, nil, err
	}
	wrong := errors.New("Invalid activity format. See docs/Code-Harbor-Spec.md.")
	var report map[string]json.RawMessage
	if json.Unmarshal(body, &report) != nil || report == nil {
		// Other valid JSON says nothing, and is no mistake.
		if !json.Valid(body) || report == nil && strings.TrimSpace(string(body)) == "null" {
			return nil, nil, wrong
		}
		return nil, retired, nil
	}
	counts, old := report["requests"], report["retired"]
	if len(old) > 0 {
		var all []any
		if json.Unmarshal(old, &all) != nil || all == nil {
			return nil, nil, wrong
		}
		for _, v := range all {
			if s, ok := v.(string); ok && b.by[s] != nil {
				retired = append(retired, s)
			}
		}
	}
	if len(counts) == 0 || string(counts) == "null" {
		return nil, retired, nil
	}
	d := json.NewDecoder(bytes.NewReader(counts))
	if open, err := d.Token(); err != nil || open != json.Delim('{') {
		return nil, nil, wrong
	}
	requests, at := [][2]any{}, map[string]int{}
	for d.More() {
		key, err := d.Token()
		if err != nil {
			return nil, nil, wrong
		}
		var n any
		if err := d.Decode(&n); err != nil {
			return nil, nil, wrong
		}
		count, ok := n.(float64)
		if !ok || count != math.Trunc(count) || count < 0 || count > 1000000000 {
			return nil, nil, errors.New("Each request count must be an integer from 0 to 1000000000.")
		}
		name := key.(string)
		if b.by[name] == nil {
			continue
		}
		if i, seen := at[name]; seen {
			requests[i][1] = count
		} else {
			at[name] = len(requests)
			requests = append(requests, [2]any{name, count})
		}
	}
	return requests, retired, nil
}

// What is known about the project now, besides its files.
type about struct {
	Title     string      `json:"title"`
	Requests  [][2]any    `json:"requests"`
	Retired   []string    `json:"retired"`
	Skipped   int         `json:"skipped"`
	Compose   []service   `json:"compose"`
	Manifests [][2]string `json:"manifests"`
}
type frame struct {
	about
	Files []*file `json:"files"`
}
type change struct {
	From     int `json:"from"`
	Revision int `json:"revision"`
	about
	Files []*file  `json:"files"`
	Gone  []string `json:"gone"`
}
type snapshot struct {
	Name     string      `json:"name"`
	Revision int         `json:"revision"`
	Limits   limits      `json:"limits"`
	Current  frame       `json:"current"`
	History  []pastFrame `json:"history"`
	Still    bool        `json:"still"`
	Film     *film       `json:"film"`
}

type project struct {
	root, name, activity string
	tracked              bool
	count, over          int

	lock     sync.Mutex // held during a scan, and for everything below
	limits   limits
	now      *batch
	about    about
	noted    string
	revision int
	past     []pastFrame
	tell     func(change) // set by the feed
}

func allowed(most int) (limits, error) {
	if most < 1 || most > mostFiles {
		return limits{}, fmt.Errorf("Max files must be 1 to %d.", mostFiles)
	}
	return limitsFor(most), nil
}

func openProject(folder string, count int, activity string, most int) (*project, error) {
	root, err := filepath.Abs(folder)
	if err == nil {
		root, err = filepath.EvalSymlinks(root)
	}
	if err != nil {
		return nil, err
	}
	if stat, err := os.Stat(root); err != nil {
		return nil, err
	} else if !stat.IsDir() {
		return nil, errors.New("Choose a directory.")
	}
	if count < 0 || count > 10 {
		return nil, errors.New("History must be 0 to 10.")
	}
	p := &project{root: root, name: filepath.Base(root), activity: activity, count: count, revision: 1, tell: func(change) {}}
	if p.limits, err = allowed(most); err != nil {
		return nil, err
	}
	if p.tracked, err = isCheckout(root); err != nil {
		return nil, err
	}
	if count > 0 && !p.tracked {
		return nil, errors.New("No Git checkout here. Omit --history for folder monitoring.")
	}
	if p.now, err = workingTree(root, p.tracked, p.limits, nil); err != nil {
		return nil, err
	}
	p.over = p.now.over
	if p.past, err = history(root, count, p.limits); err != nil {
		return nil, err
	}
	if p.about, err = p.describe(p.now); err != nil {
		return nil, err
	}
	p.noted = string(toJSON(p.about))
	return p, nil
}

func (p *project) describe(b *batch) (about, error) {
	requests, retired, err := activityData(p.activity, b)
	return about{"Working tree", requests, retired, b.skipped, b.compose, b.manifests}, err
}

func (p *project) scan() (int, error) {
	p.lock.Lock()
	defer p.lock.Unlock()
	return p.look()
}

func (p *project) look() (int, error) {
	next, err := workingTree(p.root, p.tracked, p.limits, p.now)
	if err != nil {
		return 0, err
	}
	now, err := p.describe(next)
	if err != nil {
		return 0, err
	}
	files, left := []*file{}, []string{}
	for _, f := range next.files {
		if was := p.now.by[f.path]; was == nil || was != f && (was.text != f.text || !bytes.Equal(toJSON(was.hits), toJSON(f.hits))) {
			files = append(files, f)
		}
	}
	for _, f := range p.now.files {
		if next.by[f.path] == nil {
			left = append(left, f.path)
		}
	}
	p.now = next
	if noted := string(toJSON(now)); len(files)+len(left) > 0 || noted != p.noted {
		p.about, p.noted = now, noted
		p.revision++
		p.tell(change{p.revision - 1, p.revision, now, files, left})
	}
	return p.revision, nil
}

// The page may ask for more files, or fewer. The commits are read again to match.
func (p *project) resize(most int) (int, error) {
	next, err := allowed(most)
	if err != nil {
		return 0, err
	}
	p.lock.Lock()
	defer p.lock.Unlock()
	if next.Files == p.limits.Files {
		return p.revision, nil
	}
	before := p.limits
	p.limits = next
	past, err := history(p.root, p.count, next)
	if err == nil {
		var revision int
		if revision, err = p.look(); err == nil {
			p.past = past
			return revision, nil
		}
	}
	p.limits = before
	return 0, err
}

func (p *project) snapshot(initial bool) snapshot {
	p.lock.Lock()
	defer p.lock.Unlock()
	out := snapshot{Name: p.name, Revision: p.revision, Limits: p.limits, Current: frame{p.about, p.now.files}, History: []pastFrame{}}
	if out.Current.Files == nil {
		out.Current.Files = []*file{}
	}
	if initial {
		out.History = p.past
	}
	return out
}
