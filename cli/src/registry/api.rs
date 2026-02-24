use anyhow::{Context, Result};
use reqwest::Client;
use crate::config::Config;
use super::types::*;

pub struct RegistryClient {
    client: Client,
    base_url: String,
}

impl RegistryClient {
    pub fn new() -> Result<Self> {
        let config = Config::load()?;
        let client = Client::builder()
            .user_agent(format!("mcphub-cli/{}", env!("CARGO_PKG_VERSION")))
            .build()
            .context("Failed to create HTTP client")?;
        
        Ok(Self {
            client,
            base_url: config.registry_url,
        })
    }
    
    /// Search for MCP servers
    pub async fn search(&self, query: &str, limit: usize) -> Result<SearchResult> {
        let url = format!("{}/servers/search", self.base_url);
        
        let response = self.client
            .get(&url)
            .query(&[
                ("q", query),
                ("limit", &limit.to_string()),
            ])
            .send()
            .await
            .context("Failed to connect to registry")?;
        
        if !response.status().is_success() {
            let status = response.status();
            let text = response.text().await.unwrap_or_default();
            anyhow::bail!("Registry returned error {}: {}", status, text);
        }
        
        response.json()
            .await
            .context("Failed to parse search results")
    }
    
    /// Get server metadata by name
    pub async fn get_server(&self, name: &str) -> Result<ServerMetadata> {
        // URL encode the name (handles @scope/name format)
        let encoded_name = urlencoding::encode(name);
        let url = format!("{}/servers/{}", self.base_url, encoded_name);
        
        let response = self.client
            .get(&url)
            .send()
            .await
            .context("Failed to connect to registry")?;
        
        if response.status() == reqwest::StatusCode::NOT_FOUND {
            anyhow::bail!("Server '{}' not found", name);
        }
        
        if !response.status().is_success() {
            let status = response.status();
            let text = response.text().await.unwrap_or_default();
            anyhow::bail!("Registry returned error {}: {}", status, text);
        }
        
        response.json()
            .await
            .context("Failed to parse server metadata")
    }
    
    /// Get all versions of a server
    pub async fn get_versions(&self, name: &str) -> Result<Vec<ServerVersion>> {
        let encoded_name = urlencoding::encode(name);
        let url = format!("{}/servers/{}/versions", self.base_url, encoded_name);
        
        let response = self.client
            .get(&url)
            .send()
            .await
            .context("Failed to connect to registry")?;
        
        if !response.status().is_success() {
            let status = response.status();
            let text = response.text().await.unwrap_or_default();
            anyhow::bail!("Registry returned error {}: {}", status, text);
        }
        
        response.json()
            .await
            .context("Failed to parse versions")
    }
    
    /// Download server package
    pub async fn download_package(&self, name: &str, version: &str) -> Result<Vec<u8>> {
        let encoded_name = urlencoding::encode(name);
        let url = format!("{}/servers/{}/download/{}", self.base_url, encoded_name, version);
        
        let response = self.client
            .get(&url)
            .send()
            .await
            .context("Failed to connect to registry")?;
        
        if !response.status().is_success() {
            let status = response.status();
            let text = response.text().await.unwrap_or_default();
            anyhow::bail!("Failed to download package: {} {}", status, text);
        }
        
        response.bytes()
            .await
            .map(|b| b.to_vec())
            .context("Failed to download package bytes")
    }
    
    /// Publish a server
    pub async fn publish(&self, manifest: &McpHubManifest, package: &[u8]) -> Result<()> {
        let url = format!("{}/servers/publish", self.base_url);
        
        // Create multipart form
        let form = reqwest::multipart::Form::new()
            .text("manifest", serde_json::to_string(manifest)?)
            .part("package", reqwest::multipart::Part::bytes(package.to_vec())
                .file_name("package.tar.gz")
                .mime_str("application/gzip")?);
        
        let response: reqwest::Response = self.client
            .post(&url)
            .multipart(form)
            .send()
            .await
            .context("Failed to connect to registry")?;
        
        if !response.status().is_success() {
            let status = response.status();
            let text: String = response.text().await.unwrap_or_default();
            anyhow::bail!("Failed to publish: {} {}", status, text);
        }
        
        Ok(())
    }
    
    /// Record a download
    pub async fn record_download(&self, name: &str, version: &str) -> Result<()> {
        let encoded_name = urlencoding::encode(name);
        let url = format!("{}/servers/{}/download-stats", self.base_url, encoded_name);
        
        // Fire and forget - don't fail if this errors
        let _ = self.client
            .post(&url)
            .json(&serde_json::json!({
                "version": version,
                "os": std::env::consts::OS,
                "arch": std::env::consts::ARCH,
                "cli_version": env!("CARGO_PKG_VERSION"),
            }))
            .send()
            .await;
        
        Ok(())
    }
}

// URL encoding helper
mod urlencoding {
    pub fn encode(s: &str) -> String {
        s.chars()
            .map(|c| {
                match c {
                    '/' => "%2F".to_string(),
                    '@' => "%40".to_string(),
                    ' ' => "%20".to_string(),
                    _ if c.is_alphanumeric() || c == '-' || c == '_' || c == '.' => c.to_string(),
                    _ => format!("%{:02X}", c as u8),
                }
            })
            .collect()
    }
}
