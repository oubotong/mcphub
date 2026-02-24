use anyhow::Result;
use colored::Colorize;
use std::fs;

use crate::config::Config;
use crate::registry::{InstalledServer, RegistryClient};
use crate::commands::install;

pub async fn run(name: Option<&str>, verbose: bool) -> Result<()> {
    let installed_file = Config::installed_servers_file()?;
    
    if !installed_file.exists() {
        println!("{} No MCP servers installed", "ℹ".blue());
        return Ok(());
    }
    
    let content = fs::read_to_string(&installed_file)?;
    let installed: Vec<InstalledServer> = serde_json::from_str(&content)?;
    
    if installed.is_empty() {
        println!("{} No MCP servers installed", "ℹ".blue());
        return Ok(());
    }
    
    let client = RegistryClient::new()?;
    
    // Filter to specific server if name provided
    let to_check: Vec<_> = if let Some(name) = name {
        installed.iter()
            .filter(|s| s.name == name)
            .collect()
    } else {
        installed.iter().collect()
    };
    
    if to_check.is_empty() {
        if let Some(name) = name {
            println!("{} {} is not installed", "!".yellow(), name);
        }
        return Ok(());
    }
    
    println!("{} Checking for updates...\n", "→".cyan());
    
    let mut updates_available = vec![];
    
    for server in &to_check {
        if verbose {
            print!("  Checking {}...", server.name);
        }
        
        match client.get_server(&server.name).await {
            Ok(metadata) => {
                let current = semver::Version::parse(&server.version).ok();
                let latest = semver::Version::parse(&metadata.version).ok();
                
                let needs_update = match (current, latest) {
                    (Some(c), Some(l)) => l > c,
                    _ => server.version != metadata.version,
                };
                
                if needs_update {
                    if verbose {
                        println!(" {} → {}", server.version.dimmed(), metadata.version.green());
                    }
                    updates_available.push((server.name.clone(), server.version.clone(), metadata.version.clone()));
                } else {
                    if verbose {
                        println!(" {}", "up to date".green());
                    }
                }
            }
            Err(e) => {
                if verbose {
                    println!(" {} {}", "error:".red(), e);
                }
            }
        }
    }
    
    if updates_available.is_empty() {
        println!("{} All servers are up to date!", "✓".green());
        return Ok(());
    }
    
    println!("{} {} update(s) available:\n", "ℹ".blue(), updates_available.len());
    
    for (name, current, latest) in &updates_available {
        println!("  {} {} → {}", name.cyan(), current.dimmed(), latest.green());
    }
    
    println!();
    
    // Perform updates
    for (name, _current, _latest) in &updates_available {
        println!();
        install::run(name, None, true, verbose).await?;
    }
    
    println!();
    println!("{} All updates complete!", "✓".green().bold());
    
    Ok(())
}
