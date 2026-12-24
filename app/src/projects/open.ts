// Opens a project outside the app. The opener scope in src-tauri/capabilities/default.json allows only these two forms.

import { openUrl } from "@tauri-apps/plugin-opener";

/** The note reader also accepts plain http; the scope does not, so such a page is asked for over https. */
export const openPage = (url: string) => openUrl(url.replace(/^http:/, "https:"));

export const openNote = (path: string) => openUrl(`obsidian://open?path=${encodeURIComponent(path)}`);
