import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
page("student", async me => {
  const { data } = await api("/dashboard/summary");
  view.innerHTML = `<h1>Welcome, ${esc(me.full_name)}</h1><div class="grid">` + Object.entries(data).map(([k, v]) => `<div class="card"><h2>${v}</h2>${esc(k)}</div>`).join("") + "</div>";
});
