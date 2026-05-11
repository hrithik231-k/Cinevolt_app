import type { StoredUser } from "./authStorage";

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: StoredUser;
};

type LoginPayload = {
  username_or_email: string;
  password: string;
  remember_device: boolean;
};

type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  remember_device: boolean;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

async function postAuth(path: string, payload?: LoginPayload | RegisterPayload): Promise<AuthResponse | null> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: payload
      ? {
          Accept: "application/json",
          "Content-Type": "application/json",
        }
      : { Accept: "application/json" },
    body: payload ? JSON.stringify(payload) : undefined,
  });

  if (!response.ok) {
    throw new Error("Authentication request failed");
  }

  if (response.status === 204) {
    return null;
  }

  return (await response.json()) as AuthResponse;
}

export function loginUser(payload: LoginPayload) {
  return postAuth("/auth/login", payload) as Promise<AuthResponse>;
}

export function registerUser(payload: RegisterPayload) {
  return postAuth("/auth/register", payload) as Promise<AuthResponse>;
}

export async function logoutUser() {
  await postAuth("/auth/logout");
}
