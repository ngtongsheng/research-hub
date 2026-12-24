// Reddit. Posts and comments are custom elements with the author and permalink as attributes.
(() => {
  const { isPicture, readText } = globalThis.researchHubPage;

  /** @param {string} href */
  const postId = (href) => /\/comments\/([^/?#]+)/.exec(href)?.[1];

  /** Off-site links and links to other posts. @param {string[]} hrefs @param {string} own the post's address */
  function outgoing(hrefs, own) {
    return hrefs.filter((href) => {
      const { hostname } = new URL(href, location.origin);
      if (/(^|\.)redd\.it$/.test(hostname)) return false;
      if (!/(^|\.)reddit\.com$/.test(hostname)) return true;
      const id = postId(href);
      return id ? id !== postId(own) : /\/s\/[^/]+/.test(href); // "/s/" is a shared, shortened post link
    });
  }

  /** @param {Element} root */
  const hrefsIn = (root) => [...root.querySelectorAll("a[href]")].map((link) => link.href);

  /** One address per picture: each is in the page as a backdrop, as itself and as a zoomable original. */
  function pictures(post) {
    const largest = new Map();
    const areas = '[slot="post-media-container"], [slot="thumbnail"], shreddit-post-text-body';
    for (const image of post.querySelectorAll(`:is(${areas}) img`)) {
      const src = image.currentSrc || image.src;
      const isOriginal = image.closest("zoomable-img") !== null;
      if (!src || !(isOriginal || image.slot === "poster" || isPicture(image))) continue;
      // "a-title-v0-<id>.png" and "<id>.png" are the same picture.
      const id = /([^/-]+)\.\w+$/.exec(new URL(src).pathname)?.[1] ?? src;
      const width = image.complete ? image.naturalWidth : 0;
      if (!largest.has(id) || width > largest.get(id).width) largest.set(id, { src, width });
    }
    return [...largest.values()].map(({ src }) => src);
  }

  /** @param {Element} post */
  function commentsOn(post) {
    const id = postId(post.getAttribute("permalink") ?? "");
    return [...document.querySelectorAll("shreddit-comment")]
      .filter((comment) => postId(comment.getAttribute("permalink") ?? "") === id)
      .map((comment) => {
        const body = comment.querySelector('[slot="comment"]');
        // A removed comment has no text of its own, only its replies'.
        const own = body?.closest("shreddit-comment") === comment ? body : null;
        return {
          author: comment.getAttribute("author"),
          text: own && readText(own, "button"),
          links: own ? outgoing(hrefsIn(own), "") : [],
        };
      });
  }

  globalThis.researchHubAdapter = {
    site: "reddit",
    findPosts: (root) =>
      [...root.querySelectorAll("shreddit-post[permalink]:not([promoted])")].filter(
        (post) => !post.parentElement?.closest("shreddit-post"),
      ),
    buttonParent(post) {
      const bar = post.querySelector('[slot="credit-bar"]');
      const menu = bar?.querySelector("shreddit-post-overflow-menu");
      return (menu?.closest("shreddit-async-loader") ?? menu)?.parentElement ?? bar;
    },
    read(post) {
      const url = new URL(post.getAttribute("permalink") ?? "", location.origin).href;
      const body = post.querySelector("shreddit-post-text-body");
      const target = post.getAttribute("content-href");
      return {
        url,
        author: post.getAttribute("author"),
        text: [post.getAttribute("post-title"), body && readText(body, "button")].filter(Boolean).join("\n\n"),
        links: outgoing([...(target ? [target] : []), ...(body ? hrefsIn(body) : [])], url),
        images: pictures(post),
        comments: commentsOn(post),
      };
    },
  };
})();
