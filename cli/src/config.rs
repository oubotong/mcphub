use anyhow::{Context, Result};
use colored::Colorize;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Config {
    /// Registry URL
    pub registry_url: String,
    
    /// Installation directory for MCP servers
    pub servers_dir: PathBuf,
    
    /// Auto-configure AI clients after installation
    pub auto_configure: bool,
    
    /// Default AI client to configure
    pub default_client: Option<String>,
}

impl Default for Config {
    fn default() -> Self {
        let home = dirs::home_dir().unwrap_or_else(|| PathBuf::from("."));
        Self {
            registry_url: "https://mcphub.dev/api".to_string(),
            servers_dir: home.join(".mcphub").join("servers"),
            auto_configure: true,
            default_client: None,
        }
    }
}

impl Config {
    pub fn load() -> Result<Self> {
        let config_path = Self::config_path()?;
        
        if config_path.exists() {
            let content = fs::read_to_string(&config_path)
                .context("Failed to read config file")?;
            let config: Config = toml::from_str(&content)
                .context("Failed to parse config file")?;
            Ok(config)
        } else {
            Ok(Config::default())
        }
    }
    
    pub fn save(&self) -> Result<()> {
        let config_path = Self::config_path()?;
        
        // Ensure directory exists
        if let Some(parent) = config_path.parent() {
            fs::create_dir_all(parent)
                .context("Failed to create config directory")?;
        }
        
        let content = toml::to_string_pretty(self)
            .context("Failed to serialize config")?;
        fs::write(&config_path, content)
            .context("Failed to write config file")?;
        
        Ok(())
    }
    
    fn config_path() -> Result<PathBuf> {
        let home = dirs::home_dir()
            .context("Could not determine home directory")?;
        Ok(home.join(".mcphub").join("config.toml"))
    }
    
    pub fn data_dir() -> Result<PathBuf> {
        let home = dirs::home_dir()
            .context("Could not determine home directory")?;
        Ok(home.join(".mcphub"))
    }
    
    pub fn installed_servers_file() -> Result<PathBuf> {
        Ok(Self::data_dir()?.join("installed.json"))
    }
}

pub fn show() -> Result<()> {
    let config = Config::load()?;
    println!("{}", "Current Configuration:".cyan().bold());
    println!();
    println!("  {} {}", "Registry URL:".white(), config.registry_url);
    println!("  {} {}", "Servers Dir:".white(), config.servers_dir.display());
    println!("  {} {}", "Auto Configure:".white(), config.auto_configure);
    println!("  {} {}", "Default Client:".white(), 
        config.default_client.as_deref().unwrap_or("(auto-detect)"));
    println!();
    println!("{} {}", "Config file:".dimmed(), Config::config_path()?.display());
    Ok(())
}

pub fn set(key: &str, value: &str) -> Result<()> {
    let mut config = Config::load()?;
    
    match key {
        "registry_url" => config.registry_url = value.to_string(),
        "servers_dir" => config.servers_dir = PathBuf::from(value),
        "auto_configure" => config.auto_configure = value.parse()
            .context("Invalid boolean value")?,
        "default_client" => config.default_client = Some(value.to_string()),
        _ => anyhow::bail!("Unknown config key: {}", key),
    }
    
    config.save()?;
    println!("{} Set {} = {}", "✓".green(), key.cyan(), value);
    Ok(())
}

pub fn get(key: &str) -> Result<()> {
    let config = Config::load()?;
    
    let value = match key {
        "registry_url" => config.registry_url,
        "servers_dir" => config.servers_dir.to_string_lossy().to_string(),
        "auto_configure" => config.auto_configure.to_string(),
        "default_client" => config.default_client.unwrap_or_else(|| "(auto-detect)".to_string()),
        _ => anyhow::bail!("Unknown config key: {}", key),
    };
    
    println!("{}", value);
    Ok(())
}

pub fn reset() -> Result<()> {
    let config = Config::default();
    config.save()?;
    println!("{} Configuration reset to defaults", "✓".green());
    Ok(())
}
