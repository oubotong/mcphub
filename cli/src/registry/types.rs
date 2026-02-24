use serde::{Deserialize, Serialize};

/// MCP Server metadata from the registry
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServerMetadata {
    pub id: String,
    pub name: String,
    pub display_name: String,
    pub description: String,
    #[serde(default)]
    pub description_zh: Option<String>,
    pub version: String,
    pub runtime: Runtime,
    pub entry: String,
    #[serde(default)]
    pub repository: Option<String>,
    #[serde(default)]
    pub homepage: Option<String>,
    #[serde(default)]
    pub license: String,
    
    // MCP capabilities
    #[serde(default)]
    pub tools: Vec<String>,
    #[serde(default)]
    pub resources: Vec<String>,
    #[serde(default)]
    pub prompts: Vec<String>,
    
    // Permissions
    #[serde(default)]
    pub permissions: Vec<Permission>,
    
    // Environment variables
    #[serde(default)]
    pub env_vars: Vec<EnvVar>,
    
    // Supported clients
    #[serde(default)]
    pub clients: Vec<String>,
    
    // Trust level
    #[serde(default)]
    pub trust_level: TrustLevel,
    
    // Stats
    #[serde(default)]
    pub download_count: u64,
    #[serde(default)]
    pub weekly_downloads: u64,
    #[serde(default)]
    pub rating: f32,
    #[serde(default)]
    pub review_count: u32,
    
    // Author
    pub author: Author,
    
    // Category
    #[serde(default)]
    pub category: Option<Category>,
    
    // Tags
    #[serde(default)]
    pub tags: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum Runtime {
    #[default]
    Node,
    Python,
    Rust,
    Go,
    Other(String),
}

impl std::fmt::Display for Runtime {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Runtime::Node => write!(f, "node"),
            Runtime::Python => write!(f, "python"),
            Runtime::Rust => write!(f, "rust"),
            Runtime::Go => write!(f, "go"),
            Runtime::Other(s) => write!(f, "{}", s),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Permission {
    #[serde(rename = "type")]
    pub perm_type: String,
    pub target: Option<String>,
    pub description: Option<String>,
}

impl std::fmt::Display for Permission {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        if let Some(target) = &self.target {
            write!(f, "{}:{}", self.perm_type, target)
        } else {
            write!(f, "{}", self.perm_type)
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnvVar {
    pub name: String,
    pub description: Option<String>,
    pub required: bool,
    #[serde(default)]
    pub secret: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum TrustLevel {
    Official,
    Verified,
    #[default]
    Community,
}

impl std::fmt::Display for TrustLevel {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            TrustLevel::Official => write!(f, "official"),
            TrustLevel::Verified => write!(f, "verified"),
            TrustLevel::Community => write!(f, "community"),
        }
    }
}

impl TrustLevel {
    pub fn badge(&self) -> &'static str {
        match self {
            TrustLevel::Official => "✓ Official",
            TrustLevel::Verified => "✓ Verified",
            TrustLevel::Community => "Community",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Author {
    pub id: String,
    pub username: String,
    #[serde(default)]
    pub display_name: Option<String>,
    #[serde(default)]
    pub avatar_url: Option<String>,
    #[serde(default)]
    pub is_verified: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Category {
    pub id: String,
    pub slug: String,
    pub name: String,
    #[serde(default)]
    pub name_zh: Option<String>,
    #[serde(default)]
    pub icon: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServerVersion {
    pub version: String,
    pub changelog: Option<String>,
    pub package_url: Option<String>,
    pub checksum: Option<String>,
    pub size: Option<u64>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SearchResult {
    pub servers: Vec<ServerMetadata>,
    pub total: u64,
    pub page: u32,
    pub per_page: u32,
}

/// Local installed server record
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InstalledServer {
    pub name: String,
    pub version: String,
    pub installed_at: String,
    pub install_path: String,
    pub configured_clients: Vec<String>,
}

/// mcphub.json manifest format
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct McpHubManifest {
    pub name: String,
    pub version: String,
    pub description: String,
    #[serde(default)]
    pub description_zh: Option<String>,
    pub runtime: String,
    pub entry: String,
    #[serde(default)]
    pub repository: Option<String>,
    #[serde(default)]
    pub homepage: Option<String>,
    #[serde(default)]
    pub license: Option<String>,
    #[serde(default)]
    pub tools: Vec<String>,
    #[serde(default)]
    pub resources: Vec<String>,
    #[serde(default)]
    pub prompts: Vec<String>,
    #[serde(default)]
    pub permissions: Vec<String>,
    #[serde(default)]
    pub env: Vec<String>,
    #[serde(default)]
    pub clients: Vec<String>,
    #[serde(default)]
    pub categories: Vec<String>,
    #[serde(default)]
    pub tags: Vec<String>,
}
