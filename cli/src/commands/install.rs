use anyhow::{Context, Result};
use chrono::Utc;
use colored::Colorize;
use dialoguer::Confirm;
use indicatif::{ProgressBar, ProgressStyle};
use std::fs;
use std::time::Duration;

use crate::config::Config;
use crate::registry::{RegistryClient, InstalledServer, Runtime};
use crate::installer::{self, package};
use crate::clients::{self, McpServerConfig};

pub async fn run(
    name: &str,
    version: Option<&str>,
    yes: bool,
    verbose: bool,
) -> Result<()> {
    println!("{} Installing {}...", "→".cyan(), name.cyan().bold());
    
    // Check if already installed
    if installer::is_installed(name)? {
        println!("{} {} is already installed", "!".yellow(), name);
        if !yes {
            let confirm = Confirm::new()
                .with_prompt("Do you want to reinstall?")
                .default(false)
                .interact()?;
            
            if !confirm {
                return Ok(());
            }
        }
    }
    
    // Fetch server metadata
    let client = RegistryClient::new()?;
    
    let pb = ProgressBar::new_spinner();
    pb.set_style(ProgressStyle::default_spinner()
        .template("{spinner:.cyan} {msg}")
        .unwrap());
    pb.set_message("Fetching server info...");
    pb.enable_steady_tick(Duration::from_millis(100));
    
    let metadata = client.get_server(name).await
        .context("Failed to fetch server metadata")?;
    
    pb.finish_and_clear();
    
    // Show server info
    println!();
    println!("  {} {} v{}", "📦".to_string(), metadata.display_name.bold(), metadata.version);
    println!("  {}", metadata.description.dimmed());
    println!();
    
    // Show permissions warning
    if !metadata.permissions.is_empty() {
        println!("  {} This server requires the following permissions:", "⚠".yellow());
        for perm in &metadata.permissions {
            println!("    {} {}", "•".dimmed(), perm);
        }
        println!();
    }
    
    // Show required env vars
    if !metadata.env_vars.is_empty() {
        let required: Vec<_> = metadata.env_vars.iter()
            .filter(|e| e.required)
            .collect();
        
        if !required.is_empty() {
            println!("  {} Required environment variables:", "ℹ".blue());
            for env in required {
                print!("    {} {}", "•".dimmed(), env.name);
                if let Some(desc) = &env.description {
                    print!(" - {}", desc.dimmed());
                }
                println!();
            }
            println!();
        }
    }
    
    // Confirm installation
    if !yes {
        let confirm = Confirm::new()
            .with_prompt("Continue with installation?")
            .default(true)
            .interact()?;
        
        if !confirm {
            println!("{} Installation cancelled", "✗".red());
            return Ok(());
        }
    }
    
    // Download package
    let pb = ProgressBar::new_spinner();
    pb.set_style(ProgressStyle::default_spinner()
        .template("{spinner:.cyan} {msg}")
        .unwrap());
    pb.set_message("Downloading package...");
    pb.enable_steady_tick(Duration::from_millis(100));
    
    let target_version = version.unwrap_or(&metadata.version);
    let package_data = client.download_package(name, target_version).await
        .context("Failed to download package")?;
    
    pb.finish_with_message(format!("{} Downloaded {} bytes", "✓".green(), package_data.len()));
    
    // Install package
    let pb = ProgressBar::new_spinner();
    pb.set_message("Installing...");
    pb.enable_steady_tick(Duration::from_millis(100));
    
    let install_path = installer::install_server(&metadata, &package_data).await
        .context("Failed to install server")?;
    
    pb.finish_with_message(format!("{} Installed to {}", "✓".green(), install_path.display()));
    
    // Record installation
    record_installation(&metadata, &install_path)?;
    
    // Record download stats (fire and forget)
    let _ = client.record_download(name, target_version).await;
    
    // Configure AI clients
    let config = Config::load()?;
    if config.auto_configure {
        configure_clients(&metadata, &install_path, verbose)?;
    }
    
    println!();
    println!("{} {} installed successfully!", "✓".green().bold(), name.cyan());
    
    // Show tools
    if !metadata.tools.is_empty() {
        println!();
        println!("  Available tools:");
        for tool in &metadata.tools {
            println!("    {} {}", "•".dimmed(), tool);
        }
    }
    
    // Show next steps
    if !metadata.env_vars.is_empty() {
        let required: Vec<_> = metadata.env_vars.iter()
            .filter(|e| e.required)
            .collect();
        
        if !required.is_empty() {
            println!();
            println!("  {} Set required environment variables:", "→".cyan());
            for env in required {
                println!("    export {}=your_value", env.name);
            }
        }
    }
    
    Ok(())
}

