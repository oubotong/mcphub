use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use super::{AiClient, McpServerConfig};

/// Cursor editor client
pub struct CursorEditor;

impl CursorEditor {
    pub fn new() -> Self {
        Self
    }
    
    fn get_config_dir() -> Option<PathBuf> {
        #[cfg(target_os = "macos")]
        {
            dirs::home_dir().map(|h| h.join("Library/Application Support/Cursor/User"))
        }
        
        #[cfg(target_os = "windows")]
        {
            dirs::config_dir().map(|c| c.join("Cursor/User"))
        }
        
        #[cfg(target_os = "linux")]
        {
            dirs::config_dir().map(|c| c.join("Cursor/User"))
        }
    }
}

/// Cursor MCP config format (in settings.json)
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
struct CursorSettings {
    #[serde(default, rename = "mcp.servers")]
    mcp_servers: HashMap<String, CursorMcpServer>,
    
    #[serde(flatten)]
    other: HashMap<String, serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct CursorMcpServer {
    command: String,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    args: Vec<String>,
    #[serde(default, skip_serializing_if = "HashMap::is_empty")]
    env: HashMap<String, String>,
}

impl AiClient for CursorEditor {
    fn name(&self) -> &'static str {
        "cursor"
    }
    
    fn display_name(&self) -> &'static str {
        "Cursor"
    }
    
    fn is_installed(&self) -> bool {
        #[cfg(target_os = "macos")]
        {
            PathBuf::from("/Applications/Cursor.app").exists()
        }
        
        #[cfg(target_os = "windows")]
        {
            let local_app_data = std::env::var("LOCALAPPDATA").unwrap_or_default();
            PathBuf::from(local_app_data).join("Programs/Cursor/Cursor.exe").exists()
        }
        
        #[cfg(target_os = "linux")]
        {
            std::process::Command::new("which")
                .arg("cursor")
                .output()
                .map(|o| o.status.success())
                .unwrap_or(false)
        }
    }
    
    fn config_path(&self) -> Option<PathBuf> {
        Self::get_config_dir().map(|d| d.join("settings.json"))
    }
    
    fn add_server(&self, server_name: &str, config: &McpServerConfig) -> Result<()> {
        let config_path = self.config_path()
            .context("Could not determine Cursor config path")?;
        
        // Load existing config or create new
        let mut settings: serde_json::Value = if config_path.exists() {
            let content = fs::read_to_string(&config_path)
                .context("Failed to read Cursor settings")?;
            serde_json::from_str(&content)
                .context("Failed to parse Cursor settings")?
        } else {
            serde_json::json!({})
        };
        
        // Ensure mcp.servers exists
        if !settings.get("mcp.servers").is_some() {
            settings["mcp.servers"] = serde_json::json!({});
        }
        
        // Add the server
        settings["mcp.servers"][server_name] = serde_json::json!({
            "command": config.command,
            "args": config.args,
            "env": config.env,
        });
        
        // Ensure directory exists
        if let Some(parent) = config_path.parent() {
            fs::create_dir_all(parent)
                .context("Failed to create Cursor config directory")?;
        }
        
        // Write back
        let content = serde_json::to_string_pretty(&settings)
            .context("Failed to serialize Cursor settings")?;
        fs::write(&config_path, content)
            .context("Failed to write Cursor settings")?;
        
        Ok(())
    }
    
    fn remove_server(&self, server_name: &str) -> Result<()> {
        let config_path = self.config_path()
            .context("Could not determine Cursor config path")?;
        
        if !config_path.exists() {
            return Ok(());
        }
        
        let content = fs::read_to_string(&config_path)
            .context("Failed to read Cursor settings")?;
        let mut settings: serde_json::Value = serde_json::from_str(&content)
            .context("Failed to parse Cursor settings")?;
        
        if let Some(servers) = settings.get_mut("mcp.servers") {
            if let Some(obj) = servers.as_object_mut() {
                obj.remove(server_name);
            }
        }
        
        let content = serde_json::to_string_pretty(&settings)
            .context("Failed to serialize Cursor settings")?;
        fs::write(&config_path, content)
            .context("Failed to write Cursor settings")?;
        
        Ok(())
    }
    
    fn list_servers(&self) -> Result<Vec<String>> {
        let config_path = self.config_path()
            .context("Could not determine Cursor config path")?;
        
        if !config_path.exists() {
            return Ok(vec![]);
        }
        
        let content = fs::read_to_string(&config_path)
            .context("Failed to read Cursor settings")?;
        let settings: serde_json::Value = serde_json::from_str(&content)
            .context("Failed to parse Cursor settings")?;
        
        let servers = settings.get("mcp.servers")
            .and_then(|s| s.as_object())
            .map(|obj| obj.keys().cloned().collect())
            .unwrap_or_default();
        
        Ok(servers)
    }
}
