package main

// Git, through fixed commands that only read. This follows start.cjs.

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

// Never a checkout, a hook or a build.
func git(root string, input []byte, args ...string) ([]byte, error) {
	ctx, stop := context.WithTimeout(context.Background(), 30*time.Second)
	defer stop()
	cmd := exec.CommandContext(ctx, "git", append([]string{"--no-pager", "-c", "core.fsmonitor=false"}, args...)...)
	cmd.Dir, cmd.Stdin = root, bytes.NewReader(input)
	for _, v := range os.Environ() {
		if len(v) < 4 || !strings.EqualFold(v[:4], "GIT_") {
			cmd.Env = append(cmd.Env, v)
		}
	}
	cmd.Env = append(cmd.Env, "GIT_TERMINAL_PROMPT=0", "GIT_OPTIONAL_LOCKS=0", "GIT_NO_LAZY_FETCH=1", "GIT_ALLOW_PROTOCOL=", "GIT_NO_REPLACE_OBJECTS=1")
	quiet(cmd)
	var trouble bytes.Buffer
	cmd.Stderr = &trouble
	out, err := cmd.Output()
	if errors.Is(err, exec.ErrNotFound) {
		return nil, errors.New("This project uses Git, and Git was not found on this computer.")
	}
	if err != nil {
		if text := strings.TrimSpace(trouble.String()); text != "" {
			return nil, errors.New("Git: " + strings.SplitN(text, "\n", 2)[0])
		}
		return nil, fmt.Errorf("Git: %w", err)
	}
	if len(out) > 160000000 {
		return nil, errors.New("Git sent more than 160 MB")
	}
	return out, nil
}

// A broken or missing Git must not silently show ignored files of a checkout.
func isCheckout(root string) (bool, error) {
	device, err := deviceOf(root)
	if err != nil {
		return false, err
	}
	for at := root; ; at = filepath.Dir(at) {
		if d, err := deviceOf(at); err != nil {
			return false, err
		} else if d != device {
			return false, nil
		}
		marker := filepath.Join(at, ".git")
		// Empty folders of this name are common in sandboxes and exported trees.
		// A real one holds HEAD and more, or is a file that points elsewhere.
		if _, err := os.Stat(marker); err == nil {
			real := true
			if stat, err := os.Lstat(marker); err != nil {
				return false, err
			} else if stat.IsDir() {
				items, err := os.ReadDir(marker)
				if err != nil {
					return false, err
				}
				real = len(items) > 0
			}
			if real {
				out, err := git(root, nil, "rev-parse", "--is-inside-work-tree")
				if err != nil {
					return false, err
				}
				if strings.TrimSpace(string(out)) == "true" {
					return true, nil
				}
				return false, errors.New("Cannot read the Git working tree.")
			}
		}
		if filepath.Dir(at) == at {
			return false, nil
		}
	}
}

type pastFrame struct {
	Title   string  `json:"title"`
	Skipped int     `json:"skipped"`
	Files   []*file `json:"files"`
}

var (
	isCommit = regexp.MustCompile(`^[a-f0-9]{40,64}$`).MatchString
	treeLine = regexp.MustCompile(`^100(?:644|755) blob ([0-9a-f]+)\s+(\d+)\t([\s\S]+)$`)
)

func history(root string, count int, limits limits) ([]pastFrame, error) {
	result := []pastFrame{}
	if count == 0 {
		return result, nil
	}
	refs, err := git(root, nil, "log", "--first-parent", "--format=%H %cs", "-n", strconv.Itoa(count), "--", ".")
	if err != nil {
		return nil, err
	}
	type blob struct {
		oid, path string
		size      int64
	}
	total, addresses := int64(0), map[string]bool{}
	for _, ref := range strings.Split(strings.TrimSpace(string(refs)), "\n") {
		if ref == "" {
			continue
		}
		commit, date, _ := strings.Cut(ref, " ")
		if !isCommit(commit) {
			return nil, errors.New("Invalid revision.")
		}
		tree, err := git(root, nil, "ls-tree", "-rlz", commit, "--", ".")
		if err != nil {
			return nil, err
		}
		blobs := []blob{}
		for _, line := range strings.Split(decode(tree), "\x00") {
			m := treeLine.FindStringSubmatch(line)
			if m == nil || !wanted(m[3]) {
				continue
			}
			if base := baseOf(m[3]); base != "lcov.info" && !allowedSource(base) {
				continue
			}
			size, _ := strconv.ParseInt(m[2], 10, 64)
			blobs = append(blobs, blob{m[1], m[3], size})
		}
		sort.SliceStable(blobs, func(i, j int) bool { return compareNames(blobs[i].path, blobs[j].path) < 0 })
		used, skipped, chosen := int64(0), 0, []blob{}
		for _, b := range blobs {
			// Old reports are left out, and the limits are those of a live scan.
			if strings.HasSuffix(b.path, "lcov.info") {
				continue
			}
			if len(chosen) >= limits.Files || b.size > largestFile || used+b.size > limits.Bytes {
				skipped++
				continue
			}
			used += b.size
			chosen = append(chosen, b)
		}
		for _, b := range chosen {
			addresses[b.path] = true
		}
		if total+used > limits.HistoryBytes || len(addresses) > limits.HistoryPaths {
			break
		}
		total += used
		files := []*file{}
		if len(chosen) > 0 {
			var ask strings.Builder
			for _, b := range chosen {
				ask.WriteString(b.oid + "\n")
			}
			out, err := git(root, []byte(ask.String()), "cat-file", "--batch")
			if err != nil {
				return nil, err
			}
			for _, b := range chosen {
				end := bytes.IndexByte(out, '\n')
				if end < 0 || string(out[:end]) != fmt.Sprintf("%s blob %d", b.oid, b.size) || int64(len(out)) < int64(end)+2+b.size {
					return nil, errors.New("Could not read a historical blob.")
				}
				body := out[end+1 : int64(end)+1+b.size]
				out = out[int64(end)+2+b.size:]
				if bytes.IndexByte(body, 0) >= 0 {
					skipped++
				} else {
					files = append(files, &file{path: b.path, text: decode(body)})
				}
			}
		}
		result = append([]pastFrame{{date + " · " + commit[:8], skipped, files}}, result...)
	}
	return result, nil
}

// When each file first came into the project, as the number of its commit.
func firstCommits(p *project) [][2]any {
	born, seen := [][2]any{}, map[string]bool{}
	if !p.tracked {
		return born
	}
	out, err := git(p.root, nil, "log", "--reverse", "--no-renames", "--diff-filter=A", "--relative", "--name-only", "-z", "--format=%x01", "--", ".")
	if err != nil {
		// A checkout without commits has no order of its own.
		return born
	}
	commit := 0
	for _, line := range strings.Split(decode(out), "\x00") {
		if strings.Contains(line, "\x01") {
			commit++
		}
		name := strings.NewReplacer("\x01", "", "\n", "").Replace(line)
		if name != "" && !seen[name] {
			seen[name] = true
			born = append(born, [2]any{name, commit})
		}
	}
	return born
}
