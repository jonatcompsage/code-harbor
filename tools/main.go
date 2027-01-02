// Makes Code Harbor into one file for each system. It needs nothing else to run.
//
//	go run ./tools mac linux windows pi     into bin/, or all four without a name
//	go run ./tools release                  all four, packed with checksums into bin/release/
//	go run ./tools native                   only the two window programs for macOS
//
// Go builds for every system from any other. Nothing is installed or downloaded, and
// Go's own files stay in .local/go.
package main

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"compress/flate"
	"compress/gzip"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"time"
)

var systems = []string{"mac", "linux", "windows", "pi"}

var targets = map[string][]string{
	"mac":     {"darwin/arm64", "darwin/amd64"},
	"linux":   {"linux/amd64"},
	"windows": {"windows/amd64"},
	"pi":      {"linux/arm64"},
}

var native = filepath.Join(".local", "native")

// A program that says nothing unless it fails.
func run(folder string, env []string, command string, args ...string) error {
	cmd := exec.Command(command, args...)
	var said bytes.Buffer
	cmd.Dir, cmd.Env, cmd.Stdout, cmd.Stderr = folder, env, &said, &said
	if err := cmd.Run(); err != nil {
		os.Stderr.Write(said.Bytes())
		return fmt.Errorf("%s: %w", command, err)
	}
	return nil
}

// Go with its files in this folder, and only the version that is installed.
func goEnv(more ...string) ([]string, error) {
	top, err := filepath.Abs(filepath.Join(".local", "go"))
	if err != nil {
		return nil, err
	}
	home := filepath.Join(top, "home")
	if err := os.MkdirAll(home, 0o755); err != nil {
		return nil, err
	}
	env := append(os.Environ(), "HOME="+home, "USERPROFILE="+home, "LOCALAPPDATA="+home, "APPDATA="+home, "GOENV=off", "GOPATH="+top, "GOCACHE="+filepath.Join(top, "cache"),
		"GOTOOLCHAIN=local", "GOFLAGS=-buildvcs=false", "GOPROXY=off", "GOTELEMETRY=off", "CGO_ENABLED=0")
	return append(env, more...), nil
}

// One file for Macs with Apple silicon and with Intel.
func bothChips(halves []string, to string) error {
	os.Remove(to) // macOS remembers the signature of a file it replaces.
	if err := run("", nil, "strip", append([]string{"-x"}, halves...)...); err != nil {
		return err
	}
	if err := run("", nil, "lipo", append(append([]string{"-create"}, halves...), "-output", to)...); err != nil {
		return err
	}
	if err := run("", nil, "codesign", "--force", "--sign", "-", "--identifier", filepath.Base(to), to); err != nil {
		return err
	}
	for _, half := range halves {
		if err := os.Remove(half); err != nil {
			return err
		}
	}
	return nil
}

// The two small programs that show a window on macOS.
func buildNative() error {
	if runtime.GOOS != "darwin" {
		return errors.New("The windows for macOS can only be built on a Mac.")
	}
	if err := os.MkdirAll(native, 0o755); err != nil {
		return err
	}
	for _, program := range []struct {
		name, source string
		frameworks   []string
	}{
		{"code-harbor-view", "window.swift", []string{"AppKit", "WebKit"}},
		{"code-harbor-direct", "direct.swift", []string{"AppKit", "JavaScriptCore", "OpenGL"}},
	} {
		to, err := filepath.Abs(filepath.Join(native, program.name))
		if err != nil {
			return err
		}
		from, err := os.Stat(filepath.Join("native", program.source))
		if err != nil {
			return err
		}
		if made, err := os.Stat(to); err == nil && made.ModTime().After(from.ModTime()) {
			continue
		}
		halves := []string{}
		for _, chip := range []string{"arm64", "x86_64"} {
			half := to + "-" + chip
			args := []string{"swiftc", "-O", "-suppress-warnings", "-target", chip + "-apple-macos13.0"}
			for _, framework := range program.frameworks {
				args = append(args, "-framework", framework)
			}
			if err := run("native", nil, "xcrun", append(args, "-o", half, program.source)...); err != nil {
				return errors.New(program.source + " did not build. It needs Apple's command line tools: xcode-select --install")
			}
			halves = append(halves, half)
		}
		if err := bothChips(halves, to); err != nil {
			return err
		}
	}
	stage, err := os.ReadFile(filepath.Join("native", "stage.js"))
	if err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(native, "stage.js"), stage, 0o644)
}

