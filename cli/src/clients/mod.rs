pub mod detect;
pub mod claude;
pub mod cursor;
pub mod openclaw;

use anyhow::Result;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;

/// Represents a detected AI client
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DetectedClient {
    pub name: String,
    pub display_name: String,
    pub config_path: PathBuf,
    pub installed: bool,
    pub configured: bool,
}

/// MCP server configuration for a client
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct McpServerConfig {
    pub command: String,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub args: Vec<String>,
    #[serde(default, skip_serializing_if = "std::collections::HashMap::is_empty")]
    pub env: std::collections::HashMap<String, String>,
}

pub trait AiClient {
    /// Get the client identifier
    fn name(&self) -> &'static str;
    
    /// Get human-readable name
    fn display_name(&self) -> &'static str;
    
    /// Check if the client is installed
    fn is_installed(&self) -> bool;
    
    /// Get the config file path
    fn config_path(&self) -> Option<PathBuf>;
    
    /// Add an MCP server to the client's config
    fn add_server(&self, server_name: &str, config: &McpServerConfig) -> Result<()>;
    
    /// Remove an MCP server from the client's config
    fn remove_server(&self, server_name: &str) -> Result<()>;
    
    /// List configured MCP servers
    fn list_servers(&self) -> Result<Vec<String>>;
}
