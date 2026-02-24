use anyhow::Result;
use colored::Colorize;
use dialoguer::Confirm;
use std::fs;

use crate::config::Config;
use crate::registry::InstalledServer;
use crate::installer;
use crate::clients;

pub async fn run(name: &str, yes: bool, verbose: bool) -> Result<()> {
    // Check if installed
    if !installer::is_installed(name)? {
        println!("{} {} is not installed", "!".yellow(), name);
        return Ok(());
    }
    
    // Confirm removal
    if !yes {
        let confirm = Confirm::new()
            .with_prompt(format!("Remove {}?", name))
            .default(false)
            .interact()?;
        
        if !confirm {
            println!("{} Removal cancelled", "✗".red());
            return Ok(());
        }
    }
    
    println!("{} Removing {}...", "→".cyan(), name.cyan().bold());
    
    // Remove from AI clients
    if verbose {
        println!("  Removing from AI client configurations...");
    }
    
    for client in clients::detect::all_clients() {
        if client.is_installed() {
            match client.remove_server(name) {
                Ok(()) => {
                    if verbose {
                        println!("    {} {}", "✓".green(), client.display_name());
                    }
                }
                Err(e) => {
                    if verbose {
                        println!("    {} {} - {}", "✗".red(), client.display_name(), e);
                    }
                }
            }
        }
    }
    
    // Remove installation directory
    installer::uninstall_server(name)?;
    
    // Update installed.json
    remove_from_installed(name)?;
    
    println!("{} {} removed successfully", "✓".green().bold(), name.cyan());
    
    Ok(())
}

fn remove_from_installed(name: &str) -> Result<()> {
    let installed_file = Config::installed_servers_file()?;
    
    if !installed_file.exists() {
        return Ok(());
    }
    
    let content = fs::read_to_string(&installed_file)?;
    let mut installed: Vec<InstalledServer> = serde_json::from_str(&content)?;
    
    installed.retain(|s| s.name != name);
    
    let content = serde_json::to_string_pretty(&installed)?;
    fs::write(&installed_file, content)?;
    
    Ok(())
}
