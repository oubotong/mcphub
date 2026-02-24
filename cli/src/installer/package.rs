use anyhow::{Context, Result};
use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::Path;

/// Extract a tarball to a directory
pub fn extract_tarball(data: &[u8], dest: &Path) -> Result<()> {
    use std::io::Cursor;
    
    // Try to decompress as gzip first
    let decompressed = decompress_gzip(data)?;
    
    // Parse as tar
    let cursor = Cursor::new(decompressed);
    let mut archive = tar::Archive::new(cursor);
    
    archive.unpack(dest)
        .context("Failed to extract tar archive")?;
    
    Ok(())
}

/// Decompress gzip data
fn decompress_gzip(data: &[u8]) -> Result<Vec<u8>> {
    use std::io::Cursor;
    
    let cursor = Cursor::new(data);
    let mut decoder = flate2::read::GzDecoder::new(cursor);
    let mut decompressed = Vec::new();
    decoder.read_to_end(&mut decompressed)
        .context("Failed to decompress gzip data")?;
    
    Ok(decompressed)
}

/// Create a tarball from a directory
pub fn create_tarball(source: &Path) -> Result<Vec<u8>> {
    use std::io::Cursor;
    
    let mut tar_data = Vec::new();
    {
        let cursor = Cursor::new(&mut tar_data);
        let mut builder = tar::Builder::new(cursor);
        
        // Add all files recursively
        add_dir_to_tar(&mut builder, source, Path::new(""))?;
        
        builder.finish()
            .context("Failed to finalize tar archive")?;
    }
    
    // Compress with gzip
    let compressed = compress_gzip(&tar_data)?;
    
    Ok(compressed)
}

/// Add a directory to tar archive recursively
fn add_dir_to_tar<W: Write>(
    builder: &mut tar::Builder<W>,
    base: &Path,
    prefix: &Path,
) -> Result<()> {
    for entry in fs::read_dir(base).context("Failed to read directory")? {
        let entry = entry?;
        let path = entry.path();
        let name = prefix.join(entry.file_name());
        
        // Skip hidden files and common ignore patterns
        let file_name = entry.file_name();
        let file_name_str = file_name.to_string_lossy();
        if file_name_str.starts_with('.') 
            || file_name_str == "node_modules"
            || file_name_str == "__pycache__"
            || file_name_str == ".venv"
            || file_name_str == "target"
        {
            continue;
        }
        
        if path.is_dir() {
            add_dir_to_tar(builder, &path, &name)?;
        } else {
            let mut file = File::open(&path)
                .with_context(|| format!("Failed to open file: {}", path.display()))?;
            builder.append_file(&name, &mut file)
                .with_context(|| format!("Failed to add file to tar: {}", name.display()))?;
        }
    }
    
    Ok(())
}

/// Compress data with gzip
fn compress_gzip(data: &[u8]) -> Result<Vec<u8>> {
    use std::io::Cursor;
    use flate2::write::GzEncoder;
    use flate2::Compression;
    
    let mut encoder = GzEncoder::new(Vec::new(), Compression::default());
    encoder.write_all(data)
        .context("Failed to compress data")?;
    encoder.finish()
        .context("Failed to finish gzip compression")
}

/// Verify checksum of a package
pub fn verify_checksum(data: &[u8], expected: &str) -> bool {
    use sha2::{Sha256, Digest};
    
    let mut hasher = Sha256::new();
    hasher.update(data);
    let result = hasher.finalize();
    let computed = hex::encode(result);
    
    computed == expected
}

/// Compute SHA256 checksum
pub fn compute_checksum(data: &[u8]) -> String {
    use sha2::{Sha256, Digest};
    
    let mut hasher = Sha256::new();
    hasher.update(data);
    let result = hasher.finalize();
    hex::encode(result)
}
