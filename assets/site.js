
const dayFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" });

function updateEdition() {
  const today = dayFormat.format(new Date());
  const [year, month, day] = today.split("-");
  const date = document.querySelector("[data-today]");
  date.dateTime = today;
  date.textContent = year + " 年 " + Number(month) + " 月 " + Number(day) + " 日";

  const watch = document.querySelector("#alerts [data-checked]");
  if (watch) {
    const stamp = watch.dataset.checked.slice(0, 10);
    for (const item of watch.querySelectorAll("[data-signal]")) {
      const tag = item.querySelector(".signal-tag");
      if (stamp !== today && tag.textContent.startsWith("今日")) {
        tag.textContent = tag.textContent.replace("今日", "当日");
      }
      if (item.dataset.expires && Date.parse(item.dataset.expires) <= Date.now()) {
        if (item.dataset.signal === "rumor") item.hidden = true;
        else tag.textContent = "执行待核";
      }
    }
    const link = document.querySelector(".watch-bar");
    if (link && stamp !== today) link.querySelector("strong").textContent = stamp.slice(5) + " 记录 →";
  }

  const edition = document.querySelector("[data-edition-date]");
  if (!edition) return;
  const isToday = edition.dataset.editionDate === today;
  const entryCount = isToday ? Number(edition.dataset.entryCount) : 0;
  const hasContent = entryCount > 0;
  edition.hidden = !isToday || !hasContent;
  document.querySelector("#empty-edition").hidden = isToday && hasContent;
  document.querySelector("#edition-count").textContent = "收录 " + entryCount + " 篇";
}
updateEdition();
if (document.querySelector("[data-edition-date]")) setInterval(updateEdition, 60000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") updateEdition();
});

function initializeLibrary(input) {
  const panels = [...document.querySelectorAll("[data-panel]")];
  const nav = [...document.querySelectorAll("nav a")];
  const entries = [...document.querySelectorAll("[data-kind]")];
  const result = document.querySelector("#list-count");
  const captions = { news: "新闻", blog: "Blog", tutorial: "教程", favorites: "收藏", search: "搜索内容" };
  const units = { favorites: " 条收藏" };
  const aliases = { daily: "archive", notes: "search" };
  let active = "home";
  let topOnHome = 0;

  function filter() {
    const query = input.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const row of entries) {
      const matchesType = active === "search" || row.dataset.kind === active;
      const matchesText = [row.dataset.title, row.dataset.publisher].some(value => value.toLocaleLowerCase().includes(query));
      row.hidden = !(matchesType && matchesText);
      if (!row.hidden) visible++;
    }
    if (visible) {
      result.textContent = visible + (units[active] ?? " 篇内容");
      return;
    }
    if (query || active === "search") {
      result.textContent = "没有匹配的内容";
      return;
    }
    if (active === "favorites") {
      result.textContent = "暂无收藏";
      return;
    }
    result.textContent = "暂未收录" + captions[active];
  }

  function navigate() {
    const prior = active;
    let route = location.hash.slice(1) || "home";
    if (route === "main-content") return;
    if (Object.hasOwn(aliases, route)) route = aliases[route];
    const target = document.getElementById(route);
    if (prior === "home" && target?.id !== "home") topOnHome = window.scrollY;
    const listing = Object.hasOwn(captions, route);
    const panel = listing ? document.getElementById("library") : target?.matches("[data-panel]") ? target : document.getElementById("home");
    active = listing ? route : panel.id;
    for (const item of panels) item.hidden = item !== panel;
    for (const link of nav) {
      if (link.getAttribute("href") === "#" + active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    if (listing) {
      panel.querySelector("h1").textContent = captions[active];
      if (prior !== active) input.value = "";
      filter();
    }
    const heading = panel.querySelector("h1");
    document.title = heading.textContent + " · 每日关注";
    if (prior !== active) {
      if (active === "search") input.focus({ preventScroll: true });
      else heading.focus({ preventScroll: true });
      window.scrollTo(0, active === "home" ? topOnHome : 0);
    }
  }

  addEventListener("hashchange", navigate);
  input.addEventListener("input", filter);
  navigate();
}
const input = document.querySelector("#query");
if (input) initializeLibrary(input);

const diagrams = [...document.querySelectorAll(".mermaid")];
if (diagrams.length) {
  try {
    const { default: mermaid } = await import("https://cdn.jsdelivr.net/npm/mermaid@11.12.3/dist/mermaid.esm.min.mjs");
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: {
        background: "#f1f0ed", primaryColor: "#fffef9", primaryTextColor: "#141e1b",
        primaryBorderColor: "#862617", lineColor: "#314a43",
      },
    });
    await mermaid.run({ nodes: diagrams });
  } catch {
    // Keep the diagram description available when the renderer cannot load.
  }
}
