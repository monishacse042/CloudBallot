import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
page("student", async () => {
  const id = param("id"), q = param("q") || "", status = param("status") || "";
  const res = await api(id ? `/candidates/${encodeURIComponent(id)}` : `/candidates?${new URLSearchParams({ q, status, size: 100 })}`);
  const items = id ? [res.data] : res.data;
  view.innerHTML = `<h1>Candidates</h1>` + (id ? "" : `<form class="card" method="get">${input("q", "Search", q, "search")}<button>Search</button></form>`) +
    `<div class="grid">${items.map(x => `<div class="card"><h2><a href="?id=${x.id}">${esc(x.full_name)}</a></h2>` + `<p>${esc(x.position)}, ${esc(x.department)}</p><p>${esc(x.manifesto)}</p>` + "" + "</div>").join("") || "<p>Nothing found.</p>"}</div>`;
});
