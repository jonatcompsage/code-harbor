# Code Harbor as one file for each system, in bin/. Nothing is installed on this
# computer: Go's files, downloads and `make setup` stay in .local/, inside this folder.
DESKTOPS := desktop desktop-mac desktop-linux desktop-windows desktop-pi
.PHONY: all release mac linux windows pi native $(DESKTOPS) setup test clean

all:
	node build.cjs all

# The four, packed with checksums into bin/release/
release mac linux windows pi native $(DESKTOPS):
	node build.cjs $@

# This computer's version, as .local/bin/code-harbor
SYSTEM := $(shell uname -s)-$(shell uname -m)
THIS := $(if $(filter Darwin-%,$(SYSTEM)),mac,$(if $(filter Linux-x86_64,$(SYSTEM)),linux,$(if $(filter Linux-aarch64,$(SYSTEM)),pi,)))

setup:
	@test -n "$(THIS)" || { echo "There is no build for this computer. Use: node start.cjs /path/to/project"; exit 1; }
	node build.cjs $(THIS)
	@mkdir -p .local/bin
	@rm -f .local/bin/code-harbor
	@cp bin/$(THIS)/code-harbor .local/bin/code-harbor
	@echo "Ready: .local/bin/code-harbor [/path/to/project] [--window]"

test:
	node test.cjs

clean:
	rm -rf bin .local
