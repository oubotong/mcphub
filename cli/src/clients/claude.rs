use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use super::{AiClient, McpServerConfig};

/// Claude Desktop client
pub struct ClaudeDesktop;

impl ClaudeDesktop {
    pub fn new() -> Self {
        Self
    }
    
    fn get_config_dir() -> Option<PathBuf> {
        #[cfg(target_os = "macos")]
        {
            dirs::home_dir().map(|h| h.join("Library/Application Support/Claude"))
        }
        
        #[cfg(target_os = "windows")]
        {
            dirs::config_dir().map(|c| c.join("Claude"))
        }
        
        #[cfg(target_os = "linux")]
        {
            dirs::config_dir().map(|c| c.join("Claude"))
        }
    }
}

/// Claude Desktop config file format
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct ClaudeConfig {
    #[serde(default)]
    mcp_servers: HashMap<String, ClaudeMcpServer>,
    
    #[serde(flatten)]
    other: HashMap<String, serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct ClaudeMcpServer {
    command: String,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    args: Vec<String>,
    #[serde(default, skip_serializing_if = "HashMap::is_empty")]
    env: HashMap<String, String>,
}

impl AiClient for ClaudeDesktop {
    fn name(&self) -> &'static str {
        "claude-desktop"
    }
    
    fn display_name(&self) -> &'static str {
        "Claude Desktop"
    }
    
    fn is_installed(&self) -> bool {
        #[cfg(target_os = "macos")]
        {
            PathBuf::from("/Applications/Claude.app").exists()
        }
        
        #[cfg(target_os = "windows")]
        {
            // Check common installation paths
            let program_files = std::env::var("PROGRAMFILES").unwrap_or_default();
            PathBuf::from(program_files).join("Claude").join("Claude.exe").exists()
        }
        
        #[cfg(target_os = "linux")]
        {
            // Check if claude command exists
            std::process::Command::new("which")
                .arg("claude")
                .output()
                .map(|o| o.status.success())
                .unwrap_or(false)
        }
    }
    
    fn config_path(&self) -> Option<PathBuf> {
        Self::get_config_dir().map(|d| d.join("claude_desktop_config.json"))
    }
    
    fn add_server(&self, server_name: &str, config: &McpServerConfig) -> Result<()> {
        let config_path = self.config_path()
            .context("Could not determine Claude Desktop config path")?;
        
        // Ensure directory exists
        if let Some(parent) = config_path.parent() {
            fs::create_dir_all(parent)
                .context("Failed to create Claude config directory")?;
        }
        
        // Load existing config or create new
        let mut claude_config: ClaudeConfig = if config_path.exists() {
            let content = fs::read_to_string(&config_path)
                .context("Failed to read Claude config")?;
            serde_json::from_str(&content)
                .context("Failed to parse Claude config")?
        } else {
            ClaudeConfig::default()
        };
        
        // Add the server
        claude_config.mcp_servers.insert(
            server_name.to_string(),
            ClaudeMcpServer {
                command: config.command.clone(),
                args: config.args.clone(),
                env: config.env.clone(),
            },
        );
        
        // Write back
        let content = serde_json::to_string_pretty(&claude_config)
            .context("Failed to serialize Claude config")?;
        fs::write(&config_path, content)
            .context("Failed to write Claude config")?;
        
        Ok(())
    }
    
    fn remove_server(&self, server_name: &str) -> Result<()> {
        let config_path = self.config_path()
            .context("Could not determine Claude Desktop config path")?;
        
        if !config_path.exists() {
            return Ok(()); // Nothing to remove
        }
        
        let content = fs::read_to_string(&config_path)
            .context("Failed to read Claude config")?;
        let mut claude_config: ClaudeConfig = serde_json::from_str(&content)
            .context("Failed to parse Claude config")?;
        
        claude_config.mcp_servers.remove(server_name);
        
        let content = serde_json::to_string_pretty(&claude_config)
            .context("Failed to serialize Claude config")?;
        fs::write(&config_path, content)
            .context("Failed to write Claude config")?;
        
        Ok(())
    }
    
    fn list_servers(&self) -> Result<Vec<String>> {
        let config_path = self.config_path()
            .context("Could not determine Claude Desktop config path")?;
        
        if !config_path.exists() {
            return Ok(vec![]);
        }
        
        let content = fs::read_to_string(&config_path)
            .context("Failed to read Claude config")?;
        let claude_config: ClaudeConfig = serde_json::from_str(&content)
            .context("Failed to parse Claude config")?;
        
        Ok(claude_config.mcp_servers.keys().cloned().collect())
    }
}
