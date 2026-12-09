// Mobile menu
(() => {
  const header = document.querySelector(".site-header");
  const btn = document.querySelector(".menu-toggle");
  if (btn) btn.addEventListener("click", () => {
    const open = header.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
})();

// Recipe listings: search, filters, sort, load more
(() => {
  const root = document.querySelector("[data-listing]");
  if (!root) return;
  const grid = root.querySelector("[data-grid]");
  const cards = [...grid.children];
  const countEl = root.querySelector("[data-count]");
  const wordEl = root.querySelector("[data-count-word]");
  const noteEl = root.querySelector("[data-query-note]");
  const emptyEl = root.querySelector("[data-empty]");
  const moreBtn = root.querySelector("[data-more]");
  const sortSel = root.querySelector("[data-sort]");
  const PAGE = 12;
  let shown = PAGE;

  const params = new URLSearchParams(location.search);
  const q = (params.get("q") || "").trim().toLowerCase();
  document.querySelectorAll('input[name="q"]').forEach((i) => (i.value = params.get("q") || ""));
  params.getAll("time").forEach((v) => { const el = root.querySelector(`input[name="time"][value="${CSS.escape(v)}"]`); if (el) el.checked = true; });
  ["type", "protein", "difficulty"].forEach((n) => params.getAll(n).forEach((v) => {
    const el = root.querySelector(`input[name="${n}"][value="${CSS.escape(v)}"]`); if (el) el.checked = true;
  }));

  const checked = (n) => [...root.querySelectorAll(`input[name="${n}"]:checked`)].map((i) => i.value);

  function apply(resetPage) {
    if (resetPage) shown = PAGE;
    const time = Number(checked("time")[0] || 0);
    const types = checked("type");
    const proteins = checked("protein");
    const diffs = checked("difficulty");
    const words = q.split(/\s+/).filter(Boolean);
    const match = cards.filter((c) => {
      const d = c.dataset;
      if (time && Number(d.time) > time) return false;
      const ct = d.types ? d.types.split("|") : [];
      if (types.length && !types.some((x) => ct.includes(x))) return false;
      const cp = d.protein ? d.protein.split("|") : [];
      if (proteins.length && !proteins.some((x) => cp.includes(x))) return false;
      if (diffs.length && !diffs.includes(d.difficulty)) return false;
      if (words.some((w) => !d.text.includes(w))) return false;
      return true;
    });
    const s = sortSel.value;
    match.sort((a, b) =>
      s === "quick" ? a.dataset.time - b.dataset.time :
      s === "az" ? a.dataset.title.localeCompare(b.dataset.title) :
      b.dataset.date.localeCompare(a.dataset.date));
    cards.forEach((c) => (c.hidden = true));
    match.forEach((c, i) => { grid.appendChild(c); c.hidden = i >= shown; });
    countEl.textContent = match.length;
    wordEl.textContent = match.length === 1 ? "recipe" : "recipes";
    noteEl.textContent = q ? ` for “${params.get("q")}”` : "";
    emptyEl.hidden = match.length > 0;
    moreBtn.hidden = match.length <= shown;
  }

  root.addEventListener("change", (e) => { if (e.target.matches("input,select")) apply(true); });
  root.querySelector("[data-clear]").addEventListener("click", () => {
    root.querySelectorAll(".filters input").forEach((i) => (i.checked = false));
    apply(true);
  });
  moreBtn.addEventListener("click", () => { shown += PAGE; apply(false); });
  apply(true);
})();

// Recipe page: servings scaler and share
(() => {
  const box = document.querySelector("[data-servings]");
  if (box) {
    const base = Number(box.dataset.servings);
    const out = box.querySelector("[data-serv]");
    const items = [...box.querySelectorAll("[data-ing]")];
    const fr = { "¼": .25, "½": .5, "¾": .75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": .125 };
    const parse = (s) => {
      s = s.trim();
      let m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/); if (m) return +m[1] + m[2] / m[3];
      m = s.match(/^(\d+)\/(\d+)$/); if (m) return m[1] / m[2];
      m = s.match(/^(\d*)\s*([¼½¾⅓⅔⅛])$/); if (m) return (+m[1] || 0) + fr[m[2]];
      return parseFloat(s.replace(",", "."));
    };
    const fmt = (n) => {
      const w = Math.floor(n), r = n - w;
      const pick = [[0, ""], [.125, "⅛"], [.25, "¼"], [1 / 3, "⅓"], [.5, "½"], [2 / 3, "⅔"], [.75, "¾"], [1, ""]]
        .reduce((a, b) => (Math.abs(b[0] - r) < Math.abs(a[0] - r) ? b : a));
      if (pick[0] === 1) return String(w + 1);
      if (n >= 10) return String(Math.round(n));
      return (w ? w : "") + pick[1] || "0";
    };
    const re = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d*\s*[¼½¾⅓⅔⅛]|\d+(?:[.,]\d+)?)/;
    let cur = base;
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-step]"); if (!b) return;
      cur = Math.max(1, cur + Number(b.dataset.step));
      out.textContent = cur;
      items.forEach((el) => {
        const orig = el.dataset.ing;
        const m = orig.match(re);
        el.textContent = m && base ? fmt(parse(m[1]) * cur / base) + orig.slice(m[1].length) : orig;
      });
    });
  }
  const share = document.querySelector("[data-share]");
  if (share) share.addEventListener("click", async () => {
    const data = { title: document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); share.textContent = "Link copied"; }
    } catch (_) {}
  });
})();
