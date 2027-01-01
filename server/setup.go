package main

// What a project says about itself outside its code: containers and Xcode targets.
// This follows readCompose in web/services.js and web/xcode.js.

import (
	"errors"
	"regexp"
	"strings"
)

type service struct {
	Name  string `json:"name"`
	Image string `json:"image"`
	File  string `json:"file"`
	Line  int    `json:"line"`
	Size  int    `json:"size"`
	from  []string
}

var (
	isCompose    = regexp.MustCompile(`(?i)^(?:docker-)?compose(?:[.-][\w.-]+)?\.ya?ml$`).MatchString
	yamlNote     = regexp.MustCompile(`[` + jsSpace + `]+#` + jsAny + `*$|^[` + jsSpace + `]*#` + jsAny + `*$`)
	yamlTop      = regexp.MustCompile(`^([\w.-]+):`)
	yamlAnchor   = regexp.MustCompile(`&([\w-]+)`)
	yamlImage    = regexp.MustCompile(`^ *image:[` + jsSpace + `]*["']?([\w./:@-]+)`)
	yamlService  = regexp.MustCompile(`^ *["']?([\w.-]+)["']?:`)
	yamlMentions = regexp.MustCompile(`(?:^|[` + jsSpace + `\[,])\*([\w-]+)`)
)

// Only service names, images and the number of configuration lines are kept.
// Settings, passwords and everything else in the file are dropped.
func readCompose(path, text string) []service {
	type block struct {
		size  int
		image string
	}
	first := func(re *regexp.Regexp, s string) string {
		if m := re.FindStringSubmatch(s); m != nil {
			return m[1]
		}
		return ""
	}
	out, shared := []*service{}, map[string]*block{}
	top, step := "", 0
	var now *service
	var held *block
	for i, line := range strings.Split(text, "\n") {
		if at := yamlNote.FindStringIndex(line); at != nil {
			line = line[:at[0]] + line[at[1]:]
		}
		if trim(line) == "" {
			continue
		}
		indent := len(line) - len(strings.TrimLeft(line, " "))
		if indent == 0 {
			top, now, held = first(yamlTop, line), nil, nil
			if name := first(yamlAnchor, line); name != "" {
				held = &block{}
				shared[name] = held
			}
			continue
		}
		image := first(yamlImage, line)
		if top == "services" {
			if step == 0 {
				step = indent
			}
			if indent == step {
				// A shared block above it still counts the lines that follow.
				now = nil
				if name := first(yamlService, line); name != "" {
					now = &service{Name: name, File: path, Line: i + 1}
					out = append(out, now)
				}
				continue
			}
		}
		if held != nil {
			held.size++
			if image != "" {
				held.image = image
			}
		} else if now != nil {
			now.Size++
			if image != "" {
				now.Image = image
			}
		} else {
			continue
		}
		if now != nil {
			for _, m := range yamlMentions.FindAllStringSubmatch(line, -1) {
				now.from = append(now.from, m[1])
			}
		}
	}
	// A shared block counts for every service that merges it.
	done := []service{}
	for _, s := range out[:min(60, len(out))] {
		for _, name := range s.from {
			if b := shared[name]; b != nil {
				s.Size += b.size
				if s.Image == "" {
					s.Image = b.image
				}
			}
		}
		s.Size = max(1, s.Size)
		done = append(done, *s)
	}
	return done
}

var isXcode = regexp.MustCompile(`(?:^|/)project\.pbxproj$`).MatchString
var errPlist = errors.New("not a property list")

// The old property list format: {key = value;}, (a, b) and "text". A value is a
// string, a []any or a map[string]any.
type plist struct {
	text string
	at   int
}

