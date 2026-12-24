//! Reads the project notes from the vault. Read-only; parsing happens in the frontend.

use std::{fs, io, path::Path, path::PathBuf};

use serde::Serialize;
use tauri::{AppHandle, Manager};

#[derive(Serialize)]
pub struct NoteFile {
    path: String,
    /// `None` when the file cannot be read, so the frontend can report it by name.
    text: Option<String>,
}

#[derive(Serialize)]
#[serde(tag = "status", rename_all = "camelCase")]
pub enum ProjectNotes {
    Missing { dir: String },
    Found { dir: String, notes: Vec<NoteFile> },
}

// The frontend passes no path: the folder is fixed here. `async` keeps file reads off the main thread.
#[tauri::command(async)]
pub fn read_project_notes(app: AppHandle) -> Result<ProjectNotes, String> {
    let vault = match std::env::var_os("VAULT_ROOT").filter(|root| !root.is_empty()) {
        Some(root) => PathBuf::from(root),
        None => app
            .path()
            .home_dir()
            .map_err(|error| error.to_string())?
            .join("vault"),
    };
    let dir = vault.join("research").join("projects");
    read_notes(&dir).map_err(|error| format!("cannot read {}: {error}", dir.display()))
}

fn read_notes(dir: &Path) -> io::Result<ProjectNotes> {
    let entries = match fs::read_dir(dir) {
        Ok(entries) => entries,
        Err(error) if error.kind() == io::ErrorKind::NotFound => {
            return Ok(ProjectNotes::Missing {
                dir: dir.to_string_lossy().into_owned(),
            });
        }
        Err(error) => return Err(error),
    };
    let mut paths = Vec::new();
    for entry in entries {
        let path = entry?.path();
        if path
            .extension()
            .is_some_and(|extension| extension.eq_ignore_ascii_case("md"))
            && path.is_file()
        {
            paths.push(path);
        }
    }
    paths.sort();
    let notes = paths
        .into_iter()
        .map(|path| NoteFile {
            text: fs::read_to_string(&path).ok(),
            path: path.to_string_lossy().into_owned(),
        })
        .collect();
    Ok(ProjectNotes::Found {
        dir: dir.to_string_lossy().into_owned(),
        notes,
    })
}
