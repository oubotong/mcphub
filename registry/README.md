# MCP Hub Registry

This directory contains the metadata for all MCP Servers in MCP Hub.

## Structure

```
registry/
├── schema.json              # JSON Schema for validation
├── servers/
│   ├── _template.json       # Template for new servers
│   ├── official/            # Official/verified servers
│   │   ├── filesystem.json
│   │   ├── github.json
│   │   └── ...
│   └── community/           # Community-contributed servers
│       └── ...
└── README.md
```

## Adding a Server

See [CONTRIBUTING.md](../CONTRIBUTING.md) for detailed instructions.

**Quick steps:**

1. Copy `servers/_template.json`
2. Fill in your server details
3. Save to `servers/community/your-server.json`
4. Submit a Pull Request

## Schema

All server entries must conform to `schema.json`. Key fields:

- `name`: Scoped name (`@username/server-name`)
- `displayName`: Human-readable name
- `description`: What it does
- `version`: Semantic version
- `runtime`: `node` | `python` | `rust` | `go`
- `entry`: Entry point
- `repository`: Source code URL
- `tools`: List of MCP tools
- `permissions`: Required permissions

## Validation

```bash
# Validate a single file
npx ajv validate -s schema.json -d servers/community/my-server.json

# Validate all files
for f in servers/**/*.json; do
  npx ajv validate -s schema.json -d "$f"
done
```

## Categories

| Slug | Name | Icon |
|------|------|------|
| `cloud` | Cloud Services | ☁️ |
| `filesystem` | File System | 📁 |
| `database` | Database | 🗃️ |
| `network` | Network/API | 🌐 |
| `devtools` | Dev Tools | 🛠️ |
| `productivity` | Productivity | 📈 |
| `smarthome` | Smart Home | 🏠 |
| `creative` | Creative | 🎨 |

## Sync to Database

The registry is synced to the web database via GitHub Actions:

```yaml
on:
  push:
    paths:
      - 'registry/servers/**'
```
