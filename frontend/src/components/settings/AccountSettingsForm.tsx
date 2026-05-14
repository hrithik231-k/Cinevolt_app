"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, CheckCircle, Edit3, Eye, EyeOff, Lock, Mail, User, X } from "lucide-react";
import { getStoredToken, getStoredUser, updateStoredUsername, type StoredUser } from "@/lib/authStorage";

interface PasswordFormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface FormStatus {
  type: "success" | "error" | null;
  message: string;
}

const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

export default function AccountSettingsForm() {
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);

  // Username editing state
  const [editingUsername, setEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [usernameLoading, setUsernameLoading] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<FormStatus>({ type: null, message: "" });

  // Password form state
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [formData, setFormData] = useState<PasswordFormState>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [status, setStatus] = useState<FormStatus>({
    type: null,
    message: "",
  });

  useEffect(() => {
    const storedUser = getStoredUser();
    if (!storedUser) {
      router.push("/login");
      return;
    }
    setUser(storedUser);
  }, [router]);

  // Username change handler
  const startEditingUsername = () => {
    if (!user) return;
    setNewUsername(user.username);
    setUsernameStatus({ type: null, message: "" });
    setEditingUsername(true);
  };

  const cancelEditingUsername = () => {
    setEditingUsername(false);
    setNewUsername("");
    setUsernameStatus({ type: null, message: "" });
  };

  const handleUsernameChange = async () => {
    if (!user) return;
    const trimmed = newUsername.trim();

    if (trimmed.length < 3) {
      setUsernameStatus({ type: "error", message: "Username must be at least 3 characters" });
      return;
    }

    if (trimmed.toLowerCase() === user.username.toLowerCase()) {
      setUsernameStatus({ type: "error", message: "New username must be different" });
      return;
    }

    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(trimmed)) {
      setUsernameStatus({
        type: "error",
        message: "Use only letters, numbers, dots, hyphens, or underscores",
      });
      return;
    }

    setUsernameLoading(true);
    setUsernameStatus({ type: null, message: "" });

    try {
      const token = getStoredToken();
      const response = await fetch(`${apiUrl}/auth/change-username`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ new_username: trimmed }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to change username");
      }

      const updatedUser = await response.json();
      // Update localStorage and local state
      updateStoredUsername(updatedUser.username);
      setUser({ ...user, username: updatedUser.username });
      setEditingUsername(false);
      setUsernameStatus({ type: "success", message: "Username updated!" });
      setTimeout(() => setUsernameStatus({ type: null, message: "" }), 3000);
    } catch (error) {
      setUsernameStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to change username",
      });
    } finally {
      setUsernameLoading(false);
    }
  };

  // Password change handler
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });

    if (!formData.currentPassword) {
      setStatus({ type: "error", message: "Current password is required" });
      return;
    }

    if (!formData.newPassword) {
      setStatus({ type: "error", message: "New password is required" });
      return;
    }

    if (formData.newPassword.length < 8) {
      setStatus({ type: "error", message: "New password must be at least 8 characters" });
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setStatus({ type: "error", message: "Passwords do not match" });
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setStatus({ type: "error", message: "New password must be different from current password" });
      return;
    }

    setLoading(true);

    try {
      const token = getStoredToken();
      const response = await fetch(`${apiUrl}/auth/change-password`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          current_password: formData.currentPassword,
          new_password: formData.newPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to change password");
      }

      setStatus({ type: "success", message: "Password changed successfully!" });
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to change password",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="py-8 text-center text-zinc-400">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Account Information Section */}
      <div>
        <h2 className="mb-6 text-xl font-bold text-white">Account Information</h2>

        <div className="space-y-4">
          {/* Username — editable */}
          <div className="rounded-md bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <User size={20} className="shrink-0 text-[var(--accent)]" />
              {editingUsername ? (
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Username</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleUsernameChange();
                        if (e.key === "Escape") cancelEditingUsername();
                      }}
                      maxLength={80}
                      spellCheck={false}
                      autoFocus
                      disabled={usernameLoading}
                      className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-semibold text-white placeholder-zinc-500 transition focus:border-[var(--accent)]/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 disabled:cursor-not-allowed disabled:opacity-60"
                      placeholder="Enter new username"
                    />
                    <button
                      type="button"
                      onClick={() => void handleUsernameChange()}
                      disabled={usernameLoading}
                      className="grid size-8 shrink-0 place-items-center rounded-md bg-emerald-600 text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label="Save username"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditingUsername}
                      disabled={usernameLoading}
                      className="grid size-8 shrink-0 place-items-center rounded-md bg-white/10 text-zinc-400 transition hover:bg-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label="Cancel editing"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  {usernameStatus.type === "error" && (
                    <p className="mt-1.5 text-xs font-semibold text-red-400">{usernameStatus.message}</p>
                  )}
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Username</p>
                    <p className="mt-1 text-base font-semibold text-white">{user.username}</p>
                  </div>
                  <button
                    type="button"
                    onClick={startEditingUsername}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-xs font-bold text-zinc-300 ring-1 ring-white/10 transition hover:bg-white/20 hover:text-white"
                    aria-label="Edit username"
                  >
                    <Edit3 size={14} />
                    Edit
                  </button>
                </div>
              )}
            </div>
            {!editingUsername && usernameStatus.type === "success" && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle size={14} />
                {usernameStatus.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="rounded-md bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <Mail size={20} className="text-[var(--accent)]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Email</p>
                <p className="mt-1 text-base font-semibold text-white">{user.email}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Section */}
      <div className="border-t border-white/10 pt-8">
        <h2 className="mb-6 text-xl font-bold text-white">Security</h2>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          {/* Status Messages */}
          {status.type && (
            <div
              className={`flex items-center gap-3 rounded-md p-4 ${
                status.type === "success" ? "bg-green-500/15" : "bg-red-500/15"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle size={20} className="text-green-400" />
              ) : (
                <AlertCircle size={20} className="text-red-400" />
              )}
              <p
                className={`text-sm font-semibold ${
                  status.type === "success" ? "text-green-200" : "text-red-200"
                }`}
              >
                {status.message}
              </p>
            </div>
          )}

          {/* Current Password */}
          <div>
            <label htmlFor="current-password" className="block text-sm font-semibold text-zinc-200">
              Current Password
            </label>
            <div className="relative mt-2">
              <input
                id="current-password"
                type={showPasswords.current ? "text" : "password"}
                value={formData.currentPassword}
                onChange={(e) =>
                  setFormData({ ...formData, currentPassword: e.target.value })
                }
                className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-2.5 text-white placeholder-zinc-500 transition focus:border-[var(--accent)]/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                placeholder="Enter your current password"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPasswords({ ...showPasswords, current: !showPasswords.current })
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-white"
              >
                {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label htmlFor="new-password" className="block text-sm font-semibold text-zinc-200">
              New Password
            </label>
            <div className="relative mt-2">
              <input
                id="new-password"
                type={showPasswords.new ? "text" : "password"}
                value={formData.newPassword}
                onChange={(e) =>
                  setFormData({ ...formData, newPassword: e.target.value })
                }
                className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-2.5 text-white placeholder-zinc-500 transition focus:border-[var(--accent)]/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                placeholder="Enter your new password"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPasswords({ ...showPasswords, new: !showPasswords.new })
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-white"
              >
                {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Password must be at least 8 characters long
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirm-password" className="block text-sm font-semibold text-zinc-200">
              Confirm New Password
            </label>
            <div className="relative mt-2">
              <input
                id="confirm-password"
                type={showPasswords.confirm ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="w-full rounded-md border border-white/15 bg-white/5 px-4 py-2.5 text-white placeholder-zinc-500 transition focus:border-[var(--accent)]/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                placeholder="Confirm your new password"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPasswords({
                    ...showPasswords,
                    confirm: !showPasswords.confirm,
                  })
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-white"
              >
                {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[var(--accent)]/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Lock size={18} />
            {loading ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>

      {/* Additional Info */}
      <div className="border-t border-white/10 pt-8">
        <h2 className="mb-4 text-xl font-bold text-white">Account ID</h2>
        <div className="rounded-md bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Your ID</p>
          <p className="mt-1 font-mono text-sm text-zinc-300">{user.id}</p>
        </div>
      </div>
    </div>
  );
}
