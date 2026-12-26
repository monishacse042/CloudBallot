
import { page, api, view, esc, toast, input, onSubmit } from "./main.js";

page("admin", async me => {
  const { data } = await api("/dashboard/summary");
  const log = (await api("/activity")).data.slice(0, 5);

  view.innerHTML =
    `<h1>Welcome, ${esc(me.full_name)}</h1>
    <div class="grid">` +
    Object.entries(data).map(([k, v]) =>
      `<div class="card"><h2>${v}</h2>${esc(k)}</div>`
    ).join("") +
    `</div>

    <section class="card">
      <h2>Change Email Address</h2>
      <p>Current email: ${esc(me.email || "Not available")}</p>
      <form id="email-form">
        ${input("email", "New email address", "", "email", "required")}
        <button type="submit">Request Email Change</button>
      </form>
      <p>Supabase will send confirmation instructions to your email.</p>
    </section>

    <section>
      <h2>Recent activity</h2>` +
      (log.map(a =>
        `<p>${esc(a.action)}: ${esc(a.description)}</p>`
      ).join("") || "<p>No activity yet.</p>") +
    `</section>`;

  const emailForm = view.querySelector("#email-form");

  onSubmit(emailForm, async formData => {
    const button = emailForm.querySelector("button");
    button.disabled = true;

    try {
      await api("/me/email", "PUT", {
        email: formData.email,
        refresh_token: sessionStorage.getItem("refresh_token")
      });

      toast("Email change requested. Check your inbox for confirmation.");
      emailForm.reset();
    } finally {
      button.disabled = false;
    }
  });
});
