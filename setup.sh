#!/bin/sh
# SPDX-License-Identifier: GPL-2.0-or-later
#
# xaos-rs — real-time interactive fractal zoomer
# Copyright (C) 2026 J.B. Langston
#
# This program is free software; you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation; either version 2 of the License, or
# (at your option) any later version.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with this program; if not, see <https://www.gnu.org/licenses/>.

# Install what Cargo needs to build xaos-rs and what the desktop app needs to
# start, on macOS and Linux. It skips anything you already have.
#
#   ./setup.sh           Install missing packages, then Rust
#   ./setup.sh --check   Report what is missing and change nothing
#   ./setup.sh --yes     Install without asking, for CI and containers
set -eu

usage() {
    echo "Usage: ./setup.sh [--check | --yes]" >&2
    exit 2
}

mode=install
[ $# -le 1 ] || usage
case "${1-}" in
    "") ;;
    --check) mode=check ;;
    --yes) mode=yes ;;
    *) usage ;;
esac

have() { command -v "$1" >/dev/null 2>&1; }

have_cargo() { have cargo || [ -x "${CARGO_HOME:-$HOME/.cargo}/bin/cargo" ]; }

as_root() {
    if [ "$(id -u)" -eq 0 ]; then "$@"; else sudo "$@"; fi
}

installed() {
    if [ "$manager" = apt-get ]; then
        [ "$(dpkg-query -W -f='${db:Status-Status}' "$1" 2>/dev/null)" = installed ]
    else
        rpm -q --whatprovides "$1" >/dev/null 2>&1
    fi
}

# The compiler links the build. The app loads the libraries when it starts, so
# a missing one stops it from launching without failing the build.
linux_packages() {
    if have apt-get; then
        manager=apt-get
        compiler=build-essential
        libraries="libwayland-client0 libwayland-egl1 libx11-6 libx11-xcb1
            libxcursor1 libxi6 libxkbcommon0 libxkbcommon-x11-0 libegl1
            libvulkan1 mesa-vulkan-drivers"
    elif have dnf; then
        manager=dnf
        compiler=gcc
        libraries="libwayland-client libwayland-egl libX11 libX11-xcb
            libXcursor libXi libxkbcommon libxkbcommon-x11 libglvnd-egl
            vulkan-loader mesa-vulkan-drivers"
    else
        echo "This script knows apt and dnf. With your package manager, install a C" >&2
        echo "compiler and linker, and the Wayland client and EGL, X11, X11-xcb, Xcursor," >&2
        echo "Xi, xkbcommon, xkbcommon-x11, EGL and Vulkan libraries and a Vulkan driver." >&2
        problem=1
        return
    fi
    missing=
    have cc || missing=" $compiler"
    if ! have_cargo && ! have curl; then missing="$missing curl"; fi
    for package in $libraries; do
        installed "$package" || missing="$missing $package"
    done
    if [ -z "$missing" ]; then
        echo "Linux packages: all found"
    elif [ "$mode" = check ]; then
        echo "Missing Linux packages:$missing"
        problem=1
    else
        echo "Installing:$missing"
        [ "$manager" = dnf ] || as_root apt-get update
        yes=
        [ "$mode" = install ] || yes=-y
        # Both lists are meant to split into separate arguments.
        # shellcheck disable=SC2086
        as_root "$manager" install $yes $missing
    fi
}

mac_tools() {
    if xcode-select -p >/dev/null 2>&1; then
        echo "Command Line Tools: found"
    elif [ "$mode" = check ]; then
        echo "Missing: Command Line Tools"
        problem=1
    else
        xcode-select --install
        echo "Finish the Command Line Tools installer, then run ./setup.sh again."
        exit 1
    fi
}

rust() {
    if have_cargo; then
        echo "Rust: found"
    elif [ "$mode" = check ]; then
        echo "Missing: Rust"
        problem=1
    else
        echo "Installing Rust with rustup from https://rustup.rs"
        yes=
        [ "$mode" = install ] || yes=-y
        # shellcheck disable=SC2086
        curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- $yes
        have_cargo || { echo "Rust was not installed." >&2; exit 1; }
        echo "Open a new terminal so it can find Cargo."
    fi
}

problem=0
case "$(uname -s)" in
    Linux) linux_packages ;;
    Darwin) mac_tools ;;
    *) echo "On Windows, follow the README. Otherwise install Rust and a C compiler." >&2; exit 1 ;;
esac
rust

if [ "$problem" -ne 0 ]; then
    [ "$mode" != check ] || echo "Run ./setup.sh to install what it can."
    exit 1
fi
[ "$mode" = check ] || echo "Ready. Run: cargo run --release"
