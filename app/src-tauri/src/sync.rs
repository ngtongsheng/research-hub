//! "Sync all": runs the sync script of `~/friday`. The app writes nothing itself; the script does.

use std::{env, io::ErrorKind, path::Path, path::PathBuf, process::Command};

use tauri::{AppHandle, Manager};

// The frontend passes nothing: what runs is fixed here. A run can take many minutes, so it gets a blocking thread.
#[tauri::command]
pub async fn sync_all(app: AppHandle) -> Result<String, String> {
    let home = app.path().home_dir().map_err(|error| error.to_string())?;
    tauri::async_runtime::spawn_blocking(move || run_script(&home))
        .await
        .map_err(|error| error.to_string())?
}

/// The script's stdout, or why there is none.
fn run_script(home: &Path) -> Result<String, String> {
    let script = env::var_os("FRIDAY_ROOT")
        .filter(|root| !root.is_empty())
        .map_or_else(|| home.join("friday"), PathBuf::from)
        .join("bin")
        .join("research-sync.mjs");
    if !script.is_file() {
        return Err(format!("script not found: {}", script.display()));
    }
    let output = node(home)
        .arg(&script)
        .output()
        .map_err(|error| match error.kind() {
            ErrorKind::NotFound => "Node not found: install Node, then restart the app".to_owned(),
            _ => format!("cannot start Node: {error}"),
        })?;
    if output.status.success() {
        return Ok(String::from_utf8_lossy(&output.stdout).into_owned());
    }
    let stderr = String::from_utf8_lossy(&output.stderr);
    Err(stderr
        .lines()
        .find(|line| !line.trim().is_empty())
        .map_or_else(
            || format!("the script stopped with {}", output.status),
            str::to_owned,
        ))
}

fn node(home: &Path) -> Command {
    let mut command = Command::new("node");
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        command.creation_flags(CREATE_NO_WINDOW);
    }
    // An app started from Finder gets a PATH without Homebrew or mise, where Node and `gh` live.
    if cfg!(target_os = "macos") {
        let inherited = env::var_os("PATH").unwrap_or_default();
        let extra = [
            home.join(".local/share/mise/shims"),
            PathBuf::from("/opt/homebrew/bin"),
            PathBuf::from("/usr/local/bin"),
        ];
        if let Ok(path) = env::join_paths(env::split_paths(&inherited).chain(extra)) {
            command.env("PATH", path);
        }
    }
    command
}
