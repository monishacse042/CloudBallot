import { API_BASE as BASE } from "./config.js";
export async function api(path, method = "GET", body) {
  const token = sessionStorage.getItem("token");
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) sessionStorage.clear();
  if (!res.ok) throw new Error(json.error || "Request failed. Is the backend running?");
  return json;
}
