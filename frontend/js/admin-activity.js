import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
page("admin", async () => {
  const { data } = await api("/activity");
  view.innerHTML = "<h1>Admin activity</h1>" + (data.map(a => `<p class="card">${esc(new Date(a.created_at).toLocaleString())}: ${esc(a.action)} ${esc(a.description)}</p>`).join("") || "<p>No activity yet.</p>");
});
