export type StoredUser = {
  id: number;
  username: string;
  email: string;
};

const userKey = "cinevault.auth.user";
const legacyTokenKey = "cinevault.auth.token";

function writeUser(storage: Storage, user: StoredUser) {
  storage.setItem(userKey, JSON.stringify(user));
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

export function clearAuthSession() {
  window.localStorage.removeItem(userKey);
  window.sessionStorage.removeItem(userKey);
  window.localStorage.removeItem(legacyTokenKey);
  window.sessionStorage.removeItem(legacyTokenKey);
}

export function saveAuthUser(user: StoredUser, rememberDevice: boolean) {
  clearAuthSession();
  writeUser(rememberDevice ? window.localStorage : window.sessionStorage, user);
}
