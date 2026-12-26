
import { api } from "./api.js";

export async function signIn(path, data) {
  const res = await api(path, "POST", data);

  if (res.data.token) {
    sessionStorage.setItem("token", res.data.token);
    sessionStorage.setItem("refresh_token", res.data.refresh_token || "");
  }

  return res.data.token;
}

export function logout(to = "login.html") {
  sessionStorage.clear();
  location.href = to;
}
