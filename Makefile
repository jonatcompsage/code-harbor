# Code Harbor as one file for each system, in bin/. Nothing is installed on this
# computer: Go's files and `make setup` stay in .local/, inside this folder.
.PHONY: all release mac linux windows pi native setup test test-go test-browser benchmark clean

GO := GOPATH="$(CURDIR)/.local/go" GOCACHE="$(CURDIR)/.local/go/cache" GOENV=off GOTOOLCHAIN=local GOPROXY=off GOFLAGS=-buildvcs=false go

all:
	$(GO) run ./tools all

# The four, packed with checksums into bin/release/
release mac linux windows pi native:
	$(GO) run ./tools $@

# This computer's version, as .local/bin/code-harbor
SYSTEM := $(shell uname -s)-$(shell uname -m)
THIS := $(if $(filter Darwin-%,$(SYSTEM)),mac,$(if $(filter Linux-x86_64,$(SYSTEM)),linux,$(if $(filter Linux-aarch64,$(SYSTEM)),pi,)))

setup:
	@test -n "$(THIS)" || { echo "There is no build for this computer. Use: go run ./server /path/to/project"; exit 1; }
	$(GO) run ./tools $(THIS)
	@mkdir -p .local/bin
	@rm -f .local/bin/code-harbor
	@cp bin/$(THIS)/code-harbor .local/bin/code-harbor
	@echo "Ready: .local/bin/code-harbor [/path/to/project] [--window]"

# The tests are the only thing here that needs Node.js.
test:
	node tests/run.cjs

test-go:
	$(GO) test ./...

test-browser:
	node tests/browser-test.cjs

benchmark:
	$(GO) test -run '^$$' -bench SavedEdit -benchtime=3x ./server
	$(GO) test -run '^$$' -bench RetainedHeap -benchtime=1200x ./server
	node --expose-gc tests/benchmark.cjs

clean:
	rm -rf bin .local native/built
