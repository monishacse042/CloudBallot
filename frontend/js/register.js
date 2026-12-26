import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
import { signIn } from "./auth.js";
view.innerHTML = `<form class="card"><h1>Register</h1>` + input("full_name","Full name","","text","required") + input("student_id","Student ID") + input("department","Department") + select("academic_year","Year",["1","2","3","4"]) + input("email","Email","","email","required") + input("password","Password (8+ characters)","","password","required minlength=8") + `<button>Continue</button><a href="login.html">I have an account</a></form>`;
onSubmit(view.querySelector("form"), async d => {
  if (await signIn("/auth/register", d)) location.href = "dashboard.html"; else toast("Confirm your email, then log in.");
});
