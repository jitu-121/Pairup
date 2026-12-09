export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "" : "http://localhost:7777");

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && (data.message || data.msg || data.error)) ||
      (typeof data === "string" ? data : null) ||
      `Request failed (${res.status})`;
    const err = new Error(message.replace(/^(ERROR:|Error:)\s*/i, ""));
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  signup: (payload) =>
    request("/signup", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/login", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/logout", { method: "POST" }),

  // Profile
  getProfile: () => request("/profile/view"),
  editProfile: (payload) =>
    request("/profile/edit", { method: "PATCH", body: JSON.stringify(payload) }),
  changePassword: (payload) =>
    request("/profile/password", { method: "PATCH", body: JSON.stringify(payload) }),

  // Feed & Network
  getFeed: (page = 1, limit = 10, filters = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (filters.skill) params.set("skill", filters.skill);
    if (filters.gender) params.set("gender", filters.gender);
    if (filters.minAge) params.set("minAge", String(filters.minAge));
    if (filters.maxAge) params.set("maxAge", String(filters.maxAge));
    if (filters.mode) params.set("mode", filters.mode);
    return request(`/feed?${params.toString()}`);
  },
  getRequestsReceived: () => request("/user/requests/received"),
  getRequestsSent: () => request("/user/requests/sent"),
  getConnections: () => request("/user/connections"),

  // Connection Requests
  sendRequest: (status, toUserId) =>
    request(`/request/send/${status}/${toUserId}`, { method: "POST" }),
  reviewRequest: (status, requestId) =>
    request(`/request/review/${status}/${requestId}`, { method: "POST" }),
  undoRequest: (toUserId) =>
    request(`/request/undo/${toUserId}`, { method: "DELETE" }),

  // Chat
  getChat: (targetUserId) => request(`/chat/${targetUserId}`),
};
