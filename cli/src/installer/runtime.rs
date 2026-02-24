use anyhow::{Context, Result};
use colored::Colorize;
use std::path::Path;
use std::process::Command;
use crate::registry::Runtime;

/// Install dependencies for a server based on its runtime
pub async fn install_dependencies(runtime: &Runtime, install_dir: &Path) -> Result<()> {
    match runtime {
        Runtime::Node => install_node_deps(install_dir).await,
        Runtime::Python => install_python_deps(install_dir).await,
        Runtime::Rust => Ok(()), // Rust binaries are self-contained
        Runtime::Go => Ok(()), // Go binaries are self-contained
        Runtime::Other(_) => Ok(()),
    }
}

/// Install Node.js dependencies
async fn install_node_deps(install_dir: &Path) -> Result<()> {
    let package_json = install_dir.join("package.json");
    
    if !package_json.exists() {
        return Ok(()); // No dependencies to install
    }
    
    println!("  {} Installing Node.js dependencies...", "→".cyan());
    
    // Try npm first, then fall back to pnpm or yarn
    let npm_result = Command::new("npm")
        .args(["install", "--production"])
        .current_dir(install_dir)
        .output();
    
    match npm_result {
        Ok(output) if output.status.success() => {
            println!("  {} Node.js dependencies installed", "✓".green());
            Ok(())
        }
        _ => {
            // Try pnpm
            let pnpm_result = Command::new("pnpm")
                .args(["install", "--prod"])
                .current_dir(install_dir)
                .output();
            
            match pnpm_result {
                Ok(output) if output.status.success() => {
                    println!("  {} Node.js dependencies installed (pnpm)", "✓".green());
                    Ok(())
                }
                _ => {
                    anyhow::bail!(
                        "Failed to install Node.js dependencies. Make sure npm or pnpm is installed."
                    );
                }
            }
        }
    }
}

/// Install Python dependencies
async fn install_python_deps(install_dir: &Path) -> Result<()> {
    let requirements = install_dir.join("requirements.txt");
    let pyproject = install_dir.join("pyproject.toml");
    
    if !requirements.exists() && !pyproject.exists() {
        return Ok(()); // No dependencies to install
    }
    
    println!("  {} Installing Python dependencies...", "→".cyan());
    
    // Create a virtual environment
    let venv_dir = install_dir.join(".venv");
    
    let python = find_python()
        .context("Python not found. Please install Python 3.8 or later.")?;
    
    // Create venv
    let venv_result = Command::new(&python)
        .args(["-m", "venv", venv_dir.to_str().unwrap()])
        .output()
        .context("Failed to create virtual environment")?;
    
    if !venv_result.status.success() {
        anyhow::bail!("Failed to create virtual environment");
    }
    
    // Install dependencies
    let pip = if cfg!(windows) {
        venv_dir.join("Scripts").join("pip")
    } else {
        venv_dir.join("bin").join("pip")
    };
    
    if requirements.exists() {
        let install_result = Command::new(&pip)
            .args(["install", "-r", "requirements.txt"])
            .current_dir(install_dir)
            .output()
            .context("Failed to run pip install")?;
        
        if !install_result.status.success() {
            let stderr = String::from_utf8_lossy(&install_result.stderr);
            anyhow::bail!("Failed to install Python dependencies: {}", stderr);
        }
    } else if pyproject.exists() {
        let install_result = Command::new(&pip)
            .args(["install", "."])
            .current_dir(install_dir)
            .output()
            .context("Failed to run pip install")?;
        
        if !install_result.status.success() {
            let stderr = String::from_utf8_lossy(&install_result.stderr);
            anyhow::bail!("Failed to install Python dependencies: {}", stderr);
        }
    }
    
    println!("  {} Python dependencies installed", "✓".green());
    Ok(())
}

/// Find Python executable
fn find_python() -> Option<String> {
    // Try python3 first
    if Command::new("python3")
        .arg("--version")
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
    {
        return Some("python3".to_string());
    }
    
    // Fall back to python
    if Command::new("python")
        .arg("--version")
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
    {
        return Some("python".to_string());
    }
    
    None
}

/// Check if a runtime is available
pub fn check_runtime(runtime: &Runtime) -> Result<bool> {
    match runtime {
        Runtime::Node => {
            Ok(Command::new("node")
                .arg("--version")
                .output()
                .map(|o| o.status.success())
                .unwrap_or(false))
        }
        Runtime::Python => {
            Ok(find_python().is_some())
        }
        Runtime::Rust | Runtime::Go => {
            Ok(true) // Binary runtimes are always available
        }
        Runtime::Other(_) => Ok(true),
    }
}

/// Get runtime version
pub fn get_runtime_version(runtime: &Runtime) -> Option<String> {
    match runtime {
        Runtime::Node => {
            Command::new("node")
                .arg("--version")
                .output()
                .ok()
                .and_then(|o| String::from_utf8(o.stdout).ok())
                .map(|s| s.trim().to_string())
        }
        Runtime::Python => {
            let python = find_python()?;
            Command::new(&python)
                .arg("--version")
                .output()
                .ok()
                .and_then(|o| String::from_utf8(o.stdout).ok())
                .map(|s| s.trim().to_string())
        }
        _ => None,
    }
}
