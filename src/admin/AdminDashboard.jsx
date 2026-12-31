
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

const menu = [
  ["▦", "Dashboard", "/admin"],
  ["♙", "Users", "/admin/users"],
  ["▤", "Listings", "/admin/boarding-verification"],
  ["⚑", "Complaints", "/admin/complaints"],
  ["☆", "Reviews", "/admin/reviews"],
  ["▥", "System Stats", "/admin/analytics"],
  ["⚙", "Settings", "/admin/settings"],
  ["♙", "My Profile", "/admin/profile"],
];

const initialStats = [
  { label: "Total Users", key: "totalUsers", icon: "♙", color: "blue" },
  { label: "Total Listings", key: "totalListings", icon: "▤", color: "teal" },
  { label: "Active Listings", key: "activeListings", icon: "✓", color: "green" },
  { label: "Total Bookings", key: "totalBookings", icon: "▣", color: "red" },
];

function AdminDashboard() {
  const pathname = usePathname();
  const router = useRouter();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAnalytics() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/admin/analytics", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load statistics");
        }

        if (!cancelled) {
          setStats(data.stats);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load dashboard statistics");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
      }

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err.message || "Unable to logout.");
      setLoggingOut(false);
    }
  }

  return (
    <div className="bb-admin">
      <aside className="bb-sidebar">
        <Link href="/admin" className="bb-brand">
          <span className="bb-logo">▤</span>
          <span>
            Boarding Buddy
            <small>ADMINISTRATION</small>
          </span>
        </Link>

        <p className="bb-menu-label">MAIN MENU</p>

        <nav className="bb-menu">
          {menu.map(([icon, label, href]) => {
            const isActive =
              pathname === href ||
              (href === "/admin/boarding-verification" &&
                pathname.startsWith("/admin/boarding-verification/"));

            return (
              <Link
                href={href}
                key={label}
                className={`bb-menu-link ${isActive ? "selected" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="bb-menu-icon">{icon}</span>
                <span>{label}</span>
                {isActive && <span className="bb-active-mark" />}
              </Link>
            );
          })}
        </nav>

        <div className="bb-sidebar-bottom">
          <div className="bb-admin-avatar">A</div>
          <div className="bb-admin-user">
            <strong>Administrator</strong>
            <small>System Admin</small>
          </div>
          <span className="bb-online" />
        </div>
      </aside>

      <main className="bb-main">
        <header className="bb-header">
          <div className="bb-header-title">
            <span className="bb-header-mark">▤</span>
            <span>
              Boarding Buddy <span className="bb-divider">/</span> Dashboard
            </span>
          </div>

          <div className="bb-header-right">
            <span className="bb-status">
              <i /> System Online
            </span>

            <div className="bb-header-avatar">A</div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              style={{
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px",
                background: "#dc3545",
                color: "#ffffff",
                fontWeight: "600",
                cursor: loggingOut ? "not-allowed" : "pointer",
                opacity: loggingOut ? 0.6 : 1,
              }}
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </header>

        <div className="bb-content">
          <div className="bb-page-heading">
            <div>
              <p className="bb-eyebrow">ADMINISTRATION</p>
              <h1>System Overview</h1>
              <p className="bb-subtitle">
                Monitor users, boarding listings and platform activity.
              </p>
            </div>

            <button
              className="bb-report-button"
              type="button"
              onClick={() => window.print()}
            >
              ↓ &nbsp; Export Report
            </button>
          </div>

          {error && (
            <div role="alert" style={{ color: "#c0392b", marginBottom: 16 }}>
              {error}
            </div>
          )}

          <section className="bb-stats">
            {initialStats.map((item) => (
              <article className="bb-stat-card" key={item.key}>
                <div className="bb-stat-top">
                  <span>{item.label}</span>
                  <span className={`bb-stat-icon ${item.color}`}>
                    {item.icon}
                  </span>
                </div>

                <h2>
                  {loading ? "..." : (stats?.[item.key] ?? 0).toLocaleString()}
                </h2>

                <div className="bb-stat-bottom">
                  <span className="bb-stat-dot" />
                  <span>
                    {loading
                      ? "Loading..."
                      : error
                        ? "Unavailable"
                        : "Live database data"}
                  </span>
                </div>
              </article>
            ))}
          </section>

          <section className="bb-dashboard-panels">
            <article className="bb-panel bb-growth-panel">
              <div className="bb-panel-heading">
                <div>
                  <h2>Platform Statistics</h2>
                  <p>Current database overview</p>
                </div>
              </div>

              <div className="bb-chart-summary">
                <strong>
                  {loading ? "..." : (stats?.totalUsers ?? 0).toLocaleString()}
                </strong>
                <span>Total registered users</span>
              </div>

              <div style={{ display: "grid", gap: 16, padding: "12px 0" }}>
                <div>
                  <strong>Students</strong>
                  <span style={{ float: "right" }}>
                    {loading ? "..." : stats?.totalStudents ?? 0}
                  </span>
                </div>

                <div>
                  <strong>Boarding Owners</strong>
                  <span style={{ float: "right" }}>
                    {loading ? "..." : stats?.totalOwners ?? 0}
                  </span>
                </div>

                <div>
                  <strong>Pending Bookings</strong>
                  <span style={{ float: "right" }}>
                    {loading ? "..." : stats?.pendingBookings ?? 0}
                  </span>
                </div>

                <div>
                  <strong>Approved Bookings</strong>
                  <span style={{ float: "right" }}>
                    {loading ? "..." : stats?.approvedBookings ?? 0}
                  </span>
                </div>

                <div>
                  <strong>Total Reviews</strong>
                  <span style={{ float: "right" }}>
                    {loading ? "..." : stats?.totalReviews ?? 0}
                  </span>
                </div>

                <div>
                  <strong>Total Favorites</strong>
                  <span style={{ float: "right" }}>
                    {loading ? "..." : stats?.totalFavorites ?? 0}
                  </span>
                </div>
              </div>

              <p className="bb-chart-note">
                Statistics are retrieved from the application database.
              </p>
            </article>

            <article className="bb-panel bb-complaints-panel">
              <div className="bb-panel-heading">
                <div>
                  <h2>Booking Overview</h2>
                  <p>Current booking activity</p>
                </div>

                <Link className="bb-view-all" href="/admin/analytics">
                  View Stats →
                </Link>
              </div>

              <div className="bb-complaint-list">
                <div className="bb-complaint">
                  <div className="bb-complaint-avatar avatar-0">P</div>
                  <div className="bb-complaint-info">
                    <strong>Pending Bookings</strong>
                    <p>Waiting for owner response</p>
                    <small>Current database count</small>
                  </div>
                  <span className="bb-complaint-badge badge-1">
                    {loading ? "..." : stats?.pendingBookings ?? 0}
                  </span>
                </div>

                <div className="bb-complaint">
                  <div className="bb-complaint-avatar avatar-1">A</div>
                  <div className="bb-complaint-info">
                    <strong>Approved Bookings</strong>
                    <p>Accepted by boarding owners</p>
                    <small>Current database count</small>
                  </div>
                  <span className="bb-complaint-badge badge-0">
                    {loading ? "..." : stats?.approvedBookings ?? 0}
                  </span>
                </div>

                <div className="bb-complaint">
                  <div className="bb-complaint-avatar avatar-2">R</div>
                  <div className="bb-complaint-info">
                    <strong>Total Reviews</strong>
                    <p>Reviews submitted by students</p>
                    <small>Current database count</small>
                  </div>
                  <span className="bb-complaint-badge badge-2">
                    {loading ? "..." : stats?.totalReviews ?? 0}
                  </span>
                </div>
              </div>

              <Link className="bb-all-complaints" href="/admin/analytics">
                View System Statistics <span>→</span>
              </Link>
            </article>
          </section>

          <footer className="bb-footer">
            <span>© Boarding Buddy · Administration Panel</span>
            <span>Connecting Students & Boarding Owners</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
