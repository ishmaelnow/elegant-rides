// src/api/client.js
// A tiny fetch wrapper that implements your backend contract:
// - Base URL: VITE_LOCAL_API_BASE_URL or http://localhost:5050
// - Identity: x-user-email header (stored in localStorage)
// - Error shape: { error: { formErrors: [], fieldErrors: {...} } }

const DEFAULT_BASE_URL = "http://localhost:5050";

function getBaseUrl() {
  return import.meta.env.VITE_LOCAL_API_BASE_URL || DEFAULT_BASE_URL;
}

function getStoredEmail() {
  return localStorage.getItem("local_user_email") || "";
}

export function setStoredEmail(email) {
  localStorage.setItem("local_user_email", email);
}

export function clearStoredEmail() {
  localStorage.removeItem("local_user_email");
}

export class ApiError extends Error {
  constructor(message, { status, data } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(path, { method = "GET", body, userEmail } = {}) {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${path}`;

  const email = userEmail ?? getStoredEmail();

  const headers = {
    "Content-Type": "application/json",
  };

  // Only attach identity header if we have an email.
  // (Some routes like /health don’t need it.)
  if (email) headers["x-user-email"] = email;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Some responses might be empty, but yours are JSON.
  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const message =
      (data && data.error && "Request failed") ||
      `Request failed with status ${res.status}`;
    throw new ApiError(message, { status: res.status, data });
  }

  return data;
}