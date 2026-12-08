export default {
  layout: "recipe.njk",
  section: "recipes",
  eleventyComputed: {
    // Future-dated or draft recipes are not published until their day.
    permalink: (data) =>
      data.draft || (data.page.date && data.page.date > new Date())
        ? false
        : `/recipes/${data.page.fileSlug}/`,
  },
};
