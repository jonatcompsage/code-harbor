package main

import (
	"fmt"
	"os"
	"os/exec"
	"syscall"
)

const noFollow = syscall.O_NOFOLLOW

func quiet(*exec.Cmd) {}

func deviceOf(path string) (uint64, error) {
	stat, err := os.Stat(path)
	if err != nil {
		return 0, err
	}
	return uint64(stat.Sys().(*syscall.Stat_t).Dev), nil
}

// Changes whenever the file does, also when a program puts its date back.
func stampOf(stat os.FileInfo) string {
	s := stat.Sys().(*syscall.Stat_t)
	return fmt.Sprint(s.Mtimespec.Nano(), s.Ctimespec.Nano(), s.Ino, s.Size)
}
