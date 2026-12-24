// Adapter for the invented sample page. The Chrome test adds it to a copy of the extension.
(() => {
  const textOf = (element, selector) => element.querySelector(`:scope > ${selector}`)?.textContent ?? null;
  const linksOf = (element) => [...element.querySelectorAll(":scope > [data-link]")].map((link) => link.href);

  globalThis.researchHubAdapter = {
    site: "threads",
    findPosts: (root) => [...root.querySelectorAll("[data-post]")],
    buttonParent: (post) => post.querySelector("footer"),
    read: (post) => ({
      url: post.querySelector("[data-permalink]")?.href ?? null,
      author: textOf(post, "[data-author]"),
      text: textOf(post, "[data-text]"),
      links: linksOf(post),
      images: [...post.querySelectorAll("[data-image]")].map((image) => image.src),
      comments: [...post.querySelectorAll("[data-comment]")].map((comment) => ({
        author: textOf(comment, "[data-author]"),
        text: textOf(comment, "[data-text]"),
        links: linksOf(comment),
      })),
    }),
  };
})();
