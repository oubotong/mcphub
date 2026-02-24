use anyhow::Result;
use colored::Colorize;
use crate::registry::RegistryClient;

pub async fn run(query: &str, limit: usize, verbose: bool) -> Result<()> {
    if verbose {
        println!("Searching for '{}'...", query.cyan());
    }
    
    let client = RegistryClient::new()?;
    let results = client.search(query, limit).await?;
    
    if results.servers.is_empty() {
        println!("{} No servers found for '{}'", "!".yellow(), query);
        return Ok(());
    }
    
    println!("{} Found {} server(s):\n", "✓".green(), results.servers.len());
    
    for server in &results.servers {
        // Name and badge
        print!("  {}", server.name.cyan().bold());
        match server.trust_level {
            crate::registry::TrustLevel::Official => print!(" {}", "✓ Official".green()),
            crate::registry::TrustLevel::Verified => print!(" {}", "✓ Verified".blue()),
            _ => {}
        }
        println!();
        
        // Description
        println!("    {}", server.description.dimmed());
        
        // Stats
        let stats = format!(
            "v{} | ⬇ {} | ★ {:.1}",
            server.version,
            format_downloads(server.download_count),
            server.rating
        );
        println!("    {}", stats.dimmed());
        println!();
    }
    
    if results.total > results.servers.len() as u64 {
        println!(
            "  {} Showing {} of {} results. Use --limit to see more.",
            "ℹ".blue(),
            results.servers.len(),
            results.total
        );
    }
    
    Ok(())
}

fn format_downloads(count: u64) -> String {
    if count >= 1_000_000 {
        format!("{:.1}M", count as f64 / 1_000_000.0)
    } else if count >= 1_000 {
        format!("{:.1}K", count as f64 / 1_000.0)
    } else {
        count.to_string()
    }
}
