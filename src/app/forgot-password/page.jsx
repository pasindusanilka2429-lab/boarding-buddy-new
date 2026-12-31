
"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to process request.");
      } else {
        setMessage(data.message);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h1 style={styles.title}>Forgot Password?</h1>

        <p style={styles.description}>
          Enter your registered email address. If an account exists,
          we will send you a password reset link.
        </p>

        <label htmlFor="email" style={styles.label}>
          Email Address
        </label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          maxLength={254}
          style={styles.input}
        />

        <button
          type="submit"
          disabled={loading}
          style={styles.button}
        >
          {loading ? "Sending..." : "Send Reset Link"}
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
    lineHeight: 1.6,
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