func build(name string) (string, error) {
	if name == "mac" {
		if err := buildNative(); err != nil {
			return "", err
		}
	}
	work, out := filepath.Join(".local", "build", name), filepath.Join("bin", name, "code-harbor")
	if name == "windows" {
		out += ".exe"
	}
	for _, folder := range []string{work, filepath.Dir(out)} {
		if err := os.MkdirAll(folder, 0o755); err != nil {
			return "", err
		}
	}
	defer os.RemoveAll(work)
	made := []string{}
	for _, system := range targets[name] {
		goos, goarch, _ := strings.Cut(system, "/")
		env, err := goEnv("GOOS="+goos, "GOARCH="+goarch)
		if err != nil {
			return "", err
		}
		file, args := filepath.Join(work, "code-harbor-"+goarch), []string{"build", "-trimpath", "-ldflags", "-s -w"}
		if name == "mac" {
			args = append(args, "-tags", "native")
		}
		if err := run("", env, "go", append(args, "-o", file, "./server")...); err != nil {
			return "", err
		}
		made = append(made, file)
	}
	if name == "mac" {
		if err := bothChips(made, out); err != nil {
			return "", err
		}
	} else {
		os.Remove(out)
		if err := os.Rename(made[0], out); err != nil {
			return "", err
		}
		if err := os.Chmod(out, 0o755); err != nil {
			return "", err
		}
	}
	return out, tell(out)
}

func tell(file string) error {
	stat, err := os.Stat(file)
	if err == nil {
		fmt.Printf("%s  %.1f MB\n", file, float64(stat.Size())/1e6)
	}
	return err
}

func version() (string, error) {
	body, err := os.ReadFile("package.json")
	if err != nil {
		return "", err
	}
	var about struct{ Version string }
	if err := json.Unmarshal(body, &about); err != nil {
		return "", err
	}
	if about.Version == "" {
		return "", errors.New("package.json has no version.")
	}
	return about.Version, nil
}

// What goes with a release: one archive for each system, which keeps the file
// executable, and the checksums. Nobody's name or folder goes in.
func release(files []string) error {
	version, err := version()
	if err != nil {
		return err
	}
	out := filepath.Join("bin", "release")
	if err := os.RemoveAll(out); err != nil {
		return err
	}
	if err := os.MkdirAll(out, 0o755); err != nil {
		return err
	}
	var sums strings.Builder
	for _, file := range files {
		name, pack, end := filepath.Base(filepath.Dir(file)), packTar, ".tar.gz"
		if name == "windows" {
			pack, end = packZip, ".zip"
		}
		body, err := os.ReadFile(file)
		if err != nil {
			return err
		}
		var packed bytes.Buffer
		if err := pack(&packed, filepath.Base(file), body, time.Now().Truncate(time.Second)); err != nil {
			return err
		}
		to := filepath.Join(out, "code-harbor-"+version+"-"+name+end)
		if err := os.WriteFile(to, packed.Bytes(), 0o644); err != nil {
			return err
		}
		fmt.Fprintf(&sums, "%x  %s\n", sha256.Sum256(packed.Bytes()), filepath.Base(to))
		if err := tell(to); err != nil {
			return err
		}
	}
	return os.WriteFile(filepath.Join(out, "SHA256SUMS"), []byte(sums.String()), 0o644)
}

func packTar(to io.Writer, name string, body []byte, at time.Time) error {
	small, err := gzip.NewWriterLevel(to, gzip.BestCompression)
	if err != nil {
		return err
	}
	all := tar.NewWriter(small)
	if err := all.WriteHeader(&tar.Header{Typeflag: tar.TypeReg, Name: name, Size: int64(len(body)), Mode: 0o755, ModTime: at, Uname: "root", Gname: "root"}); err != nil {
		return err
	}
	if _, err := all.Write(body); err != nil {
		return err
	}
	return errors.Join(all.Close(), small.Close())
}

func packZip(to io.Writer, name string, body []byte, at time.Time) error {
	all := zip.NewWriter(to)
	all.RegisterCompressor(zip.Deflate, func(out io.Writer) (io.WriteCloser, error) { return flate.NewWriter(out, flate.BestCompression) })
	about := &zip.FileHeader{Name: name, Method: zip.Deflate, Modified: at}
	about.SetMode(0o755)
	file, err := all.CreateHeader(about)
	if err != nil {
		return err
	}
	if _, err := file.Write(body); err != nil {
		return err
	}
	return all.Close()
}

func start(names []string) error {
	if _, err := os.Stat(filepath.Join("server", "main.go")); err != nil {
		return errors.New("Run this in the top folder of Code Harbor.")
	}
	for _, name := range names {
		if targets[name] == nil && !slices.Contains([]string{"all", "release", "native"}, name) {
			return errors.New("Choose mac, linux, windows, pi, all, release or native.")
		}
	}
	pack := slices.Contains(names, "release")
	if pack && runtime.GOOS != "darwin" {
		return errors.New("A release holds the Mac version too, so it can only be made on a Mac.")
	}
	if len(names) == 0 || pack || slices.Contains(names, "all") {
		names = systems
	}
	made := []string{}
	for _, name := range names {
		if name == "native" {
			if err := buildNative(); err != nil {
				return err
			}
			continue
		}
		if name == "mac" && runtime.GOOS != "darwin" {
			fmt.Println("mac: skipped, it can only be built on a Mac.")
			continue
		}
		file, err := build(name)
		if err != nil {
			return err
		}
		made = append(made, file)
	}
	if pack {
		return release(made)
	}
	return nil
}

func main() {
	if err := start(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "Build — "+err.Error())
		os.Exit(1)
	}
}
