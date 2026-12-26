import { api } from "./api.js";
import { logout } from "./auth.js";
export { api };
export const view = document.getElementById("view");
export const param = k => new URLSearchParams(location.search).get(k);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const toast = m => { const t = document.getElementById("toast"); t.textContent = m; setTimeout(() => t.textContent = "", 3500); };
export const input = (name, label, value = "", type = "text", req = "") =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${req}></label>`;
export const select = (name, label, options, value) => `<label>${label}<select name="${name}">${options.map(o => {
  const [v, t] = Array.isArray(o) ? o : [o, o || "All"];
  return `<option value="${esc(v)}" ${v === value ? "selected" : ""}>${esc(t)}</option>`; }).join("")}</select></label>`;
export const onSubmit = (form, fn) => form?.addEventListener("submit", async e => {
  e.preventDefault();
  try { await fn(Object.fromEntries(new FormData(form))); } catch (err) { toast(err.message); }
});
const links = {
  student: [["dashboard", "Dashboard"], ["election-details", "Elections"], ["candidate-details", "Candidates"], ["results", "Results"], ["profile", "Profile"]],
  admin: [["admin-dashboard", "Dashboard"], ["admin-elections", "Elections"], ["admin-candidates", "Candidates"], ["admin-students", "Students"], ["admin-results", "Results"], ["admin-activity", "Activity"]],
};
/* Signs the visitor in, draws the sidebar, then renders the page. */
export async function page(role, render) {
  const login = role === "admin" ? "admin-login.html" : "login.html";
  if (!sessionStorage.getItem("token")) return logout(login);
  view.innerHTML = "<p>Loading…</p>";
  try {
    const me = (await api("/me")).data;
    if (role === "admin" && me.role !== "admin") return logout(login);
    const nav = document.getElementById("nav");
    nav.innerHTML = links[me.role].map(([f, t]) => `<a href="${f}.html">${t}</a>`).join("") + '<button id="out">Log out</button>';
    document.getElementById("out").onclick = () => logout(login);
    document.getElementById("menu").onclick = () => nav.classList.toggle("open");
    await render(me);
  } catch (err) {
    if (!sessionStorage.getItem("token")) return logout(login);
    view.innerHTML = `<p class="card">${esc(err.message)}</p>`;
  }
}
/* Illustrative figures only: based on list order, never on any selection. */
export async function results() {
  const [e, c] = await Promise.all([api("/elections?status=completed&size=100"), api("/candidates?size=100")]);
  view.innerHTML = "<h1>Illustrative results: NOT OFFICIAL</h1><p>Bars show made-up sample figures.</p>" + (e.data.map(x => {
    const mine = c.data.filter(k => k.election_id === x.id);
    return `<div class="card"><h2>${esc(x.title)}</h2>` + [...new Set(mine.map(k => k.position))].map(pos => {
      const group = mine.filter(k => k.position === pos), total = group.length * (group.length + 1) / 2;
      return `<h3>${esc(pos)}</h3>` + group.map((k, i) => { const pct = Math.round((group.length - i) / total * 100);
        return `<p>${esc(k.full_name)}: ${pct}% (sample, NOT OFFICIAL)<meter max="100" value="${pct}"></meter></p>`; }).join("");
    }).join("") + "</div>";
  }).join("") || "<p>No completed elections.</p>");
}
