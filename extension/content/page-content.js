// What all three site adapters need to read a page: text the way it is laid out, and pictures without icons.
(() => {
  const SMALLEST_PICTURE = 100;

  /**
   * False for avatars, emoji and icons.
   * @param {HTMLImageElement} image
   */
  function isPicture(image) {
    const declared = Number.parseInt(image.getAttribute("width") ?? "", 10);
    return (declared || Math.max(image.naturalWidth, image.width)) >= SMALLEST_PICTURE;
  }

  /**
   * The text of an element with its line breaks, and emoji images as characters. Reads only what is there:
   * innerText would drop those emoji.
   * @param {Element} root
   * @param {string} skip selector of parts that are not text, such as buttons
   */
  function readText(root, skip) {
    let text = "";
    /** @param {string} breaks */
    const endLine = (breaks) => {
      text = text.replace(/ +$/, "");
      if (text && !text.endsWith(breaks)) text = text.replace(/\n*$/, breaks);
    };

    /** @param {Element} element */
    const walk = (element) => {
      const { display, whiteSpaceCollapse } = getComputedStyle(element);
      if (display === "none") return;
      const isBlock = /^(block|flex|grid|list-item|table|table-row)$/.test(display);
      const breaks = element.localName === "p" ? "\n\n" : "\n";
      if (isBlock) endLine(breaks);
      for (const node of element.childNodes) {
        if (node instanceof Text) {
          const part = whiteSpaceCollapse === "collapse" ? node.data.replace(/\s+/g, " ") : node.data;
          text += /(^|\s)$/.test(text) ? part.replace(/^ /, "") : part;
        } else if (node instanceof HTMLBRElement) {
          text += "\n";
        } else if (node instanceof HTMLImageElement) {
          if (!isPicture(node)) text += node.alt;
        } else if (node instanceof Element && !node.matches(skip)) {
          walk(node);
        }
      }
      if (display === "table-cell") text += " ";
      if (isBlock) endLine(breaks);
    };
    walk(root);
    return text.replace(/\n{3,}/g, "\n\n").trim();
  }

  /** @type {{ researchHubPage?: object }} */ (globalThis).researchHubPage = { isPicture, readText };
})();
