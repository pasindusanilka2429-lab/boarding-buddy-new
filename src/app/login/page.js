"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      switch (data.user.role) {
        case "STUDENT":
          router.push("/student");
          break;
        case "OWNER":
          router.push("/owner");
          break;
        case "ADMIN":
          router.push("/admin");
          break;
        default:
          setError("Your account role is not recognized.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>

        {/* LEFT: LOGIN FORM */}
        <section className={styles.formPanel}>
          <Link href="/" className={styles.brand}>
            <div className={styles.logo}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 11.5L12 4L21 11.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5.5 10.5V20H18.5V10.5M9 20V14H15V20"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className={styles.brandText}>
              <h2>Boarding Buddy</h2>
              <span>STUDENT ACCOMMODATION</span>
            </div>
          </Link>

          <div className={styles.headingSection}>
            <p className={styles.eyebrow}>WELCOME BACK</p>
            <h1>Sign in to your account</h1>
            <p className={styles.subtitle}>
              Welcome back! Please enter your details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                autoComplete="username"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>

              <div className={styles.passwordBox}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className={styles.showButton}
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className={styles.options}>
              <label className={styles.remember}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <Link href="/forgot-password" className={styles.forgotLink}>
                Forgot Password?
              </Link>
            </div>

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
              {!isSubmitting && <span> →</span>}
            </button>
          </form>

          <div className={styles.registerText}>
            Don't have an account?{" "}
            <Link href="/register" className={styles.registerLink}>
              Create Account
            </Link>
          </div>

          <p className={styles.footer}>
            © 2026 Boarding Buddy. All rights reserved.
          </p>
        </section>

        {/* RIGHT: BRANDING PANEL */}
        <aside className={styles.visualPanel}>
          <div className={styles.visualContent}>
            <div className={styles.visualIcon}>
              <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
                <path
                  d="M17 55L60 20L103 55"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M27 49V99H93V49"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                <path
                  d="M48 99V68H72V99"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                <path
                  d="M38 62H42M78 62H82"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M87 24L98 24V40"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <p className={styles.visualEyebrow}>YOUR HOME AWAY FROM HOME</p>

            <h2>Find a place where you belong.</h2>

            <p className={styles.visualDescription}>
              Discover comfortable student accommodation, connect with
              boarding owners, and make your next move with confidence.
            </p>

            <div className={styles.featureList}>
              <div className={styles.feature}>
                <span className={styles.featureCheck}>✓</span>
                <span>Discover suitable boarding places</span>
              </div>

              <div className={styles.feature}>
                <span className={styles.featureCheck}>✓</span>
                <span>Connect with boarding owners</span>
              </div>

              <div className={styles.feature}>
                <span className={styles.featureCheck}>✓</span>
                <span>Manage your accommodation easily</span>
              </div>
            </div>
          </div>

          <div className={styles.visualFooter}>
            <span>BOARDING BUDDY</span>
            <span>Find • Connect • Stay</span>
          </div>
        </aside>

      </div>
    </main>
  );
}