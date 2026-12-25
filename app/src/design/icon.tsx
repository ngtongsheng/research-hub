// The app's own drawings, which the library has no icon for. The part that shows one sizes it.

import { Drawing, Icon, type IconSlot } from "@ngtongsheng/design-system";

export const code = <Drawing path="M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12" />;
export const robot = <Drawing path="M12 3v4M6 7h12v11H6zM9 12h.01M15 12h.01M3 11v4M21 11v4" />;
export const puzzle = <Drawing path="M5 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H5z" />;
export const terminal = <Drawing path="M4 5h16v14H4zM7 9l3 3-3 3M12 15h5" />;
export const wrench = <Drawing path="M15 4a5 5 0 0 0-4 7l-7 7 2 2 7-7a5 5 0 0 0 7-6l-3 3-3-3 3-3z" />;
export const processor = <Drawing path="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />;
export const microphone = (
  <Drawing path="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M6 11a6 6 0 0 0 12 0M12 17v4" />
);
export const video = <Drawing path="M4 5h16v14H4zM10 9l5 3-5 3z" />;
export const appWindow = <Drawing path="M4 5h16v14H4zM4 9h16" />;
export const star = (
  <Drawing path="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7-5.9-3.4-5.9 3.4 1.3-6.7L2.5 9.5l6.6-.8z" filled />
);

/** The library's icon by name, or one of the drawings above. */
export const drawn = (icon: IconSlot) => (typeof icon === "string" ? <Icon name={icon} /> : icon);
