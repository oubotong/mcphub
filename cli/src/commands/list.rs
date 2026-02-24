use anyhow::Result;
use colored::Colorize;
use std::fs;

use crate::config::Config;
use crate::registry::InstalledServer;

pub async fn run(detailed: bool, _verbose: bool) -> Result<()> {
    let installed_file = Config::installed_servers_file()?;
    
    if !installed_file.exists() {
        println!("{} No MCP servers installed", "ℹ".blue());
        println!();
        println!("  Install your first server:");
        println!("    {} mcphub install @official/filesystem", "$".dimmed());
        return Ok(());
    }
    
    let content = fs::read_to_string(&installed_file)?;
    let installed: Vec<InstalledServer> = serde_json::from_str(&content)?;
    
    if installed.is_empty() {
        println!("{} No MCP servers installed", "ℹ".blue());
        return Ok(());
    }
    
    println!("{} {} server(s) installed:\n", "✓".green(), installed.len());
    
    for server in &installed {
        println!("  {} {}", "•".cyan(), server.name.bold());
        
        if detailed {
            println!("    Version:      {}", server.version);
            println!("    Installed:    {}", server.installed_at);
            println!("    Path:         {}", server.install_path.dimmed());
            if !server.configured_clients.is_empty() {
                println!("    Clients:      {}", server.configured_clients.join(", "));
            }
            println!();
        } else {
            println!("    v{}", server.version.dimmed());
        }
    }
    
    if !detailed {
        println!();
        println!("  Use {} for more details", "--detailed".cyan());
    }
    
    Ok(())
}
