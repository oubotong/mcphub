# Contributing to MCP Hub

Thanks for your interest in contributing! MCP Hub is an open-source registry for MCP Servers.

## Adding a New MCP Server

### Quick Start

1. **Fork this repository**

2. **Create a JSON file** for your server:
   ```
   registry/servers/community/your-server.json
   ```

3. **Use the template** from `registry/servers/_template.json`

4. **Submit a Pull Request**

### File Location

- **Official servers**: `registry/servers/official/` (maintainers only)
- **Community servers**: `registry/servers/community/`

### JSON Format

```json
{
  "name": "@username/server-name",
  "displayName": "My Server",
  "description": "A short description of what this server does.",
  "version": "1.0.0",
  "runtime": "node",
  "entry": "dist/index.js",
  "repository": "https://github.com/username/repo",
  "license": "MIT",
  "author": {
    "name": "Your Name",
    "url": "https://github.com/username"
  },
  "category": "devtools",
  "tools": ["tool1", "tool2"],
  "permissions": ["network:outbound:api.example.com"],
  "env": ["API_KEY"],
  "clients": ["claude-desktop", "cursor", "openclaw"],
  "tags": ["api", "automation"]
}
```

### Required Fields

| Field | Description |
|-------|-------------|
| `name` | Scoped name: `@username/server-name` |
| `displayName` | Human-readable name |
| `description` | What it does (10-200 chars) |
| `version` | Semantic version (e.g., `1.0.0`) |
| `runtime` | `node`, `python`, `rust`, `go` |
| `entry` | Entry point file |
| `repository` | GitHub/GitLab URL |
| `license` | SPDX identifier (MIT, Apache-2.0, etc.) |
| `author` | Name and URL |
| `category` | One of: `cloud`, `filesystem`, `database`, `network`, `devtools`, `productivity` |
| `tools` | List of MCP tools provided |

### Categories

| Category | Description | Icon |
|----------|-------------|------|
| `cloud` | Cloud services (S3, GDrive, Slack) | ☁️ |
| `filesystem` | Local file operations | 📁 |
| `database` | Database connections | 🗃️ |
| `network` | HTTP, APIs, web scraping | 🌐 |
| `devtools` | Git, Docker, CI/CD | 🛠️ |
| `productivity` | Calendar, email, tasks | 📈 |

### Validation

Before submitting, validate your JSON:

```bash
# Using mcphub CLI
mcphub validate registry/servers/community/your-server.json

# Or using jsonschema
npx ajv validate -s registry/schema.json -d registry/servers/community/your-server.json
```

### PR Guidelines

1. **One server per PR** (easier to review)
2. **Test your server** before submitting
3. **Include a brief description** of what your server does
4. **Add screenshots** if applicable

## Updating an Existing Server

1. Update the JSON file
2. Bump the `version` field
3. Submit a PR with changelog

## Reporting Issues

- Bug reports: [GitHub Issues](https://github.com/mcphub/mcphub/issues)
- Security issues: security@mcphub.dev

## Code of Conduct

Be respectful. No spam. No malware.

## Questions?

- Discord: [Join our server](https://discord.gg/mcphub)
- Discussions: [GitHub Discussions](https://github.com/mcphub/mcphub/discussions)

---

Thank you for contributing! 🎉
