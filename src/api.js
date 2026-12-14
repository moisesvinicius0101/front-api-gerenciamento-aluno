const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const KEY = "token";

export const getToken = () => localStorage.getItem(KEY);
export const setToken = (t) => localStorage.setItem(KEY, t);
export const clearToken = () => localStorage.removeItem(KEY);

export class ApiError extends Error {
  constructor(status, message, retryAfter = 0) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

// FastAPI devolve "detail" como texto (HTTPException) ou lista (422)
function parseDetail(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((d) => `${(d.loc ?? []).slice(1).join(".")}: ${d.msg}`).join("; ");
  return "Erro inesperado. Tente novamente.";
}

async function request(path, { method = "GET", body, form, auth = true } = {}) {
  const headers = {};
  let payload;
  if (form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    payload = new URLSearchParams(form);
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, "Não foi possível conectar ao servidor. Verifique sua conexão com a internet.");
  }

  if (res.status === 401 && auth) {
    clearToken();
    window.dispatchEvent(new Event("auth:expired"));
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const retryAfter = Number(res.headers.get("Retry-After")) || 0;
    const msg = res.status === 403
      ? "Você não tem permissão para esta ação."
      : res.status === 429
        ? "Muitas tentativas de login."
        : parseDetail(data?.detail);
    throw new ApiError(res.status, msg, retryAfter);
  }
  return data;
}

const crud = (base) => ({
  list: () => request(`${base}/`),
  create: (body) => request(`${base}/`, { method: "POST", body }),
  update: (id, body) => request(`${base}/${id}`, { method: "PUT", body }),
  remove: (id) => request(`${base}/${id}`, { method: "DELETE" }),
});


export const api = {
  login: (email, password) =>
    request("/auth/login", { method: "POST", form: { username: email, password }, auth: false }),
  google: (credential) =>
    request("/auth/google", { method: "POST", body: { credential }, auth: false }),
  register: (email, password) =>
    request("/auth/register", { method: "POST", body: { email, password }, auth: false }),
  me: () => request("/auth/me"),
  students: crud("/students"),
  courses: crud("/courses"),
};
