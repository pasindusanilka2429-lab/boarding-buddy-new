"use client";

import { useEffect, useState } from "react";
import "./AdminProfile.css";

export default function AdminProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          credentials: "same-origin",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        if (active) {
          setProfile({
            name: data.profile.name,
            email: data.profile.email,
          });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  async function handleProfileSave(e) {
    e.preventDefault();
    setSavingProfile(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PUT",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

      setProfile({
        name: data.profile.name,
        email: data.profile.email,
      });

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    setSavingPassword(true);

    try {
      const response = await fetch("/api/admin/change-password", {
        method: "PUT",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password update failed.");
      }

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setMessage("Password changed successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return <main className="admin-profile-page">Loading profile...</main>;
  }

  return (
    <main className="admin-profile-page">
      <header className="profile-header">
        <a href="/admin" className="profile-back">
          &larr; Back to Dashboard
        </a>
        <h1>Admin Profile</h1>
        <p>Manage your administrator account details and security.</p>
      </header>

      {message && (
        <div className="profile-success" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="profile-error" role="alert">
          {error}
        </div>
      )}

      <section className="profile-card">
        <h2>Personal Information</h2>
        <p>Update your administrator account information.</p>

        <form onSubmit={handleProfileSave}>
          <label className="profile-field">
            Full Name
            <input
              type="text"
              value={profile.name}
              onChange={(e) =>
                setProfile({ ...profile, name: e.target.value })
              }
              minLength={2}
              maxLength={100}
              required
            />
          </label>

          <label className="profile-field">
            Email Address
            <input
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              required
            />
          </label>

          <div className="profile-role">
            Account Role: <strong>ADMIN</strong>
          </div>

          <button
            type="submit"
            className="profile-save"
            disabled={savingProfile}
          >
            {savingProfile ? "Saving..." : "Update Profile"}
          </button>
        </form>
      </section>

      <section className="profile-card">
        <h2>Change Password</h2>
        <p>Verify your current password before setting a new one.</p>

        <form onSubmit={handlePasswordSave}>
          <label className="profile-field">
            Current Password
            <input
              type="password"
              autoComplete="current-password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({
                  ...passwords,
                  currentPassword: e.target.value,
                })
              }
              required
            />
          </label>

          <label className="profile-field">
            New Password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({
                  ...passwords,
                  newPassword: e.target.value,
                })
              }
              required
            />
          </label>

          <label className="profile-field">
            Confirm New Password
            <input
              type="password"
              autoComplete="new-password"
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords({
                  ...passwords,
                  confirmPassword: e.target.value,
                })
              }
              required
            />
          </label>

          <button
            type="submit"
            className="profile-save"
            disabled={savingPassword}
          >
            {savingPassword ? "Updating..." : "Change Password"}
          </button>
        </form>
      </section>
    </main>
  );
}