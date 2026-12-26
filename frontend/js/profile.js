import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
import { forms } from "./crud.js";
page("student", me => {
  view.innerHTML = `<h1>Your profile</h1><form class="card">${forms.students(me)}<button>Save profile</button></form>`;
  onSubmit(view.querySelector("form"), async d => { await api("/me", "PUT", d); toast("Profile saved"); });
});
