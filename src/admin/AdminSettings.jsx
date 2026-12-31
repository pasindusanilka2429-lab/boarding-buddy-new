"use client";

import { useEffect, useState } from "react";
import "./AdminSettings.css";

const defaultSettings = {
  siteName: "Boarding Buddy",
  supportEmail: "support@boardingbuddy.lk",
  timezone: "Asia/Colombo",
  emailNotifications: true,
  complaintAlerts: true,
  boardingAlerts: true,
  verifyBoardings: true,
  moderateReviews: true,
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/settings", {
          credentials: "same-origin",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load settings.");
        }

        if (active) {
          setSettings({
            ...defaultSettings,
            ...data.settings,
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load settings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSuccess("");
    setError("");
  }

  async function handleSave(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save settings.");
      }

      setSettings({
        ...defaultSettings,
        ...data.settings,
      });

      setSuccess("Settings saved successfully!");
    } catch (err) {
      setError(err.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  }

  function Toggle({ label, description, settingKey }) {
    return (
      <div className="setting-toggle-row">
        <div className="setting-toggle-text">
          <strong>{label}</strong>
          <p>{description}</p>
        </div>

        <button
          type="button"
          className={`setting-switch ${
            settings[settingKey] ? "is-on" : ""
          }`}
          role="switch"
          aria-checked={settings[settingKey]}
          aria-label={label}
          onClick={() =>
            updateSetting(settingKey, !settings[settingKey])
          }
          disabled={loading || saving}
        >
          <span />
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <main className="admin-settings-page">
        <p>Loading admin settings...</p>
      </main>
    );
  }

  return (
    <main className="admin-settings-page">
      <header className="settings-header">
        <div>
          <a href="/admin" className="settings-back">
            &larr; Back to Dashboard
          </a>
          <h1>Admin Settings</h1>
          <p>Configure your Boarding Buddy platform.</p>
        </div>
      </header>

      {error && (
        <div className="settings-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="settings-success" role="status">
          {success}
        </div>
      )}

      <form onSubmit={handleSave}>
        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon">⚙️</div>
            <div>
              <h2>General Settings</h2>
              <p>Configure the basic details of your platform.</p>
            </div>
          </div>

          <div className="settings-form-grid">
            <label className="settings-field">
              Site Name
              <input
                value={settings.siteName}
                onChange={(e) =>
                  updateSetting("siteName", e.target.value)
                }
                maxLength={100}
                required
              />
            </label>

            <label className="settings-field">
              Support Email
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) =>
                  updateSetting("supportEmail", e.target.value)
                }
                required
              />
            </label>

            <label className="settings-field">
              Time Zone
              <select
                value={settings.timezone}
                onChange={(e) =>
                  updateSetting("timezone", e.target.value)
                }
              >
                <option value="Asia/Colombo">
                  Sri Lanka (UTC+05:30)
                </option>
                <option value="Asia/Kolkata">
                  India (UTC+05:30)
                </option>
                <option value="UTC">UTC</option>
              </select>
            </label>
          </div>
        </section>

        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon">🔔</div>
            <div>
              <h2>Notifications</h2>
              <p>Choose your admin notification preferences.</p>
            </div>
          </div>

          <Toggle
            label="Email Notifications"
            description="Enable email notification preferences."
            settingKey="emailNotifications"
          />

          <Toggle
            label="Complaint Alerts"
            description="Enable alerts for submitted complaints."
            settingKey="complaintAlerts"
          />

          <Toggle
            label="Boarding Verification Alerts"
            description="Enable alerts for boarding verification."
            settingKey="boardingAlerts"
          />
        </section>

        <section className="settings-card">
          <div className="settings-section-heading">
            <div className="settings-icon">🛡️</div>
            <div>
              <h2>Boarding & Review Management</h2>
              <p>Configure moderation preferences.</p>
            </div>
          </div>

          <Toggle
            label="Require Boarding Verification"
            description="Set new boarding listings for admin verification."
            settingKey="verifyBoardings"
          />

          <Toggle
            label="Enable Review Moderation"
            description="Enable the review moderation preference."
            settingKey="moderateReviews"
          />
        </section>

        <div className="settings-footer">
          <a href="/admin" className="settings-cancel">
            Cancel
          </a>

          <button
            type="submit"
            className="settings-save"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </main>
  );
}