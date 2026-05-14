export type StoredUser = {
  id: number;
  username: string;
  email: string;
};

const userKey = "cinevault.auth.user";
const tokenKey = "cinevault.auth.access_token";
const legacyTokenKey = "cinevault.auth.token";

function writeUser(storage: Storage, user: StoredUser) {
  storage.setItem(userKey, JSON.stringify(user));
}

function writeToken(storage: Storage, token: string) {
  storage.setItem(tokenKey, token);
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  
  const user = window.localStorage.getItem(userKey) || window.sessionStorage.getItem(userKey);
  if (!user) return null;
  
  try {
    return JSON.parse(user) as StoredUser;
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(tokenKey) || window.sessionStorage.getItem(tokenKey) || null;
}

export function clearAuthSession() {
  window.localStorage.removeItem(userKey);
  window.sessionStorage.removeItem(userKey);
  window.localStorage.removeItem(tokenKey);
  window.sessionStorage.removeItem(tokenKey);
  window.localStorage.removeItem(legacyTokenKey);
  window.sessionStorage.removeItem(legacyTokenKey);
}

export function saveAuthUser(user: StoredUser, rememberDevice: boolean, accessToken?: string) {
  clearAuthSession();
  const storage = rememberDevice ? window.localStorage : window.sessionStorage;
  writeUser(storage, user);
  if (accessToken) {
    writeToken(storage, accessToken);
  }
}

export function updateStoredUsername(newUsername: string) {
  const storages = [window.localStorage, window.sessionStorage];
  for (const storage of storages) {
    const raw = storage.getItem(userKey);
    if (raw) {
      try {
        const user = JSON.parse(raw) as StoredUser;
        user.username = newUsername;
        writeUser(storage, user);
      } catch {
        // ignore
      }
    }
  }
}
