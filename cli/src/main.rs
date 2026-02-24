mod commands;
mod registry;
mod installer;
mod clients;
mod config;

use anyhow::Result;
use clap::{Parser, Subcommand};
use colored::Colorize;

#[derive(Parser)]
#[command(name = "mcphub")]
#[command(author = "MCP Hub Team")]
#[command(version)]
#[command(about = "MCP Hub CLI - Discover, install, and manage MCP Servers", long_about = None)]
#[command(propagate_version = true)]
struct Cli {
    #[command(subcommand)]
    command: Commands,

    /// Enable verbose output
    #[arg(short, long, global = true)]
    verbose: bool,
}

#[derive(Subcommand)]
enum Commands {
    /// Search for MCP Servers
    Search {
        /// Search query
        query: String,

        /// Maximum number of results
        #[arg(short, long, default_value = "10")]
        limit: usize,
    },

    /// Install an MCP Server
    Install {
        /// Server name (e.g., @official/google-drive)
        name: String,

        /// Specific version to install
        #[arg(short, long)]
        version: Option<String>,

        /// Skip confirmation prompt
        #[arg(short = 'y', long)]
        yes: bool,
    },

    /// Remove an installed MCP Server
    Remove {
        /// Server name
        name: String,

        /// Skip confirmation prompt
        #[arg(short = 'y', long)]
        yes: bool,
    },

    /// List installed MCP Servers
    List {
        /// Show detailed information
        #[arg(short, long)]
        detailed: bool,
    },

    /// Update installed MCP Server(s)
    Update {
        /// Server name (optional, updates all if not specified)
        name: Option<String>,
    },

    /// Show information about an MCP Server
    Info {
        /// Server name
        name: String,
    },

    /// Check environment and configuration
    Doctor,

    /// Manage configuration
    Config {
        #[command(subcommand)]
        action: ConfigAction,
    },

    /// Publish your MCP Server
    Publish {
        /// Path to the server directory (defaults to current directory)
        #[arg(default_value = ".")]
        path: String,

        /// Skip confirmation prompt
        #[arg(short = 'y', long)]
        yes: bool,
    },
}

#[derive(Subcommand)]
enum ConfigAction {
    /// Show current configuration
    Show,
    /// Set a configuration value
    Set {
        key: String,
        value: String,
    },
    /// Get a configuration value
    Get {
        key: String,
    },
    /// Reset configuration to defaults
    Reset,
}

fn print_banner() {
    println!("{}", r#"
  __  __  ____ ____    _   _       _     
 |  \/  |/ ___|  _ \  | | | |_   _| |__  
 | |\/| | |   | |_) | | |_| | | | | '_ \ 
 | |  | | |___|  __/  |  _  | |_| | |_) |
 |_|  |_|\____|_|     |_| |_|\__,_|_.__/ 
"#.cyan());
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();

    if cli.verbose {
        print_banner();
    }

    match cli.command {
        Commands::Search { query, limit } => {
            commands::search::run(&query, limit, cli.verbose).await?;
        }
        Commands::Install { name, version, yes } => {
            commands::install::run(&name, version.as_deref(), yes, cli.verbose).await?;
        }
        Commands::Remove { name, yes } => {
            commands::remove::run(&name, yes, cli.verbose).await?;
        }
        Commands::List { detailed } => {
            commands::list::run(detailed, cli.verbose).await?;
        }
        Commands::Update { name } => {
            commands::update::run(name.as_deref(), cli.verbose).await?;
        }
        Commands::Info { name } => {
            commands::info::run(&name, cli.verbose).await?;
        }
        Commands::Doctor => {
            commands::doctor::run(cli.verbose).await?;
        }
        Commands::Config { action } => {
            match action {
                ConfigAction::Show => config::show()?,
                ConfigAction::Set { key, value } => config::set(&key, &value)?,
                ConfigAction::Get { key } => config::get(&key)?,
                ConfigAction::Reset => config::reset()?,
            }
        }
        Commands::Publish { path, yes } => {
            commands::publish::run(&path, yes, cli.verbose).await?;
        }
    }

    Ok(())
}
