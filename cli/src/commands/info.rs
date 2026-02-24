use anyhow::Result;
use colored::Colorize;

use crate::registry::RegistryClient;

pub async fn run(name: &str, _verbose: bool) -> Result<()> {
    let client = RegistryClient::new()?;
    let metadata = client.get_server(name).await?;
    
    // Header
    println!();
    print!("  {} {}", "📦".to_string(), metadata.display_name.bold());
    match metadata.trust_level {
        crate::registry::TrustLevel::Official => print!(" {}", "✓ Official".green()),
        crate::registry::TrustLevel::Verified => print!(" {}", "✓ Verified".blue()),
        crate::registry::TrustLevel::Community => print!(" {}", "Community".dimmed()),
    }
    println!();
    println!("  {}", metadata.name.dimmed());
    println!();
    
    // Description
    println!("  {}", metadata.description);
    println!();
    
    // Metadata
    println!("  {}:", "Info".cyan().bold());
    println!("    {:<15} {}", "Version:", metadata.version);
    println!("    {:<15} {}", "Runtime:", metadata.runtime);
    println!("    {:<15} {}", "License:", metadata.license);
    println!("    {:<15} {}", "Author:", metadata.author.display_name.as_ref().unwrap_or(&metadata.author.username));
    
    if let Some(cat) = &metadata.category {
        let icon = cat.icon.as_deref().unwrap_or("");
        println!("    {:<15} {} {}", "Category:", icon, cat.name);
    }
    
    if let Some(repo) = &metadata.repository {
        println!("    {:<15} {}", "Repository:", repo);
    }
    
    if let Some(home) = &metadata.homepage {
        println!("    {:<15} {}", "Homepage:", home);
    }
    
    println!();
    
    // Stats
    println!("  {}:", "Stats".cyan().bold());
    println!("    {:<15} {}", "Downloads:", format_number(metadata.download_count));
    println!("    {:<15} {}", "Weekly:", format_number(metadata.weekly_downloads));
    println!("    {:<15} {} ({} reviews)", "Rating:", format_rating(metadata.rating), metadata.review_count);
    println!();
    
    // Capabilities
    if !metadata.tools.is_empty() {
        println!("  {}:", "Tools".cyan().bold());
        for tool in &metadata.tools {
            println!("    {} {}", "•".dimmed(), tool);
        }
        println!();
    }
    
    if !metadata.resources.is_empty() {
        println!("  {}:", "Resources".cyan().bold());
        for resource in &metadata.resources {
            println!("    {} {}", "•".dimmed(), resource);
        }
        println!();
    }
    
    if !metadata.prompts.is_empty() {
        println!("  {}:", "Prompts".cyan().bold());
        for prompt in &metadata.prompts {
            println!("    {} {}", "•".dimmed(), prompt);
        }
        println!();
    }
    
    // Permissions
    if !metadata.permissions.is_empty() {
        println!("  {}:", "Permissions".yellow().bold());
        for perm in &metadata.permissions {
            println!("    {} {}", "⚠".yellow(), perm);
        }
        println!();
    }
    
    // Environment variables
    if !metadata.env_vars.is_empty() {
        println!("  {}:", "Environment Variables".cyan().bold());
        for env in &metadata.env_vars {
            let required = if env.required { " (required)".red().to_string() } else { "".to_string() };
            print!("    {} {}{}", "•".dimmed(), env.name, required);
            if let Some(desc) = &env.description {
                print!(" - {}", desc.dimmed());
            }
            println!();
        }
        println!();
    }
    
    // Supported clients
    if !metadata.clients.is_empty() {
        println!("  {}:", "Supported Clients".cyan().bold());
        for client in &metadata.clients {
            println!("    {} {}", "•".dimmed(), client);
        }
        println!();
    }
    
    // Install command
    println!("  {}:", "Install".green().bold());
    println!("    {} mcphub install {}", "$".dimmed(), metadata.name);
    println!();
    
    Ok(())
}

fn format_number(n: u64) -> String {
    if n >= 1_000_000 {
        format!("{:.1}M", n as f64 / 1_000_000.0)
    } else if n >= 1_000 {
        format!("{:.1}K", n as f64 / 1_000.0)
    } else {
        n.to_string()
    }
}

fn format_rating(rating: f32) -> String {
    let stars = "★".repeat(rating.round() as usize);
    let empty = "☆".repeat(5 - rating.round() as usize);
    format!("{}{} {:.1}", stars.yellow(), empty.dimmed(), rating)
}
