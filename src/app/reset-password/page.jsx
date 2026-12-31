
"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8 || password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      setError("Invalid or missing reset link.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to reset password.");
        return;
      }

      setMessage(data.message);

      setTimeout(() => {
        router.replace("/login");
      }, 2000);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1 style={styles.title}>Reset Password</h1>

        <p style={styles.description}>
          Enter your new password below.
        </p>

        <label htmlFor="password" style={styles.label}>
          New Password
        </label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter new password"
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          required
          style={styles.input}
        />

        <label htmlFor="confirmPassword" style={styles.label}>
          Confirm New Password
        </label>

        <input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          required
          style={styles.input}
        />

        <button
          type="submit"
          disabled={loading || !token}
          style={styles.button}
        >
          {loading ? "Updating..." : "Reset Password"}
        </button>

        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.error}>{error}</p>}

        <Link href="/login" style={styles.link}>
          Back to Login
        </Link>
      </form>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p style={{ textAlign: "center", padding: 40 }}>Loading...</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background: "#f2f9fc",
  },
  card: {
    width: "100%",
    maxWidth: "430px",
    padding: "35px",
    background: "#fff",
    borderRadius: "14px",
    boxShadow: "0 5px 25px rgba(0,0,0,0.08)",
  },
  title: {
    color: "#123d65",
    textAlign: "center",
    marginBottom: "12px",
  },
  description: {
    color: "#64748b",
    textAlign: "center",
    marginBottom: "25px",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    color: "#123d65",
    fontWeight: "600",
  },
  input: {
    width: "100%",
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    marginBottom: "18px",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "13px",
    border: "none",
    borderRadius: "7px",
    background: "#1769aa",
    color: "#fff",
    fontWeight: "600",
    cursor: "pointer",
  },
  success: {
    color: "#15803d",
    marginTop: "16px",
    lineHeight: 1.5,
  },
  error: {
    color: "#dc2626",
    marginTop: "16px",
  },
  link: {
    display: "block",
    textAlign: "center",
    marginTop: "22px",
    color: "#1769aa",
    textDecoration: "none",
  },
};

