import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
page("student", async () => {
  const id = param("id"), q = param("q") || "", status = param("status") || "";
  const res = await api(id ? `/elections/${encodeURIComponent(id)}` : `/elections?${new URLSearchParams({ q, status, size: 100 })}`);
  const items = id ? [res.data] : res.data;
  view.innerHTML = `<h1>Elections</h1>` + (id ? "" : `<form class="card" method="get">${input("q", "Search", q, "search")}${select("status", "Status", ["", "active", "upcoming", "completed"], status)}<button>Search</button></form>`) +
    `<div class="grid">${items.map(x => `<div class="card"><h2><a href="?id=${x.id}">${esc(x.title)}</a></h2>` + `<p>${esc(x.description)}</p><p>${x.status}, ${x.start_date} to ${x.end_date}</p>` + (x.status === "active" ? `<a href="voting.html?id=${x.id}">Open simulation</a>` : "") + "</div>").join("") || "<p>Nothing found.</p>"}</div>`;
});
