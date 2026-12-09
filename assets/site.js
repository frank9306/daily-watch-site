const search = document.querySelector("#search");
if (search) {
  const result = document.querySelector("#result");
  const notes = [...document.querySelectorAll("[data-note]")];
  search.closest(".search").hidden = false;
  const saved = history.state?.query;
  if (saved) search.value = saved;

  function filter() {
    const query = search.value.trim().toLocaleLowerCase();
    let matches = 0;
    for (const note of notes) {
      const title = note.querySelector("a > span").textContent.toLocaleLowerCase();
      note.hidden = !title.includes(query);
      if (!note.hidden) matches += 1;
    }
    result.textContent = matches ? `${matches} 篇笔记` : "未找到匹配的笔记";
  }
  search.addEventListener("input", () => {
    history.replaceState({ query: search.value }, "");
    filter();
  });
  filter();
}

const diagrams = [...document.querySelectorAll(".mermaid")];
if (diagrams.length) {
  try {
    const { default: mermaid } = await import("https://cdn.jsdelivr.net/npm/mermaid@11.12.3/dist/mermaid.esm.min.mjs");
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: {
        background: "#eef7f2",
        primaryColor: "#fffef9",
        primaryTextColor: "#141e1b",
        primaryBorderColor: "#1a6840",
        lineColor: "#314a43",
      },
    });
    await mermaid.run({ nodes: diagrams });
  } catch {
    // The original diagram text stays readable when its renderer is unavailable.
  }
}
