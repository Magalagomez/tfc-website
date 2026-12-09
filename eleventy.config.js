import path from "node:path";

// Recipes dated in the future stay hidden until that day (lets you schedule posts).
const isLive = (item) => !item.data.draft && item.date <= new Date();

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/CNAME");

  eleventyConfig.addCollection("recipes", (api) =>
    api
      .getFilteredByGlob("src/recipes/*.md")
      .filter(isLive)
      .sort((a, b) => b.date - a.date)
  );

  // Relative links, so the site works on any domain or preview address.
  eleventyConfig.addFilter("rel", function (target) {
    if (!target || /^(https?:|mailto:|#)/.test(target)) return target;
    const from = (this.page && this.page.url) || "/";
    const fromDir = from.endsWith("/") ? from : path.posix.dirname(from) + "/";
    let rel = path.posix.relative(fromDir, target);
    if (target.endsWith("/") && rel && !rel.endsWith("/")) rel += "/";
    rel = rel || "./";
    // Preview builds link straight to index.html files.
    if (process.env.PREVIEW && rel.endsWith("/")) rel += "index.html";
    return rel;
  });

  eleventyConfig.addGlobalData("preview", !!process.env.PREVIEW);

  eleventyConfig.addFilter("byCategory", (items, slug) =>
    (items || []).filter((r) => r.data.category === slug)
  );
  eleventyConfig.addFilter("byTitles", (items, titles) => {
    const norm = (s) => String(s || "").trim().toLowerCase();
    return (titles || []).map((t) => (items || []).find((r) => norm(r.data.title) === norm(t))).filter(Boolean);
  });
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("totalTime", (d) => (Number(d.prep_time) || 0) + (Number(d.cook_time) || 0));
  eleventyConfig.addFilter("minutes", (m) => {
    m = Number(m) || 0;
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60), r = m % 60;
    return r ? `${h} h ${r} min` : `${h} h`;
  });
  eleventyConfig.addFilter("catName", (slug, cats) => {
    const c = (cats || []).find((c) => c.slug === slug);
    return c ? c.name : slug;
  });
  eleventyConfig.addFilter("related", (items, page, category) =>
    (items || []).filter((r) => r.url !== page.url && r.data.category === category).slice(0, 4)
  );
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  );

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
