use anyhow::Result;
use colored::Colorize;
use std::process::Command;

use crate::config::Config;
use crate::clients;
use crate::installer::runtime;
use crate::registry::Runtime;

pub async fn run(verbose: bool) -> Result<()> {
    println!("{}", "MCP Hub Doctor".cyan().bold());
    println!("{}", "═".repeat(50).dimmed());
    println!();
    
    let mut issues = vec![];
    
    // Check mcphub config
    println!("{}:", "Configuration".white().bold());
    match Config::load() {
        Ok(config) => {
            println!("  {} Config loaded", "✓".green());
            if verbose {
                println!("    Registry: {}", config.registry_url.dimmed());
                println!("    Servers:  {}", config.servers_dir.display().to_string().dimmed());
            }
        }
        Err(e) => {
            println!("  {} Config error: {}", "✗".red(), e);
            issues.push("Configuration error".to_string());
        }
    }
    println!();
    
    // Check runtimes
    println!("{}:", "Runtimes".white().bold());
    
    // Node.js
    if runtime::check_runtime(&Runtime::Node)? {
        let version = runtime::get_runtime_version(&Runtime::Node)
            .unwrap_or_else(|| "unknown".to_string());
        println!("  {} Node.js {}", "✓".green(), version.dimmed());
    } else {
        println!("  {} Node.js not found", "✗".red());
        issues.push("Node.js not installed".to_string());
    }
    
    // Python
    if runtime::check_runtime(&Runtime::Python)? {
        let version = runtime::get_runtime_version(&Runtime::Python)
            .unwrap_or_else(|| "unknown".to_string());
        println!("  {} Python {}", "✓".green(), version.dimmed());
    } else {
        println!("  {} Python not found", "○".yellow());
        // Not a critical issue
    }
    
    // npm/pnpm
    let npm_ok = Command::new("npm")
        .arg("--version")
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false);
    
    let pnpm_ok = Command::new("pnpm")
        .arg("--version")
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false);
    
    if npm_ok {
        let version = Command::new("npm")
            .arg("--version")
            .output()
            .ok()
            .and_then(|o| String::from_utf8(o.stdout).ok())
            .map(|s| s.trim().to_string())
            .unwrap_or_else(|| "unknown".to_string());
        println!("  {} npm {}", "✓".green(), version.dimmed());
    } else if pnpm_ok {
        let version = Command::new("pnpm")
            .arg("--version")
            .output()
            .ok()
            .and_then(|o| String::from_utf8(o.stdout).ok())
            .map(|s| s.trim().to_string())
            .unwrap_or_else(|| "unknown".to_string());
        println!("  {} pnpm {}", "✓".green(), version.dimmed());
    } else {
        println!("  {} npm/pnpm not found", "✗".red());
        issues.push("npm or pnpm not installed".to_string());
    }
    
    println!();
    
    // Check AI clients
    println!("{}:", "AI Clients".white().bold());
    let detected = clients::detect::detect_all();
    
    if detected.is_empty() {
        println!("  {} No AI clients detected", "○".yellow());
    } else {
        for client in &detected {
            let config_status = if client.configured {
                "configured".green().to_string()
            } else {
                "not configured".dimmed().to_string()
            };
            println!("  {} {} ({})", "✓".green(), client.display_name, config_status);
            if verbose {
                println!("    Config: {}", client.config_path.display().to_string().dimmed());
            }
        }
    }
    println!();
    
    // Check network connectivity
    println!("{}:", "Network".white().bold());
    match check_registry_connectivity().await {
        Ok(()) => {
            println!("  {} Registry reachable", "✓".green());
        }
        Err(e) => {
            println!("  {} Registry unreachable: {}", "✗".red(), e);
            issues.push("Cannot connect to registry".to_string());
        }
    }
    println!();
    
    // Summary
    println!("{}", "═".repeat(50).dimmed());
    if issues.is_empty() {
        println!("{} All systems operational!", "✓".green().bold());
    } else {
        println!("{} {} issue(s) found:", "!".yellow().bold(), issues.len());
        for issue in &issues {
            println!("  {} {}", "•".red(), issue);
        }
        println!();
        println!("Some MCP servers may not work correctly.");
    }
    
    Ok(())
}

async fn check_registry_connectivity() -> Result<()> {
    let config = Config::load()?;
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(10))
        .build()?;
    
    let response = client
        .get(&format!("{}/health", config.registry_url))
        .send()
        .await?;
    
    if response.status().is_success() {
        Ok(())
    } else {
        anyhow::bail!("Status {}", response.status())
    }
}
