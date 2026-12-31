"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./register.module.css";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must have at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");

        if (data.errors) {
          const firstError = Object.values(data.errors)
            .flat()
            .find(Boolean);

          if (firstError) {
            setError(firstError);
          }
        }

        setLoading(false);
        return;
      }

      setSuccess("Registration successful! Redirecting to login...");

      await new Promise((resolve) => setTimeout(resolve, 800));

      window.location.href = "/login";
    } catch (err) {
      console.error("Registration error:", err);
      setError("Unable to connect to the server. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>

        {/* LEFT: REGISTRATION FORM */}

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
            <p className={styles.eyebrow}>GET STARTED TODAY</p>
            <h1>Create Your Account</h1>
            <p className={styles.subtitle}>
              Join Boarding Buddy and find a comfortable place to stay.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                minLength={2}
                autoComplete="name"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email address"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="phone">
                Phone Number <span className={styles.optional}>(Optional)</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>
              <div className={styles.passwordBox}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className={styles.showButton}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className={styles.passwordBox}>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className={styles.showButton}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className={styles.success} role="status">
                {success}
              </p>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span> →</span>}
            </button>
          </form>

          <div className={styles.loginText}>
            Already have an account?{" "}
            <Link href="/login" className={styles.loginLink}>
              Sign In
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
                <circle
                  cx="91"
                  cy="28"
                  r="13"
                  fill="#159F98"
                  stroke="white"
                  strokeWidth="3"
                />
                <path
                  d="M91 22V34M85 28H97"
                  stroke="white"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className={styles.visualEyebrow}>WELCOME TO BOARDING BUDDY</p>

            <h2>Your journey to a better stay starts here.</h2>

            <p className={styles.visualDescription}>
              Finding the right student accommodation should be simple.
              Create your account and explore places that feel like home.
            </p>

            <div className={styles.featureList}>
              <div className={styles.feature}>
                <span className={styles.featureCheck}>✓</span>
                <span>Explore student-friendly accommodation</span>
              </div>

              <div className={styles.feature}>
                <span className={styles.featureCheck}>✓</span>
                <span>Connect with trusted boarding owners</span>
              </div>

              <div className={styles.feature}>
                <span className={styles.featureCheck}>✓</span>
                <span>Manage your bookings in one place</span>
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