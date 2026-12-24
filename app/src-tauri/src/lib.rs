mod notes;
mod sync;

pub fn run() -> tauri::Result<()> {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            notes::read_project_notes,
            sync::sync_all
        ])
        .run(tauri::generate_context!())
}