// The next sign, or else a text.
func (p *plist) next() (sign byte, text string, err error) {
	for p.at < len(p.text) {
		rest := p.text[p.at:]
		if n := len(rest) - len(strings.TrimLeftFunc(rest, isSpace)); n > 0 {
			p.at += n
			continue
		}
		if strings.HasPrefix(rest, "//") {
			n := strings.IndexByte(rest, '\n')
			if n < 0 {
				n = len(rest)
			}
			p.at += n
			continue
		}
		if strings.HasPrefix(rest, "/*") {
			n := strings.Index(rest[2:], "*/")
			if n < 0 {
				return 0, "", errPlist
			}
			p.at += n + 4
			continue
		}
		c := rest[0]
		if c == '"' {
			var out strings.Builder
			for i := 1; i < len(rest); i++ {
				switch rest[i] {
				case '"':
					p.at += i + 1
					return 0, out.String(), nil
				case '\\':
					if i++; i < len(rest) {
						switch rest[i] {
						case 'n':
							out.WriteByte('\n')
						case 't':
							out.WriteByte('\t')
						default:
							out.WriteByte(rest[i])
						}
					}
				default:
					out.WriteByte(rest[i])
				}
			}
			return 0, "", errPlist
		}
		if strings.IndexByte("{}()=;,", c) >= 0 {
			p.at++
			return c, "", nil
		}
		n := len(rest)
		for i, r := range rest {
			if isSpace(r) || strings.ContainsRune("{}()=;,\"", r) || r == '/' && i+1 < len(rest) && (rest[i+1] == '/' || rest[i+1] == '*') {
				n = i
				break
			}
		}
		if n == 0 {
			return 0, "", errPlist
		}
		p.at += n
		return 0, rest[:n], nil
	}
	return 0, "", errPlist
}

func (p *plist) value(depth int) (any, error) {
	sign, text, err := p.next()
	if err != nil {
		return nil, err
	}
	return p.valueFrom(sign, text, depth)
}

func (p *plist) valueFrom(sign byte, text string, depth int) (any, error) {
	if depth > 60 {
		return nil, errPlist
	}
	switch sign {
	case 0:
		return text, nil
	case '(':
		out := []any{}
		for {
			sign, text, err := p.next()
			if err != nil {
				return nil, err
			}
			if sign == ')' {
				return out, nil
			}
			if sign == ',' {
				continue
			}
			v, err := p.valueFrom(sign, text, depth+1)
			if err != nil {
				return nil, err
			}
			out = append(out, v)
		}
	case '{':
		out := map[string]any{}
		for {
			sign, key, err := p.next()
			if err != nil {
				return nil, err
			}
			if sign == '}' {
				return out, nil
			}
			if equals, _, err := p.next(); sign != 0 || err != nil || equals != '=' {
				return nil, errPlist
			}
			v, err := p.value(depth + 1)
			if err != nil {
				return nil, err
			}
			out[key] = v
			if end, _, err := p.next(); err != nil || end != ';' {
				return nil, errPlist
			}
		}
	}
	return nil, errPlist
}

// A path without . and .., or not ok when it leaves the mapped folder.
func plainPath(path string) (string, bool) {
	out := []string{}
	for _, p := range strings.Split(path, "/") {
		if p == ".." {
			if len(out) == 0 {
				return "", false
			}
			out = out[:len(out)-1]
		} else if p != "" && p != "." {
			out = append(out, p)
		}
	}
	return strings.Join(out, "/"), true
}

type target struct {
	Name    string   `json:"name"`
	Kind    string   `json:"kind"`
	Files   []string `json:"files"`
	Folders [][2]any `json:"folders"` // [folder, [paths left out]]
}

func (t *target) add(file string) {
	for _, f := range t.Files {
		if f == file {
			return
		}
	}
	t.Files = append(t.Files, file)
}

