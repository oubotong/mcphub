<p align="center">
  <img src="docs/logo.svg" alt="MCP Hub" width="120" height="120">
</p>

<h1 align="center">MCP Hub</h1>

<p align="center">
  <strong>AI Plugin Store — Open Source MCP Server Registry</strong>
</p>

<p align="center">
  <a href="https://github.com/mcphub/mcphub/actions"><img src="https://img.shields.io/github/actions/workflow/status/mcphub/mcphub/ci.yml?branch=main&style=flat-square" alt="Build Status"></a>
  <a href="https://github.com/mcphub/mcphub/releases"><img src="https://img.shields.io/github/v/release/mcphub/mcphub?style=flat-square" alt="Release"></a>
  <a href="https://github.com/mcphub/mcphub/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License"></a>
  <a href="https://discord.gg/mcphub"><img src="https://img.shields.io/discord/123456789?style=flat-square&logo=discord&logoColor=white" alt="Discord"></a>
</p>

<p align="center">
  <a href="https://mcphub.dev">Website</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#adding-your-server">Add Your Server</a> •
  <a href="https://mcphub.dev/docs">Docs</a>
</p>

---

## What is MCP Hub?

**MCP Hub** is an open-source registry for [MCP (Model Context Protocol)](https://modelcontextprotocol.io) servers. It helps you discover, install, and manage MCP servers that extend your AI assistant's capabilities.

Think of it as **npm for AI plugins** — one command to install any MCP server, with automatic configuration for Claude Desktop, Cursor, and other AI clients.

### The Problem

MCP servers let AI assistants connect to external tools and data. But currently:

- 🔍 **Hard to discover** — No central place to find available servers
- 📦 **Hard to install** — Each server has different setup steps
- ⚙️ **Hard to manage** — Manual configuration for each AI client

### The Solution

```bash
mcphub install @official/github
```

One command. Auto-configured. Ready to use.

## Features

- 🚀 **One-Click Install** — Install any MCP server with a single command
- 🔧 **Auto-Configure** — Automatically sets up Claude Desktop, Cursor, OpenClaw
- 🔍 **Search & Browse** — Find servers by category, tags, or keywords
- 🛡️ **Security First** — Clear permission declarations before install
- 🌐 **Cross-Platform** — Works on macOS, Linux, and Windows
- 📖 **Open Source** — Community-driven, transparent, free forever

## Installation

### Quick Install (Recommended)

```bash
curl -fsSL https://mcphub.dev/install.sh | sh
```

### Using Homebrew (macOS)

```bash
brew install mcphub/tap/mcphub
```

### Using Cargo (Rust)

```bash
cargo install mcphub
```

### Manual Download

Download the latest binary from [Releases](https://github.com/mcphub/mcphub/releases).

## Usage

### Search for Servers

```bash
mcphub search database      # Search by keyword
mcphub search --category devtools  # Filter by category
```

### Install a Server

```bash
mcphub install @official/github
mcphub install @official/filesystem
mcphub install @community/weather
```

The CLI automatically:
1. Downloads the server package
2. Installs dependencies
3. Configures your AI client (Claude Desktop, Cursor, etc.)

### Manage Installed Servers

```bash
mcphub list                 # List installed servers
mcphub update               # Update all servers
mcphub update @official/github  # Update specific server
mcphub remove @official/github  # Uninstall server
mcphub info @official/github    # Show server details
```

### Check Your Setup

```bash
mcphub doctor               # Verify environment and configuration
```

## Supported AI Clients

| Client | Auto-Configure | Status |
|--------|----------------|--------|
| [Claude Desktop](https://claude.ai/download) | ✅ | Supported |
| [Cursor](https://cursor.sh) | ✅ | Supported |
| [OpenClaw](https://openclaw.ai) | ✅ | Supported |
| [Windsurf](https://codeium.com/windsurf) | 🔜 | Coming Soon |
| [Continue](https://continue.dev) | 🔜 | Coming Soon |

## Adding Your Server

MCP Hub is open source! Add your MCP server via Pull Request.

### Quick Steps

1. **Fork this repository**

2. **Create your server file:**
   ```bash
   cp registry/servers/_template.json registry/servers/community/my-server.json
   ```

3. **Fill in your server details:**
   ```json
   {
     "name": "@username/my-server",
     "displayName": "My Server",
     "description": "A short description of what this server does.",
     "version": "1.0.0",
     "runtime": "node",
     "entry": "dist/index.js",
     "repository": "https://github.com/username/my-server",
     "license": "MIT",
     "author": {
       "name": "Your Name",
       "url": "https://github.com/username"
     },
     "category": "devtools",
     "tools": ["tool_one", "tool_two"],
     "permissions": ["network:outbound:api.example.com"],
     "env": ["API_KEY"],
     "clients": ["claude-desktop", "cursor", "openclaw"],
     "tags": ["api", "automation"]
   }
   ```

4. **Submit a Pull Request**

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

### Categories

| Category | Description | Icon |
|----------|-------------|------|
| `cloud` | Cloud services (AWS, GDrive, Slack) | ☁️ |
| `filesystem` | Local file operations | 📁 |
| `database` | Database connections (Postgres, MySQL) | 🗃️ |
| `network` | HTTP clients, APIs, web scraping | 🌐 |
| `devtools` | Git, Docker, CI/CD tools | 🛠️ |
| `productivity` | Calendar, email, task management | 📈 |
| `smarthome` | IoT and home automation | 🏠 |
| `creative` | Image, audio, video tools | 🎨 |

## Project Structure

```
mcphub/
├── cli/                    # Rust CLI tool
│   ├── src/
│   │   ├── commands/       # CLI commands (install, search, etc.)
│   │   ├── clients/        # AI client detection & config
│   │   ├── installer/      # Package installation logic
│   │   └── registry/       # Registry API client
│   └── Cargo.toml
├── web/                    # Next.js website
│   ├── src/app/            # Pages and API routes
│   ├── prisma/             # Database schema
│   └── package.json
├── registry/               # Server metadata (JSON)
│   ├── schema.json         # JSON Schema for validation
│   └── servers/
│       ├── official/       # Official servers
│       └── community/      # Community servers
├── docs/                   # Documentation
└── scripts/                # Build and sync scripts
```

## Tech Stack

| Component | Technology |
|-----------|------------|
| CLI | Rust, Clap, Tokio, Reqwest |
| Website | Next.js 16, React 19, Tailwind CSS |
| Database | SQLite (dev) / PostgreSQL (prod) |
| ORM | Prisma |

## Development

### Prerequisites

- Rust 1.70+
- Node.js 20+
- pnpm

### Setup

```bash
# Clone the repository
git clone https://github.com/mcphub/mcphub.git
cd mcphub

# Build CLI
cd cli
cargo build

# Setup web
cd ../web
pnpm install
pnpm run db:seed
pnpm run dev
```

### Running Tests

```bash
# CLI tests
cd cli && cargo test

# Web tests
cd web && pnpm test
```

## Roadmap

- [x] CLI core (install, search, remove, update)
- [x] Auto-configure Claude Desktop, Cursor, OpenClaw
- [x] Web registry browser
- [x] JSON-based server registry
- [ ] GitHub Actions for auto-sync
- [ ] Server verification badges
- [ ] Download statistics
- [ ] User reviews and ratings
- [ ] GUI desktop app (Tauri)

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

- 🐛 **Bug Reports**: [Open an issue](https://github.com/mcphub/mcphub/issues)
- 💡 **Feature Requests**: [Start a discussion](https://github.com/mcphub/mcphub/discussions)
- 📦 **Add a Server**: Submit a PR to `registry/servers/community/`

## Community

- 💬 [Discord](https://discord.gg/mcphub)
- 🐦 [Twitter](https://twitter.com/mcphub)
- 📧 [Email](mailto:hello@mcphub.dev)

## Related Projects

- [Model Context Protocol](https://modelcontextprotocol.io) — The MCP specification by Anthropic
- [MCP Servers](https://github.com/modelcontextprotocol/servers) — Official MCP server implementations
- [Awesome MCP](https://github.com/punkpeye/awesome-mcp-servers) — Curated list of MCP servers

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Made with ❤️ by the MCP Hub community
</p>

<p align="center">
  <a href="https://mcphub.dev">mcphub.dev</a>
</p>
