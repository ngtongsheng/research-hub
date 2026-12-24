// Puts one save button on every post the site's adapter reports. It only adds its own element: it never
// scrolls, clicks or expands anything on the page.
(() => {
  /**
   * Set as globalThis.researchHubAdapter by the site's file, loaded before this one.
   * @typedef {object} Adapter
   * @property {"threads" | "facebook" | "reddit"} site
   * @property {(root: Document) => Iterable<Element>} findPosts post elements on the page now
   * @property {(post: Element) => Element | null} buttonParent element the button is appended to
   * @property {(post: Element) => {
   *   url: string | null,
   *   author: string | null,
   *   text: string | null,
   *   links: string[],
   *   images: string[],
   *   comments: { author: string | null, text: string | null, links: string[] }[],
   * }} read only what is already in the page
   */
  const adapter = /** @type {{ researchHubAdapter?: Adapter }} */ (globalThis).researchHubAdapter;
  if (!adapter) return;

  const ICONS = {
    save: "M6 3h12v18l-6-4-6 4z",
    saving: "M5 12h.01M12 12h.01M19 12h.01",
    saved: "M5 13l4 4L19 7",
    failed: "M12 4v10M12 19h.01",
  };
  // Events a site may react to on the post around the button.
  const POINTER_EVENTS = ["click", "dblclick", "auxclick", "pointerdown", "pointerup", "mousedown", "mouseup"];
  const TOUCH_EVENTS = ["touchstart", "touchend"];

  // A constructed sheet, because a page's content security policy may refuse a style element.
  const style = new CSSStyleSheet();
  style.replaceSync(`
    /* Above the link some sites lay over a whole post. */
    :host { display: inline-block; vertical-align: middle; position: relative; z-index: 1; }
    button {
      display: grid; place-items: center; width: 32px; height: 32px; padding: 0; cursor: pointer;
      color: #16211e; background: #ffffff; border: 2px solid #16211e; border-radius: 999px;
    }
    button:focus-visible { outline: 2px solid #16211e; outline-offset: 2px; }
    button[data-state="saving"] { cursor: progress; }
    svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2.5;
      stroke-linecap: round; stroke-linejoin: round; }
  `);

  /** @param {Element} post */
  function createButton(post) {
    const host = document.createElement("research-hub-save");
    const shadow = host.attachShadow({ mode: "closed" });
    shadow.adoptedStyleSheets = [style];

    const button = document.createElement("button");
    button.type = "button";
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    icon.append(path);
    button.append(icon);
    shadow.append(button);

    /**
     * @param {keyof typeof ICONS} state
     * @param {string} label
     */
    function show(state, label) {
      button.dataset.state = state;
      button.title = label;
      button.setAttribute("aria-label", label);
      path.setAttribute("d", ICONS[state]);
    }
    show("save", "Save to research inbox");

    button.addEventListener("click", async (event) => {
      event.preventDefault();
      // Page scripts cannot make a trusted click, so they cannot save.
      if (!event.isTrusted || button.dataset.state === "saving") return;
      show("saving", "Saving");
      try {
        const reply = await chrome.runtime.sendMessage({ type: "save", post: adapter.read(post) });
        if (reply.state !== "saved") throw new Error(reply.reason);
        const missing = reply.missing === 1 ? "1 image missing" : `${reply.missing} images missing`;
        show("saved", reply.missing ? `Saved, ${missing}` : "Saved to research inbox");
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        show("failed", `Not saved: ${reason}. Click to retry.`);
      }
    });

    for (const type of [...POINTER_EVENTS, ...TOUCH_EVENTS]) {
      shadow.addEventListener(type, (event) => event.stopPropagation());
    }
    for (const type of ["keydown", "keyup"]) {
      shadow.addEventListener(type, (event) => {
        const { key } = /** @type {KeyboardEvent} */ (event);
        if (key === "Enter" || key === " ") event.stopPropagation();
      });
    }
    return host;
  }

  /** @type {WeakMap<Element, HTMLElement>} */
  const buttons = new WeakMap();

  function placeButtons() {
    for (const post of adapter.findPosts(document)) {
      const parent = adapter.buttonParent(post);
      if (!parent) continue;
      const button = buttons.get(post) ?? createButton(post);
      buttons.set(post, button);
      if (button.parentNode !== parent) parent.append(button);
    }
  }

  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      placeButtons();
    }, 200);
  }).observe(document.documentElement, { childList: true, subtree: true });
  placeButtons();
})();