// The targets in project order. Xcode 16 lists whole folders. Older projects list every file.
func xcodeTargets(path, text string, keep func(string) bool) []target {
	all, err := (&plist{text: text}).value(0)
	if err != nil {
		return nil
	}
	word := func(v any) string { s, _ := v.(string); return s }
	list := func(v any) []any { l, _ := v.([]any); return l }
	top, _ := all.(map[string]any)
	objects, _ := top["objects"].(map[string]any)
	main, ok := top["rootObject"].(string)
	project, isMap := objects[main].(map[string]any)
	if !ok || !isMap {
		return nil
	}
	at := func(id any) map[string]any {
		if s, ok := id.(string); ok {
			o, _ := objects[s].(map[string]any)
			return o
		}
		return nil
	}
	parts := strings.Split(path, "/")
	root := strings.Join(parts[:max(0, len(parts)-2)], "/") + "/" + word(project["projectDirPath"])
	// Where each group and file is. Not ok means outside the mapped folder.
	type place struct {
		path string
		ok   bool
	}
	places, order := map[string]place{}, []string{}
	var visit func(id, base string, known bool)
	visit = func(id, base string, known bool) {
		if _, seen := places[id]; seen {
			return
		}
		o := at(id)
		tree, own := word(o["sourceTree"]), word(o["path"])
		switch {
		case tree == "" || tree == "<group>":
			known = known && !strings.HasPrefix(own, "/")
			base += "/" + own
		case tree == "SOURCE_ROOT":
			base, known = root+"/"+own, true
		default:
			known = false
		}
		here := place{}
		if known {
			here.path, here.ok = plainPath(base)
		}
		places[id] = here
		order = append(order, id)
		for _, kid := range list(o["children"]) {
			if s, ok := kid.(string); ok {
				visit(s, base, known)
			}
		}
	}
	visit(word(project["mainGroup"]), root, true)
	// A target can be listed twice. It counts once, but its folders come twice.
	listed, ids, out := []string{}, []string{}, map[string]*target{}
	for _, id := range list(project["targets"]) {
		if at(id)["isa"] != "PBXNativeTarget" {
			continue
		}
		t := at(id)
		made := &target{Name: word(t["name"]), Kind: strings.Replace(word(t["productType"]), "com.apple.product-type.", "", 1), Files: []string{}, Folders: [][2]any{}}
		if made.Name == "" {
			made.Name = "Target"
		}
		for _, phase := range list(t["buildPhases"]) {
			if at(phase)["isa"] != "PBXSourcesBuildPhase" {
				continue
			}
			for _, item := range list(at(phase)["files"]) {
				if file := places[word(at(item)["fileRef"])]; file.ok && file.path != "" && keep(file.path) {
					made.add(file.path)
				}
			}
		}
		listed = append(listed, id.(string))
		if out[id.(string)] == nil {
			ids = append(ids, id.(string))
		}
		out[id.(string)] = made
	}
	// A folder belongs to a target whole. Exceptions take files out of it, or lend
	// them to another target.
	for _, id := range listed {
		for _, folder := range list(at(id)["fileSystemSynchronizedGroups"]) {
			if base := places[word(folder)]; base.ok {
				out[id].Folders = append(out[id].Folders, [2]any{base.path, []string{}})
			}
		}
	}
	for _, folder := range order {
		base := places[folder]
		if !base.ok {
			continue
		}
		for _, set := range list(at(folder)["exceptions"]) {
			e := at(set)
			t := out[word(e["target"])]
			if t == nil {
				continue
			}
			names := []string{}
			for _, n := range list(e["membershipExceptions"]) {
				if name, ok := plainPath(base.path + "/" + word(n)); ok && name != "" {
					names = append(names, name)
				}
			}
			own := -1
			for i, f := range t.Folders {
				if f[0] == base.path {
					own = i
					break
				}
			}
			if own >= 0 {
				t.Folders[own][1] = append(t.Folders[own][1].([]string), names...)
				continue
			}
			for _, n := range names {
				if keep(n) {
					t.add(n)
				}
			}
		}
	}
	done := []target{}
	for _, id := range ids {
		if t := out[id]; len(t.Files)+len(t.Folders) > 0 {
			done = append(done, *t)
		}
	}
	return done
}
