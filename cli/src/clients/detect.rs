use super::{DetectedClient, AiClient};
use super::claude::ClaudeDesktop;
use super::cursor::CursorEditor;
use super::openclaw::OpenClaw;

/// Detect all installed AI clients
pub fn detect_all() -> Vec<DetectedClient> {
    let clients: Vec<Box<dyn AiClient>> = vec![
        Box::new(ClaudeDesktop::new()),
        Box::new(CursorEditor::new()),
        Box::new(OpenClaw::new()),
    ];
    
    clients.iter()
        .filter(|c| c.is_installed())
        .map(|c| DetectedClient {
            name: c.name().to_string(),
            display_name: c.display_name().to_string(),
            config_path: c.config_path().unwrap_or_default(),
            installed: c.is_installed(),
            configured: c.config_path().map(|p| p.exists()).unwrap_or(false),
        })
        .collect()
}

/// Get a specific client by name
pub fn get_client(name: &str) -> Option<Box<dyn AiClient>> {
    match name {
        "claude-desktop" => Some(Box::new(ClaudeDesktop::new())),
        "cursor" => Some(Box::new(CursorEditor::new())),
        "openclaw" => Some(Box::new(OpenClaw::new())),
        _ => None,
    }
}

/// Get all available client implementations
pub fn all_clients() -> Vec<Box<dyn AiClient>> {
    vec![
        Box::new(ClaudeDesktop::new()),
        Box::new(CursorEditor::new()),
        Box::new(OpenClaw::new()),
    ]
}