fn record_installation(
    metadata: &crate::registry::ServerMetadata,
    install_path: &std::path::Path,
) -> Result<()> {
    let installed_file = Config::installed_servers_file()?;
    
    // Load existing or create new
    let mut installed: Vec<InstalledServer> = if installed_file.exists() {
        let content = fs::read_to_string(&installed_file)?;
        serde_json::from_str(&content).unwrap_or_default()
    } else {
        vec![]
    };
    
    // Remove existing entry for this server
    installed.retain(|s| s.name != metadata.name);
    
    // Add new entry
    installed.push(InstalledServer {
        name: metadata.name.clone(),
        version: metadata.version.clone(),
        installed_at: Utc::now().to_rfc3339(),
        install_path: install_path.to_string_lossy().to_string(),
        configured_clients: vec![],
    });
    
    // Save
    if let Some(parent) = installed_file.parent() {
        fs::create_dir_all(parent)?;
    }
    let content = serde_json::to_string_pretty(&installed)?;
    fs::write(&installed_file, content)?;
    
    Ok(())
}

fn configure_clients(
    metadata: &crate::registry::ServerMetadata,
    install_path: &std::path::Path,
    verbose: bool,
) -> Result<()> {
    let detected = clients::detect::detect_all();
    
    if detected.is_empty() {
        if verbose {
            println!("  {} No AI clients detected", "ℹ".blue());
        }
        return Ok(());
    }
    
    println!();
    println!("  {} Configuring AI clients...", "→".cyan());
    
    // Build MCP server config
    let mcp_config = build_mcp_config(metadata, install_path)?;
    
    for client_info in &detected {
        if let Some(client) = clients::detect::get_client(&client_info.name) {
            // Check if this server supports this client
            let supported = metadata.clients.is_empty() 
                || metadata.clients.iter().any(|c| c == client.name());
            
            if !supported {
                if verbose {
                    println!("    {} {} (not supported)", "○".dimmed(), client.display_name());
                }
                continue;
            }
            
            match client.add_server(&metadata.name, &mcp_config) {
                Ok(()) => {
                    println!("    {} {}", "✓".green(), client.display_name());
                }
                Err(e) => {
                    println!("    {} {} - {}", "✗".red(), client.display_name(), e);
                }
            }
        }
    }
    
    Ok(())
}

fn build_mcp_config(
    metadata: &crate::registry::ServerMetadata,
    install_path: &std::path::Path,
) -> Result<McpServerConfig> {
    let (command, args) = match &metadata.runtime {
        Runtime::Node => {
            let entry = install_path.join(&metadata.entry);
            ("node".to_string(), vec![entry.to_string_lossy().to_string()])
        }
        Runtime::Python => {
            let python_bin = install_path.join(".venv/bin/python");
            let entry = install_path.join(&metadata.entry);
            (
                python_bin.to_string_lossy().to_string(),
                vec![entry.to_string_lossy().to_string()],
            )
        }
        Runtime::Rust | Runtime::Go => {
            let entry = install_path.join(&metadata.entry);
            (entry.to_string_lossy().to_string(), vec![])
        }
        Runtime::Other(_) => {
            let entry = install_path.join(&metadata.entry);
            (entry.to_string_lossy().to_string(), vec![])
        }
    };
    
    Ok(McpServerConfig {
        command,
        args,
        env: std::collections::HashMap::new(),
    })
}
