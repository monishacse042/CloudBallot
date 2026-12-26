import { api, view, esc, toast, input, select, onSubmit } from "./main.js";
export const forms = {
  elections: x => input("title", "Title", x.title, "text", "required") + input("description", "Description", x.description) +
    select("status", "Status", ["upcoming", "active", "completed"], x.status) +
    input("start_date", "Start date", x.start_date, "date", "required") + input("end_date", "End date", x.end_date, "date", "required"),
  candidates: (x, els) => select("election_id", "Election", els.map(e => [e.id, e.title]), x.election_id) +
    input("full_name", "Full name", x.full_name, "text", "required") + input("position", "Position", x.position, "text", "required") +
    input("student_id", "Student ID", x.student_id) + input("email", "Email", x.email, "email") +
    input("department", "Department", x.department) + input("academic_year", "Academic year", x.academic_year) + input("manifesto", "Manifesto", x.manifesto),
  students: x => input("full_name", "Full name", x.full_name, "text", "required") + input("student_id", "Student ID", x.student_id) +
    input("department", "Department", x.department) + input("academic_year", "Academic year", x.academic_year),
};
const filters = (type, f) => type === "elections" ? select("status", "Status", ["", "active", "upcoming", "completed"], f.status)
  : type === "students" ? input("department", "Department (exact)", f.department) + select("academic_year", "Year", ["", "1", "2", "3", "4"], f.academic_year) : "";

export async function list(type, page = 1, f = {}) {
  const res = await api(`/${type}?${new URLSearchParams({ ...f, page })}`);
  const els = type === "candidates" ? (await api("/elections?size=100")).data : [];
  const title = x => x.title || x.full_name;
  view.innerHTML = `<h1>${type[0].toUpperCase() + type.slice(1)}</h1>
    <form id="search" class="card">${input("q", "Search", f.q, "search")}${filters(type, f)}<button>Search</button></form>
    <div class="table"><table>${res.data.map((x, i) => `<tr><td>${esc(title(x))}</td>
    <td>${esc(x.status || x.position || [x.student_id, x.department, x.academic_year, x.account_status].filter(Boolean).join(", "))}</td><td><button data-edit="${i}">Edit</button> <button data-${type === "students" ? "toggle" : "del"}="${i}">${type === "students" ? `${x.account_status === "active" ? "Deactivate" : "Activate"}` : "Delete"}</button></td></tr>`).join("") || "<tr><td>No records found.</td></tr>"}</table></div>
    <p>Page ${page} of ${Math.max(1, Math.ceil(res.total / res.size))} <button id="prev" ${page < 2 ? "hidden" : ""}>Previous</button> <button id="next" ${page * res.size >= res.total ? "hidden" : ""}>Next</button></p>
    <div id="editor"></div>${type !== "students" ? '<button id="add">Add new</button>' : ""}`;
  const again = (p = page) => list(type, p, f).catch(e => toast(e.message));
  onSubmit(view.querySelector("#search"), d => list(type, 1, d));
  view.querySelector("#prev").onclick = () => again(page - 1);
  view.querySelector("#next").onclick = () => again(page + 1);
  const edit = (x = {}) => {
    const box = view.querySelector("#editor");
    box.innerHTML = `<form class="card">${forms[type](x, els)}<button>Save</button></form>`;
    onSubmit(box.firstChild, async d => { await api(`/${type}${x.id ? "/" + x.id : ""}`, x.id ? "PUT" : "POST", d); toast("Saved"); again(); });
  };
  view.querySelector("#add")?.addEventListener("click", () => edit());
  view.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => edit(res.data[b.dataset.edit]));
  view.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (b.textContent === "Delete") return b.textContent = "Confirm delete";
    try { await api(`/${type}/${res.data[b.dataset.del].id}`, "DELETE"); toast("Deleted"); again(1); } catch (e) { toast(e.message); }
  });
  view.querySelectorAll("[data-toggle]").forEach(b => b.onclick = async () => {
    const x = res.data[b.dataset.toggle];
    try { await api(`/students/${x.id}/status`, "PATCH", { account_status: x.account_status === "active" ? "inactive" : "active" }); again(); } catch (e) { toast(e.message); }
  });
}
