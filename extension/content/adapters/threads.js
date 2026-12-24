// Threads. Posts, replies and quoted posts are all "pressable containers"; the time links to the permalink.
(() => {
  const { isPicture, readText } = globalThis.researchHubPage;
  const CONTAINER = "[data-pressable-container]";
  const MENU = '[role="button"][aria-haspopup="menu"]';
  const REPOST = '[role="button"][aria-haspopup="dialog"]';

  /** @param {string} href */
  const postId = (href) => /\/post\/([^/?#]+)/.exec(href)?.[1];

  /** @param {Element} post @returns {HTMLAnchorElement | null} */
  const timeLink = (post) => post.querySelector('a[href*="/post/"] time')?.closest("a") ?? null;

  /** A post or a reply: account suggestions have no time, the short quotes beside a post have no menu. */
  const isEntry = (container) =>
    !container.parentElement?.closest(CONTAINER) &&
    timeLink(container) !== null &&
    container.querySelector(MENU) !== null;

  /** The replies under a post, when it is the one this page was opened for. @param {Element} post */
  function repliesTo(post) {
    // The feed stays in the page, hidden, behind an opened post.
    if (post.closest("[hidden]") || postId(timeLink(post)?.href ?? "") !== postId(location.pathname)) return [];
    const column = post.closest('[role="region"]') ?? document.body;
    return [...column.querySelectorAll(CONTAINER)].filter(
      (other) => isEntry(other) && post.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
  }

  /** The row with name, topic, time and menu. @param {Element} entry */
  function headerOf(entry) {
    let header = entry.querySelector(MENU);
    while (header && !header.contains(timeLink(entry))) header = header.parentElement;
    return header;
  }

  /** @param {Element} entry post or reply */
  function readEntry(entry) {
    const { origin, pathname } = new URL(timeLink(entry)?.href ?? location.href);
    const [, author = null] = /^\/@([^/]+)/.exec(pathname) ?? [];

    const header = headerOf(entry);
    // Below its counters an opened post also holds the box to reply in.
    const counters = [...entry.querySelectorAll(REPOST)].at(-1);
    const isBelow = (element) => counters?.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING;

    const texts = [...entry.querySelectorAll("[dir]")].filter((element) => {
      const around = element.parentElement?.closest('[dir], a, [role="button"]');
      const isInside = around && around !== entry && entry.contains(around) && !around.matches(CONTAINER);
      return (
        !isInside &&
        !header?.contains(element) &&
        !isBelow(element) &&
        !element.querySelector("time") &&
        !element.matches('a, [role="button"]')
      );
    });

    const links = [...entry.querySelectorAll("a[href]")].flatMap((link) => {
      const url = new URL(link.href);
      if (url.origin !== origin) return [url.href];
      const [path] = /^\/@[^/]+\/post\/[^/]+/.exec(url.pathname) ?? [];
      return path && postId(path) !== postId(pathname) ? [origin + path] : [];
    });

    return {
      url: origin + pathname,
      author,
      // Inside the text, a div is a control: "Translate", or the "1/2" of a thread.
      text: texts
        .map((element) => readText(element, "div"))
        .filter(Boolean)
        .join("\n"),
      links,
    };
  }

  globalThis.researchHubAdapter = {
    site: "threads",
    findPosts(root) {
      const entries = [...root.querySelectorAll(CONTAINER)].filter(isEntry);
      const replies = new Set(entries.flatMap(repliesTo));
      return entries.filter((entry) => !replies.has(entry));
    },
    // The header is a grid of two: beside the menu, not in a new row.
    buttonParent: (post) => [...(headerOf(post)?.children ?? [])].find((part) => part.querySelector(MENU)) ?? null,
    read: (post) => ({
      ...readEntry(post),
      images: [...post.querySelectorAll("img")].filter(isPicture).map((image) => image.currentSrc || image.src),
      comments: repliesTo(post).map((reply) => {
        const { author, text, links } = readEntry(reply);
        return { author, text, links };
      }),
    }),
  };
})();
