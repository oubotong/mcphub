#!/bin/bash
# MCP Hub CLI Installer
# https://mcphub.dev

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}"
echo '  __  __  ____ ____    _   _       _     '
echo ' |  \/  |/ ___|  _ \  | | | |_   _| |__  '
echo ' | |\/| | |   | |_) | | |_| | | | | '"'"'_ \ '
echo ' | |  | | |___|  __/  |  _  | |_| | |_) |'
echo ' |_|  |_|\____|_|     |_| |_|\__,_|_.__/ '
echo -e "${NC}"
echo "MCP Hub CLI Installer"
echo ""

# Detect OS and architecture
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)

case "$OS" in
    linux)
        OS="linux"
        ;;
    darwin)
        OS="darwin"
        ;;
    *)
        echo -e "${RED}Error: Unsupported operating system: $OS${NC}"
        exit 1
        ;;
esac

case "$ARCH" in
    x86_64|amd64)
        ARCH="x86_64"
        ;;
    arm64|aarch64)
        ARCH="aarch64"
        ;;
    *)
        echo -e "${RED}Error: Unsupported architecture: $ARCH${NC}"
        exit 1
        ;;
esac

# Construct download URL
VERSION="latest"
BINARY_NAME="mcphub-${OS}-${ARCH}"
DOWNLOAD_URL="https://github.com/mcphub/mcphub/releases/${VERSION}/download/${BINARY_NAME}.tar.gz"

# Installation directory
INSTALL_DIR="${HOME}/.mcphub/bin"
BINARY_PATH="${INSTALL_DIR}/mcphub"

echo "Detected: ${OS} ${ARCH}"
echo "Installing to: ${INSTALL_DIR}"
echo ""

# Create installation directory
mkdir -p "$INSTALL_DIR"

# Download and extract
echo -e "${CYAN}Downloading MCP Hub CLI...${NC}"
TEMP_DIR=$(mktemp -d)
TEMP_FILE="${TEMP_DIR}/mcphub.tar.gz"

if command -v curl &> /dev/null; then
    curl -fsSL "$DOWNLOAD_URL" -o "$TEMP_FILE" 2>/dev/null || {
        echo -e "${RED}Error: Failed to download from ${DOWNLOAD_URL}${NC}"
        echo "Please check your internet connection or try again later."
        rm -rf "$TEMP_DIR"
        exit 1
    }
elif command -v wget &> /dev/null; then
    wget -q "$DOWNLOAD_URL" -O "$TEMP_FILE" 2>/dev/null || {
        echo -e "${RED}Error: Failed to download${NC}"
        rm -rf "$TEMP_DIR"
        exit 1
    }
else
    echo -e "${RED}Error: curl or wget is required${NC}"
    exit 1
fi

echo -e "${CYAN}Extracting...${NC}"
tar -xzf "$TEMP_FILE" -C "$TEMP_DIR"
mv "${TEMP_DIR}/mcphub" "$BINARY_PATH"
chmod +x "$BINARY_PATH"

# Cleanup
rm -rf "$TEMP_DIR"

echo -e "${GREEN}✓ MCP Hub CLI installed successfully!${NC}"
echo ""

# Add to PATH
SHELL_NAME=$(basename "$SHELL")
PROFILE_FILE=""

case "$SHELL_NAME" in
    bash)
        if [[ -f "${HOME}/.bashrc" ]]; then
            PROFILE_FILE="${HOME}/.bashrc"
        elif [[ -f "${HOME}/.bash_profile" ]]; then
            PROFILE_FILE="${HOME}/.bash_profile"
        fi
        ;;
    zsh)
        PROFILE_FILE="${HOME}/.zshrc"
        ;;
    fish)
        PROFILE_FILE="${HOME}/.config/fish/config.fish"
        ;;
esac

PATH_EXPORT="export PATH=\"\$HOME/.mcphub/bin:\$PATH\""
FISH_PATH_EXPORT="set -gx PATH \$HOME/.mcphub/bin \$PATH"

if [[ -n "$PROFILE_FILE" ]]; then
    if ! grep -q ".mcphub/bin" "$PROFILE_FILE" 2>/dev/null; then
        echo "" >> "$PROFILE_FILE"
        echo "# MCP Hub CLI" >> "$PROFILE_FILE"
        if [[ "$SHELL_NAME" == "fish" ]]; then
            echo "$FISH_PATH_EXPORT" >> "$PROFILE_FILE"
        else
            echo "$PATH_EXPORT" >> "$PROFILE_FILE"
        fi
        echo -e "${GREEN}✓ Added to PATH in ${PROFILE_FILE}${NC}"
    fi
fi

echo ""
echo "To get started, run:"
echo ""
echo -e "  ${CYAN}source ${PROFILE_FILE}${NC}  # Reload your shell"
echo -e "  ${CYAN}mcphub doctor${NC}            # Check your setup"
echo -e "  ${CYAN}mcphub search database${NC}   # Search for servers"
echo ""
echo "For more information, visit: https://mcphub.dev"
