pub mod runtime;
pub mod package;

use anyhow::{Context, Result};
use std::fs;
use std::path::PathBuf;
use crate::config::Config;
use crate::registry::ServerMetadata;

/// Install a server package
pub async fn install_server(
    metadata: &ServerMetadata,
    package_data: &[u8],
) -> Result<PathBuf> {
    let config = Config::load()?;
    
    // Create install directory
    let install_dir = config.servers_dir.join(&metadata.name);
    fs::create_dir_all(&install_dir)
        .context("Failed to create server directory")?;
    
    // Extract package
    package::extract_tarball(package_data, &install_dir)?;
    
    // Install dependencies based on runtime
    runtime::install_dependencies(&metadata.runtime, &install_dir).await?;
    
    Ok(install_dir)
}

/// Uninstall a server
pub fn uninstall_server(server_name: &str) -> Result<()> {
    let config = Config::load()?;
    let install_dir = config.servers_dir.join(server_name);
    
    if install_dir.exists() {
        fs::remove_dir_all(&install_dir)
            .context("Failed to remove server directory")?;
    }
    
    Ok(())
}

/// Get the install path for a server
pub fn get_install_path(server_name: &str) -> Result<PathBuf> {
    let config = Config::load()?;
    Ok(config.servers_dir.join(server_name))
}

/// Check if a server is installed
pub fn is_installed(server_name: &str) -> Result<bool> {
    let path = get_install_path(server_name)?;
    Ok(path.exists())
}
