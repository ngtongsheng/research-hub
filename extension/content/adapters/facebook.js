// Facebook. The parts of a post carry data-ad-rendering-role, also in posts that are no ads; comments are articles.
(() => {
  const { isPicture, readText } = globalThis.researchHubPage;
  const POST = '[aria-posinset], [role="article"]';
  const NAME = '[data-ad-rendering-role="profile_name"]';
  const MENU = '[role="button"][aria-haspopup="menu"]';
  const PERMALINK = /\/(posts|permalink|videos|reel)\/[^/?]+|\/(permalink|story)\.php\?|\/watch\/?\?(.*&)?v=/;
  const PHOTO = /\/photo(\.php|\/)?\?(.*&)?fbid=/;

  /** @param {string} href */
  function withoutTracking(href) {
    const url = new URL(href);
    for (const name of [...url.searchParams.keys()]) {
      if (name.startsWith("__") || name === "comment_id" || name === "reply_comment_id") url.searchParams.delete(name);
    }
    url.hash = "";
    return url.href;
  }

  /** "#" of a button, or "#?abc" of a time link the pointer was not on yet: both lead to the page itself. */
  const isPlaceholder = (link) => /#($|#*\?)/.test(link.href);

  const isComment = (post, article) => article !== post && post.contains(article);

  /** The matches in a post that are not in one of its comments. @param {Element} post @param {string} selector */
  const ownParts = (post, selector) =>
    [...post.querySelectorAll(selector)].filter((part) => !isComment(post, part.closest('[role="article"]')));

  /** @param {Element} post */
  function isOpened(post) {
    if (!PERMALINK.test(location.href)) return false;
    const dialog = post.closest('[role="dialog"]');
    if (dialog) return dialog.querySelector(NAME) === post.querySelector(NAME);
    return (
      document.querySelector(NAME) === post.querySelector(NAME) && !document.querySelector(`[role="dialog"] ${NAME}`)
    );
  }

  /** The row with picture, name, time and menu. @param {Element} post */
  function headerOf(post) {
    let header = post.querySelector(NAME);
    while (header && header !== post && !header.querySelector(MENU)) header = header.parentElement;
    return header;
  }

  /** @param {Element} post */
  function permalink(post) {
    const timeLinks = [...(headerOf(post)?.querySelectorAll("a[href]") ?? [])].filter((link) => !isPlaceholder(link));
    const commentLinks = [...post.querySelectorAll('[role="article"] a[href*="comment_id="]')];
    const link = [...timeLinks, ...commentLinks].find(({ href }) => PERMALINK.test(href));
    if (link) return withoutTracking(link.href);
    if (isOpened(post)) return withoutTracking(location.href);
    // In the feed the photo or video is often the only address the page has.
    const media = ownParts(post, "a[href]").find(
      (part) => !isPlaceholder(part) && (PHOTO.test(part.href) || PERMALINK.test(part.href)),
    );
    return media ? withoutTracking(media.href) : null;
  }

  /** @param {Element[]} anchors @param {string | null} own the post's address */
  function linksIn(anchors, own) {
    return anchors.flatMap((link) => {
      const isOffSite = !/(^|\.)facebook\.com$/.test(link.hostname) || /^lm?\./.test(link.hostname);
      if (isOffSite) return [link.href];
      if (isPlaceholder(link) || !PERMALINK.test(link.href)) return [];
      const url = withoutTracking(link.href);
      return url === own ? [] : [url];
    });
  }

  /** @param {Element} article @param {string | null} postUrl where the comment's time leads */
  function readComment(article, postUrl) {
    const own = (selector) =>
      [...article.querySelectorAll(selector)].filter((part) => part.closest('[role="article"]') === article);
    const texts = own("[dir]").filter((element) => {
      const around = element.parentElement?.closest('[dir], a, [role="button"]');
      return !(around && article.contains(around)) && !element.matches('a, [role="button"]');
    });
    return {
      author:
        own("a")
          .map((link) => link.textContent.trim())
          .find(Boolean) ?? null,
      text: texts
        .map((element) => readText(element, '[role="button"]'))
        .filter(Boolean)
        .join("\n"),
      links: linksIn(own("a[href]"), postUrl),
    };
  }

  globalThis.researchHubAdapter = {
    site: "facebook",
    findPosts(root) {
      const posts = new Set();
      for (const name of root.querySelectorAll(NAME)) {
        let post = name.closest(POST);
        // A shared post sits inside the one that shares it.
        for (let outer = post; outer; outer = outer.parentElement?.closest(POST) ?? null) post = outer;
        if (post) posts.add(post);
      }
      // An ad has an action button and no address of its own.
      return [...posts].filter((post) => !post.querySelector('[data-ad-rendering-role^="cta"]') || permalink(post));
    },
    buttonParent: headerOf,
    read(post) {
      const url = permalink(post);
      return {
        url,
        author: post.querySelector(`${NAME} a`)?.textContent.trim() || null,
        // More than one when the post shares another.
        text: ownParts(post, '[data-ad-rendering-role="story_message"]')
          .map((message) => readText(message, '[role="button"]'))
          .join("\n\n"),
        links: linksIn(ownParts(post, "a[href]"), url),
        images: ownParts(post, "img")
          .filter(isPicture)
          .map((image) => image.currentSrc || image.src),
        comments: [...post.querySelectorAll('[role="article"]')]
          .map((article) => readComment(article, url))
          .filter(({ author }) => author), // loading placeholders are articles too
      };
    },
  };
})();
