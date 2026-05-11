"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { getStoredUser, type StoredUser } from "@/lib/authStorage";

interface FormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface FormStatus {
  type: "success" | "error" | null;
  message: string;
}

export default function AccountSettingsForm() {
  const router = useRouter();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [formData, setFormData] = useState<FormState>({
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

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });

    // Validation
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
      const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";
      const response = await fetch(`${apiUrl}/auth/change-password`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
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
          {/* Username */}
          <div className="rounded-md bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <User size={20} className="text-[var(--accent)]" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Username</p>
                <p className="mt-1 text-base font-semibold text-white">{user.username}</p>
              </div>
            </div>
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
