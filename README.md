# Time flies Cooking website

A fast, free-to-host recipe site built from the Figma design.

- **Pages:** Home, All recipes (search + filters), 5 category pages, recipe pages, About.
- **Posting recipes:** a simple web form at https://app.pagescms.org (sign in with GitHub). Fill in the recipe, add a photo, press Save. The site updates by itself in about a minute.
- **Scheduling:** pick a future publish date and the recipe appears on that day (the site rebuilds every morning at 6:00 AM Monterrey time).
- **Hosting:** GitHub Pages, free. Your GoDaddy domain points to it.

## Changing things

| What | Where |
| --- | --- |
| Recipes | `src/recipes/` (or the posting form) |
| Site name, intro, social links | `src/_data/site.json` (or "Site settings" in the form) |
| Categories | `src/_data/categories.json` and `.pages.yml` |
| Colors and fonts | `src/css/style.css` |

## Run it on a computer (optional)

```
npm install
npm start
```

## Connect the GoDaddy domain

1. In GitHub: repository **Settings → Pages → Custom domain**, type your domain (for example `www.example.com`) and save.
2. In GoDaddy: **My Products → Domain → DNS**, then:
   - Edit the `CNAME` record named `www` so it points to `<your-github-username>.github.io`.
   - Replace the `A` records named `@` with these four: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Delete any "Forwarding" or "Parked" setting on the domain.
3. Back in GitHub Pages, tick **Enforce HTTPS** once it becomes available (can take up to an hour).
