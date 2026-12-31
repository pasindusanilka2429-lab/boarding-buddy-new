
"use client";

import { useEffect, useState } from "react";

const menuItems = [
  ["▦", "Dashboard", "/admin"],
  ["♙", "Users", "/admin/users"],
  ["⌂", "Listings", "/admin/boarding-verification"],
  ["☑", "Complaints", "/admin/complaints"],
  ["☆", "Reviews", "/admin/reviews"],
  ["▥", "System Stats", "/admin/analytics"],
];

function BoardingVerification() {
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadListings() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (filter !== "All") {
        params.set("status", filter.toUpperCase());
      }

      const response = await fetch(
        `/api/admin/boardings?${params.toString()}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load listings.");
      }

      setListings(data.boardings || []);
      setStats(
        data.stats || {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
        }
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadListings();
  }, [search, filter]);

  async function updateStatus(id, status) {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch("/api/admin/boardings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update listing.");
      }

      setMessage(data.message || "Status updated successfully.");
      setSelected(null);

      await loadListings();
    } catch (err) {
      setError(err.message || "Unable to update listing.");
    } finally {
      setSaving(false);
    }
  }

  const formatStatus = (status) => {
    if (status === "APPROVED") return "Approved";
    if (status === "REJECTED") return "Rejected";
    return "Pending";
  };

  const formatMoney = (price) =>
    Number(price || 0).toLocaleString("en-LK");

  return (
    <div className="bb-admin">
      <aside className="bb-sidebar">
        <a href="/admin" className="bb-brand">
          <span className="bb-logo">⌂</span>
          <span>
            Boarding Buddy
            <small>ADMINISTRATION</small>
          </span>
        </a>

        <p className="bb-menu-label">MAIN MENU</p>

        <nav className="bb-menu">
          {menuItems.map(([icon, label, href]) => (
            <a
              href={href}
              key={label}
              className={`bb-menu-link ${
                label === "Listings" ? "selected" : ""
              }`}
            >
              <span className="bb-menu-icon">{icon}</span>
              <span>{label}</span>
              {label === "Listings" && (
                <span className="bb-active-mark" />
              )}
            </a>
          ))}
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
            <span className="bb-header-mark">⌂</span>
            <span>
              Boarding Buddy <span className="bb-divider">/</span> Listings
            </span>
          </div>

          <div className="bb-header-right">
            <span className="bb-status">
              <i /> System Online
            </span>
            <div className="bb-header-avatar">A</div>
          </div>
        </header>

        <div className="bb-content">
          <div className="bb-page-heading">
            <div>
              <p className="bb-eyebrow">PROPERTY ADMINISTRATION</p>
              <h1>Boarding Verification</h1>
              <p className="bb-subtitle">
                Review and verify boarding listings submitted by owners.
              </p>
            </div>
          </div>

          {error && (
            <div
              style={{
                padding: "12px",
                marginBottom: "16px",
                background: "#fee2e2",
                color: "#991b1b",
                borderRadius: "8px",
              }}
            >
              {error}
            </div>
          )}

          {message && (
            <div
              style={{
                padding: "12px",
                marginBottom: "16px",
                background: "#dcfce7",
                color: "#166534",
                borderRadius: "8px",
              }}
            >
              {message}
            </div>
          )}

          <section className="bv-stats">
            <article className="bv-stat">
              <span className="bv-stat-icon">▦</span>
              <div>
                <p>Total Listings</p>
                <strong>{stats.total}</strong>
              </div>
            </article>

            <article className="bv-stat">
              <span className="bv-stat-icon pending-icon">◷</span>
              <div>
                <p>Pending Review</p>
                <strong>{stats.pending}</strong>
              </div>
            </article>

            <article className="bv-stat">
              <span className="bv-stat-icon approved-icon">✓</span>
              <div>
                <p>Approved</p>
                <strong>{stats.approved}</strong>
              </div>
            </article>

            <article className="bv-stat">
              <span className="bv-stat-icon rejected-icon">×</span>
              <div>
                <p>Rejected</p>
                <strong>{stats.rejected}</strong>
              </div>
            </article>
          </section>

          <section className="bv-panel">
            <div className="bv-panel-heading">
              <div>
                <h2>Boarding Listings</h2>
                <p>
                  Check property information and approve or reject submissions.
                </p>
              </div>

              <span className="bv-count">
                {listings.length} listings
              </span>
            </div>

            <div className="bv-toolbar">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listing, owner or location..."
                aria-label="Search boarding listings"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                aria-label="Filter status"
              >
                <option value="All">All statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="bv-table-wrap">
              <table className="bv-table">
                <thead>
                  <tr>
                    <th>BOARDING DETAILS</th>
                    <th>OWNER</th>
                    <th>LOCATION</th>
                    <th>MONTHLY RENT</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="bv-empty">
                        Loading boarding listings...
                      </td>
                    </tr>
                  ) : listings.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="bv-empty">
                        No matching boarding listings found.
                      </td>
                    </tr>
                  ) : (
                    listings.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="bv-name">{item.title}</div>
                          <div className="bv-id">
                            {item.id}
                          </div>
                        </td>

                        <td>
                          {item.owner?.name || "Unknown"}
                          <div className="bv-id">
                            {item.owner?.email || ""}
                          </div>
                        </td>

                        <td>
                          {item.address}, {item.city}
                        </td>

                        <td className="bv-rent">
                          Rs. {formatMoney(item.price)}
                        </td>

                        <td>
                          <span
                            className={`bv-badge ${formatStatus(
                              item.verificationStatus
                            ).toLowerCase()}`}
                          >
                            {formatStatus(item.verificationStatus)}
                          </span>
                        </td>

                        <td>
                          <button
                            className="bv-view"
                            onClick={() => setSelected(item)}
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="bv-footer">
              Showing {listings.length} listings
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
              >
                Reset filters
              </button>
            </div>
          </section>
        </div>
      </main>

      {selected && (
        <div
          className="bv-backdrop"
          onClick={() => !saving && setSelected(null)}
        >
          <section
            className="bv-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bv-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="bv-close"
              onClick={() => setSelected(null)}
              disabled={saving}
              aria-label="Close"
            >
              ×
            </button>

            <p className="bb-eyebrow">LISTING REVIEW</p>

            <h2 id="bv-modal-title">{selected.title}</h2>

            <p className="bv-modal-id">{selected.id}</p>

            <dl>
              <div>
                <dt>Owner</dt>
                <dd>{selected.owner?.name || "Unknown"}</dd>
              </div>

              <div>
                <dt>Owner Email</dt>
                <dd>{selected.owner?.email || "Not provided"}</dd>
              </div>

              <div>
                <dt>Owner Phone</dt>
                <dd>{selected.owner?.phone || "Not provided"}</dd>
              </div>

              <div>
                <dt>Location</dt>
                <dd>
                  {selected.address}, {selected.city}
                </dd>
              </div>

              <div>
                <dt>Description</dt>
                <dd>{selected.description}</dd>
              </div>

              <div>
                <dt>Monthly Rent</dt>
                <dd>Rs. {formatMoney(selected.price)}</dd>
              </div>

              <div>
                <dt>Current Status</dt>
                <dd>
                  {formatStatus(selected.verificationStatus)}
                </dd>
              </div>

              <div>
                <dt>Submitted</dt>
                <dd>
                  {new Date(selected.createdAt).toLocaleDateString("en-LK")}
                </dd>
              </div>
            </dl>

            {selected.rooms?.length > 0 && (
              <div style={{ marginTop: "16px" }}>
                <strong>Rooms</strong>
                {selected.rooms.map((room) => (
                  <p key={room.id}>
                    {room.name} – Capacity: {room.capacity}, Available:{" "}
                    {room.available}
                  </p>
                ))}
              </div>
            )}

            <div className="bv-modal-actions">
              <button
                className="bv-reject"
                disabled={saving}
                onClick={() => updateStatus(selected.id, "REJECTED")}
              >
                {saving ? "Saving..." : "Reject"}
              </button>

              <button
                className="bv-approve"
                disabled={saving}
                onClick={() => updateStatus(selected.id, "APPROVED")}
              >
                {saving ? "Saving..." : "Approve Listing"}
              </button>
            </div>

            <p className="bv-note">
              Changes are saved directly to the database.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

export default BoardingVerification;
