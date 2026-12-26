import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
// Simulation only: the chosen value is never read, sent or stored.
page("student", async () => {
  const id = encodeURIComponent(param("id") || "");
  const e = id && (await api(`/elections/${id}`)).data;
  if (!e || e.status !== "active") return view.innerHTML = '<p class="card">Choose an active election from <a href="election-details.html?status=active">Elections</a>.</p>';
  const c = (await api(`/candidates?election_id=${id}&size=100`)).data;
  view.innerHTML = `<h1>Simulation: ${esc(e.title)}</h1><form>${[...new Set(c.map(x => x.position))].map((p, i) => `<fieldset class="card"><legend>${esc(p)}</legend>${c.filter(x => x.position === p).map(x => `<p><input type="radio" name="p${i}" required> ${esc(x.full_name)}</p>`).join("")}</fieldset>`).join("")}${c.length ? "<button>Confirm simulation</button>" : "No candidates yet."}</form>`;
  view.querySelector("form").onsubmit = ev => { ev.preventDefault(); location.href = "vote-confirmation.html"; };
});
