mod notes;

pub fn run() -> tauri::Result<()> {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![notes::read_project_notes])
        .run(tauri::generate_context!())
}
