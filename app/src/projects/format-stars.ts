// GitHub's short form: 999, 1.2k, 223k.
const COMPACT = new Intl.NumberFormat("en", { notation: "compact" });

export const formatStars = (stars: number) => COMPACT.format(stars).replace("K", "k");
