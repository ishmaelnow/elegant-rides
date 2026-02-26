// src/api/localFetch.js
// One place to do HTTP calls + consistent error handling.

const BASE_URL = import.meta.env.VITE_LOCAL_API_BASE_URL || "http://localhost:5050";

function getUserEmail() {
  try {
    const raw = localStorage.getItem("local_user");
    if (!raw) return null;
    const user = JSON.parse(raw);
    return user?.email || null;
  } catch {
    return null;
  }
}

export async function apiFetch(path, { method = "GET", headers = {}, body } = {}) {
  const url = `${BASE_URL}${path}`;

  const userEmail = getUserEmail();
  const finalHeaders = {
    ...(body ? { "Content-Type": "application/json" } : {}),
    ...(userEmail ? { "x-user-email": userEmail } : {}),
    ...headers,
  };

  const res = await fetch(url, {
    method,
    headers: finalHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    // Preserve backend validation shape (like your Zod fieldErrors)
    const err = new Error(data?.error ? "Request failed" : `HTTP ${res.status}`);
    err.status = res.status;
    err.payload = data;
    throw err;
  }

  return data;
}

export function getApiBaseUrl() {
  return BASE_URL;
}

export function setLocalUser(user) {
  localStorage.setItem("local_user", JSON.stringify(user));
}

export function getLocalUser() {
  try {
    const raw = localStorage.getItem("local_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearLocalUser() {
  localStorage.removeItem("local_user");
}