// First-party visitor + session ID management via cookies
// Uses lightweight UUIDs. Never stores IP addresses. Privacy-conscious.

const VISITOR_COOKIE = "ios_vid";      // 1 year
const SESSION_COOKIE = "ios_sid";      // 30 minutes
const VISITOR_MAX_AGE = 365 * 24 * 60 * 60;
const SESSION_MAX_AGE = 30 * 60;

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  // Fallback for older environments
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getOrCreateVisitorId(): string {
  if (typeof document === "undefined") return "";
  const cookies = document.cookie.split("; ");
  const existing = cookies.find((c) => c.startsWith(`${VISITOR_COOKIE}=`));
  if (existing) return existing.split("=")[1];

  const id = generateId();
  document.cookie = `${VISITOR_COOKIE}=${id}; path=/; max-age=${VISITOR_MAX_AGE}; SameSite=Lax`;
  return id;
}

export function getOrCreateSessionId(): string {
  if (typeof document === "undefined") return "";
  const cookies = document.cookie.split("; ");
  const existing = cookies.find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  if (existing) {
    // Refresh session expiry
    const id = existing.split("=")[1];
    document.cookie = `${SESSION_COOKIE}=${id}; path=/; max-age=${SESSION_MAX_AGE}; SameSite=Lax`;
    return id;
  }

  const id = generateId();
  document.cookie = `${SESSION_COOKIE}=${id}; path=/; max-age=${SESSION_MAX_AGE}; SameSite=Lax`;
  return id;
}