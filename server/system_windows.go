package main

import (
	"fmt"
	"os"
	"os/exec"
	"syscall"
)

const noFollow = 0

// Git would flash a console window otherwise.
func quiet(cmd *exec.Cmd) { cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true} }

// Every folder above another one is on the same drive here.
func deviceOf(path string) (uint64, error) { _, err := os.Stat(path); return 0, err }

func stampOf(stat os.FileInfo) string { return fmt.Sprint(stat.ModTime().UnixNano(), stat.Size()) }
