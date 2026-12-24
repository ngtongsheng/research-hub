/** @typedef {"threads" | "facebook" | "reddit"} Site */

/**
 * Where each site's pages live, and where its post images may be downloaded from. A page cannot make the
 * extension fetch any other address.
 * @type {Record<Site, { pages: string[], images: string[] }>}
 */
export const SITES = {
  threads: {
    pages: ["https://www.threads.com", "https://www.threads.net"],
    images: ["https://*.cdninstagram.com", "https://*.fbcdn.net"],
  },
  facebook: {
    pages: ["https://www.facebook.com"],
    images: ["https://*.fbcdn.net"],
  },
  reddit: {
    pages: ["https://www.reddit.com"],
    images: ["https://i.redd.it", "https://preview.redd.it", "https://external-preview.redd.it"],
  },
};

/**
 * @param {string | undefined} origin
 * @returns {Site | undefined}
 */
export function siteOfPage(origin) {
  return /** @type {Site[]} */ (Object.keys(SITES)).find((site) => SITES[site].pages.includes(origin ?? ""));
}

/**
 * @param {Site} site
 * @param {URL} url
 */
export function isSiteImage(site, url) {
  return SITES[site].images.some((allowed) => {
    const [protocol, host] = allowed.split("//");
    const hostMatches = host.startsWith("*.") ? url.host.endsWith(host.slice(1)) : url.host === host;
    return url.protocol === protocol && hostMatches;
  });
}
