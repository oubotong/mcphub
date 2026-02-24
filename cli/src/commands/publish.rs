use anyhow::{Context, Result};
use colored::Colorize;
use dialoguer::Confirm;
use indicatif::{ProgressBar, ProgressStyle};
use std::fs;
use std::path::Path;
use std::time::Duration;

use crate::registry::{McpHubManifest, RegistryClient};
use crate::installer::package;

pub async fn run(path: &str, yes: bool, verbose: bool) -> Result<()> {
    let project_path = Path::new(path);
    let manifest_path = project_path.join("mcphub.json");
    
    // Check for mcphub.json
    if !manifest_path.exists() {
        println!("{} No mcphub.json found in {}", "✗".red(), project_path.display());
        println!();
        println!("Create a mcphub.json file with your server's metadata:");
        println!();
        println!("{}", r#"{
  "name": "@yourname/server-name",
  "version": "1.0.0",
  "description": "Description of your MCP server",
  "runtime": "node",
  "entry": "dist/index.js",
  "tools": ["tool1", "tool2"],
  "clients": ["claude-desktop", "cursor", "openclaw"]
}"#.dimmed());
        println!();
        return Ok(());
    }
    
    // Load manifest
    let manifest_content = fs::read_to_string(&manifest_path)
        .context("Failed to read mcphub.json")?;
    let manifest: McpHubManifest = serde_json::from_str(&manifest_content)
        .context("Failed to parse mcphub.json")?;
    
    // Validate manifest
    validate_manifest(&manifest)?;
    
    // Show what will be published
    println!();
    println!("  {} Publishing MCP Server", "📦".to_string());
    println!();
    println!("    {:<15} {}", "Name:", manifest.name.cyan());
    println!("    {:<15} {}", "Version:", manifest.version);
    println!("    {:<15} {}", "Runtime:", manifest.runtime);
    println!("    {:<15} {}", "Entry:", manifest.entry);
    
    if !manifest.tools.is_empty() {
        println!("    {:<15} {}", "Tools:", manifest.tools.join(", "));
    }
    
    if !manifest.permissions.is_empty() {
        println!("    {:<15} {}", "Permissions:", manifest.permissions.join(", ").yellow());
    }
    
    println!();
    
    // Check entry point exists
    let entry_path = project_path.join(&manifest.entry);
    if !entry_path.exists() {
        println!("{} Entry point not found: {}", "✗".red(), manifest.entry);
        println!("  Make sure to build your project first.");
        return Ok(());
    }
    
    // Confirm
    if !yes {
        let confirm = Confirm::new()
            .with_prompt("Publish this server?")
            .default(true)
            .interact()?;
        
        if !confirm {
            println!("{} Publish cancelled", "✗".red());
            return Ok(());
        }
    }
    
    // Create package
    let pb = ProgressBar::new_spinner();
    pb.set_style(ProgressStyle::default_spinner()
        .template("{spinner:.cyan} {msg}")
        .unwrap());
    pb.set_message("Creating package...");
    pb.enable_steady_tick(Duration::from_millis(100));
    
    let package_data = package::create_tarball(project_path)
        .context("Failed to create package")?;
    
    let checksum = package::compute_checksum(&package_data);
    
    pb.finish_with_message(format!(
        "{} Package created ({} bytes, sha256: {}...)",
        "✓".green(),
        package_data.len(),
        &checksum[..16]
    ));
    
    // Upload to registry
    let pb = ProgressBar::new_spinner();
    pb.set_message("Uploading to registry...");
    pb.enable_steady_tick(Duration::from_millis(100));
    
    let client = RegistryClient::new()?;
    
    match client.publish(&manifest, &package_data).await {
        Ok(()) => {
            pb.finish_with_message(format!("{} Published successfully!", "✓".green()));
        }
        Err(e) => {
            pb.finish_with_message(format!("{} Failed to publish", "✗".red()));
            println!();
            println!("  Error: {}", e);
            println!();
            println!("  Note: Publishing requires authentication.");
            println!("  Run {} to log in.", "mcphub config set token <your-token>".cyan());
            return Err(e);
        }
    }
    
    println!();
    println!("{} {} v{} is now live!", "✓".green().bold(), manifest.name.cyan(), manifest.version);
    println!();
    println!("  View:    https://mcphub.dev/server/{}", manifest.name);
    println!("  Install: mcphub install {}", manifest.name);
    println!();
    
    Ok(())
}

fn validate_manifest(manifest: &McpHubManifest) -> Result<()> {
    // Check required fields
    if manifest.name.is_empty() {
        anyhow::bail!("name is required in mcphub.json");
    }
    
    if !manifest.name.starts_with('@') {
        anyhow::bail!("name must be scoped (e.g., @username/server-name)");
    }
    
    if manifest.version.is_empty() {
        anyhow::bail!("version is required in mcphub.json");
    }
    
    // Validate version is semver
    if semver::Version::parse(&manifest.version).is_err() {
        anyhow::bail!("version must be valid semver (e.g., 1.0.0)");
    }
    
    if manifest.description.is_empty() {
        anyhow::bail!("description is required in mcphub.json");
    }
    
    if manifest.runtime.is_empty() {
        anyhow::bail!("runtime is required in mcphub.json");
    }
    
    if manifest.entry.is_empty() {
        anyhow::bail!("entry is required in mcphub.json");
    }
    
    Ok(())
}
