
"use client";

import { useEffect, useState } from "react";
import "./SystemAnalytics.css";

const initialStats = {
  totalUsers: 0,
  totalStudents: 0,
  totalOwners: 0,
  totalListings: 0,
  verifiedListings: 0,
  pendingListings: 0,
  rejectedListings: 0,
  activeListings: 0,
  totalBookings: 0,
  pendingBookings: 0,
  approvedBookings: 0,
  totalReviews: 0,
  totalFavorites: 0,
  totalComplaints: 0,
  pendingComplaints: 0,
  underReviewComplaints: 0,
  resolvedComplaints: 0,
  dismissedComplaints: 0,
};

function SystemAnalytics() {
  const [stats, setStats] = useState(initialStats);
  const [monthlyBookings, setMonthlyBookings] = useState([]);
  const [period, setPeriod] = useState("6 months");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/admin/analytics", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load analytics.");
        }

        if (active) {
          setStats({ ...initialStats, ...data.stats });
          setMonthlyBookings(data.monthlyBookings || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load analytics.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAnalytics();

    return () => {
      active = false;
    };
  }, []);

  const visibleBookings =
    period === "3 months"
      ? monthlyBookings.slice(-3)
      : monthlyBookings;

  const maxBookings = Math.max(
    1,
    ...visibleBookings.map((item) => item.bookings)
  );

  const verifiedPercentage =
    stats.totalListings > 0
      ? Math.round(
          (stats.verifiedListings / stats.totalListings) * 100
        )
      : 0;

  const pendingPercentage =
    stats.totalListings > 0
      ? Math.round(
          (stats.pendingListings / stats.totalListings) * 100
        )
      : 0;

  const rejectedPercentage =
    stats.totalListings > 0
      ? Math.round(
          (stats.rejectedListings / stats.totalListings) * 100
        )
      : 0;

  const boardingStats = [
    {
      label: "Verified",
      value: verifiedPercentage,
      color: "#16a34a",
      count: stats.verifiedListings,
    },
    {
      label: "Pending",
      value: pendingPercentage,
      color: "#f59e0b",
      count: stats.pendingListings,
    },
    {
      label: "Rejected",
      value: rejectedPercentage,
      color: "#ef4444",
      count: stats.rejectedListings,
    },
  ];

  const complaintStats = [
    { label: "Pending", value: stats.pendingComplaints },
    { label: "Under Review", value: stats.underReviewComplaints },
    { label: "Resolved", value: stats.resolvedComplaints },
    { label: "Dismissed", value: stats.dismissedComplaints },
  ];

  function downloadReport() {
    const rows = [
      ["Boarding Buddy - System Analytics Report"],
      ["Report Period", period],
      [],
      ["Platform Statistics", "Count"],
      ["Total Users", stats.totalUsers],
      ["Total Students", stats.totalStudents],
      ["Total Owners", stats.totalOwners],
      ["Total Boardings", stats.totalListings],
      ["Active Boardings", stats.activeListings],
      ["Verified Boardings", stats.verifiedListings],
      ["Pending Boardings", stats.pendingListings],
      ["Rejected Boardings", stats.rejectedListings],
      ["Total Bookings", stats.totalBookings],
      ["Pending Bookings", stats.pendingBookings],
      ["Approved Bookings", stats.approvedBookings],
      ["Total Reviews", stats.totalReviews],
      ["Total Favorites", stats.totalFavorites],
      ["Total Complaints", stats.totalComplaints],
      [],
      ["Monthly Bookings", "Count"],
      ...visibleBookings.map((item) => [
        `${item.month} ${item.year}`,
        item.bookings,
      ]),
      [],
      ["Complaint Status", "Count"],
      ...complaintStats.map((item) => [item.label, item.value]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "boarding-buddy-analytics.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="analytics-page">
      <a href="/admin" className="analytics-back-link">
        ← Back to Dashboard
      </a>

      <header className="analytics-header">
        <div>
          <h1>System Analytics &amp; Reports</h1>
          <p>Monitor platform performance and system activity.</p>
        </div>

        <button
          className="analytics-export-button"
          onClick={downloadReport}
          disabled={loading || !!error}
        >
          ↓ Export CSV Report
        </button>
      </header>

      <div className="analytics-period">
        <label htmlFor="analytics-period">Report period:</label>
        <select
          id="analytics-period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option>6 months</option>
          <option>3 months</option>
        </select>
      </div>

      {loading && <p>Loading analytics...</p>}

      {error && (
        <div className="analytics-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <section className="analytics-summary">
            {[
              ["Total Users", stats.totalUsers, "Registered platform users"],
              ["Total Students", stats.totalStudents, "Student accounts"],
              ["Total Owners", stats.totalOwners, "Boarding owner accounts"],
              ["Total Boardings", stats.totalListings, "All submitted listings"],
              ["Verified Boardings", stats.verifiedListings, "Approved listings"],
              ["Active Boardings", stats.activeListings, "Currently available"],
              ["Total Bookings", stats.totalBookings, "All booking requests"],
              ["Pending Bookings", stats.pendingBookings, "Awaiting owner response"],
              ["Total Complaints", stats.totalComplaints, "Submitted complaints"],
              ["Resolved Complaints", stats.resolvedComplaints, "Completed complaints"],
              ["Total Reviews", stats.totalReviews, "Student reviews"],
              ["Total Favorites", stats.totalFavorites, "Saved boardings"],
            ].map(([label, value, description]) => (
              <article className="analytics-card" key={label}>
                <span>{label}</span>
                <strong>{value.toLocaleString()}</strong>
                <small>{description}</small>
              </article>
            ))}
          </section>

          <section className="analytics-charts">
            <article className="analytics-panel">
              <h2>Monthly Booking Statistics</h2>
              <p className="analytics-muted">
                Actual bookings created by month
              </p>

              <div className="user-growth-chart">
                {visibleBookings.map((item, index) => (
                  <div
                    className="growth-column"
                    key={`${item.year}-${item.month}-${index}`}
                  >
                    <span className="growth-value">
                      {item.bookings}
                    </span>
                    <div className="growth-bar-area">
                      <div
                        className="growth-bar"
                        style={{
                          height: `${(item.bookings / maxBookings) * 100}%`,
                        }}
                        title={`${item.bookings} bookings`}
                      />
                    </div>
                    <span className="growth-month">
                      {item.month}
                    </span>
                  </div>
                ))}
              </div>

              {visibleBookings.length === 0 && (
                <p>No monthly booking data available.</p>
              )}
            </article>

            <article className="analytics-panel">
              <h2>Boarding Statistics</h2>
              <p className="analytics-muted">
                Listing verification breakdown
              </p>

              <div className="boarding-stat-list">
                {boardingStats.map((item) => (
                  <div className="boarding-stat-item" key={item.label}>
                    <div className="boarding-stat-heading">
                      <span>
                        <i style={{ background: item.color }} />
                        {item.label}
                      </span>
                      <strong>
                        {item.count} ({item.value}%)
                      </strong>
                    </div>

                    <div className="boarding-stat-track">
                      <div
                        className="boarding-stat-fill"
                        style={{
                          width: `${item.value}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="boarding-total">
                <span>Total Boardings</span>
                <strong>{stats.totalListings}</strong>
              </div>
            </article>
          </section>

          <section className="analytics-panel complaint-analytics">
            <h2>Complaints Summary</h2>
            <p className="analytics-muted">
              Current complaint status breakdown
            </p>

            <div className="complaint-analytics-grid">
              {complaintStats.map((item) => (
                <div
                  className="complaint-analytics-item"
                  key={item.label}
                >
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
          </section>

          <p className="analytics-disclaimer">
            Statistics are loaded from the Boarding Buddy database.
          </p>
        </>
      )}
    </main>
  );
}

export default SystemAnalytics;
