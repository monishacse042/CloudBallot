import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
import { signIn } from "./auth.js";
view.innerHTML = `<form class="card"><h1>Admin login</h1>` + input("email","Email","","email","required") + input("password","Password (8+ characters)","","password","required minlength=8") + `<button>Continue</button><a href="register.html">Register as a student</a></form>`;
onSubmit(view.querySelector("form"), async d => {
  if (await signIn("/auth/login", d)) location.href = "admin-dashboard.html"; else toast("Confirm your email, then log in.");
});
