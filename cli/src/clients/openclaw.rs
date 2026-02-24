use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use super::{AiClient, McpServerConfig};

/// OpenClaw client
pub struct OpenClaw;

impl OpenClaw {
    pub fn new() -> Self {
        Self
    }
    
    fn get_config_dir() -> Option<PathBuf> {
        dirs::home_dir().map(|h| h.join(".openclaw"))
    }
}

/// OpenClaw MCP config format
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
struct OpenClawConfig {
    #[serde(default)]
    mcp_servers: HashMap<String, OpenClawMcpServer>,
    
    #[serde(flatten)]
    other: HashMap<String, serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct OpenClawMcpServer {
    command: String,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    args: Vec<String>,
    #[serde(default, skip_serializing_if = "HashMap::is_empty")]
    env: HashMap<String, String>,
}

impl AiClient for OpenClaw {
    fn name(&self) -> &'static str {
        "openclaw"
    }
    
    fn display_name(&self) -> &'static str {
        "OpenClaw"
    }
    
    fn is_installed(&self) -> bool {
        // Check if openclaw command exists
        std::process::Command::new("which")
            .arg("openclaw")
            .output()
            .map(|o| o.status.success())
            .unwrap_or(false)
        || Self::get_config_dir().map(|d| d.exists()).unwrap_or(false)
    }
    
    fn config_path(&self) -> Option<PathBuf> {
        Self::get_config_dir().map(|d| d.join("mcp-servers.json"))
    }
    
    fn add_server(&self, server_name: &str, config: &McpServerConfig) -> Result<()> {
        let config_path = self.config_path()
            .context("Could not determine OpenClaw config path")?;
        
        // Ensure directory exists
        if let Some(parent) = config_path.parent() {
            fs::create_dir_all(parent)
                .context("Failed to create OpenClaw config directory")?;
        }
        
        // Load existing config or create new
        let mut oc_config: OpenClawConfig = if config_path.exists() {
            let content = fs::read_to_string(&config_path)
                .context("Failed to read OpenClaw config")?;
            serde_json::from_str(&content)
                .context("Failed to parse OpenClaw config")?
        } else {
            OpenClawConfig::default()
        };
        
        // Add the server
        oc_config.mcp_servers.insert(
            server_name.to_string(),
            OpenClawMcpServer {
                command: config.command.clone(),
                args: config.args.clone(),
                env: config.env.clone(),
            },
        );
        
        // Write back
        let content = serde_json::to_string_pretty(&oc_config)
            .context("Failed to serialize OpenClaw config")?;
        fs::write(&config_path, content)
            .context("Failed to write OpenClaw config")?;
        
        Ok(())
    }
    
    fn remove_server(&self, server_name: &str) -> Result<()> {
        let config_path = self.config_path()
            .context("Could not determine OpenClaw config path")?;
        
        if !config_path.exists() {
            return Ok(());
        }
        
        let content = fs::read_to_string(&config_path)
            .context("Failed to read OpenClaw config")?;
        let mut oc_config: OpenClawConfig = serde_json::from_str(&content)
            .context("Failed to parse OpenClaw config")?;
        
        oc_config.mcp_servers.remove(server_name);
        
        let content = serde_json::to_string_pretty(&oc_config)
            .context("Failed to serialize OpenClaw config")?;
        fs::write(&config_path, content)
            .context("Failed to write OpenClaw config")?;
        
        Ok(())
    }
    
    fn list_servers(&self) -> Result<Vec<String>> {
        let config_path = self.config_path()
            .context("Could not determine OpenClaw config path")?;
        
        if !config_path.exists() {
            return Ok(vec![]);
        }
        
        let content = fs::read_to_string(&config_path)
            .context("Failed to read OpenClaw config")?;
        let oc_config: OpenClawConfig = serde_json::from_str(&content)
            .context("Failed to parse OpenClaw config")?;
        
        Ok(oc_config.mcp_servers.keys().cloned().collect())
    }
}
