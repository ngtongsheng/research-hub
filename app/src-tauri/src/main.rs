// Keeps Windows from opening a console window beside the release app.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() -> tauri::Result<()> {
    research_hub_app::run()
}
