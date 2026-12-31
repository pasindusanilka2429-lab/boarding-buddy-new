"use client";

import { useCallback, useEffect, useState } from "react";

const statusLabels = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under Review",
  RESOLVED: "Resolved",
  DISMISSED: "Dismissed",
};

function ComplaintsManagement() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    underReview: 0,
    resolved: 0,
    dismissed: 0,
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadComplaints = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (filter !== "All") {
        const statusMap = {
          Pending: "PENDING",
          "Under Review": "UNDER_REVIEW",
          Resolved: "RESOLVED",
          Dismissed: "DISMISSED",
        };

        params.set("status", statusMap[filter]);
      }

      const response = await fetch(
        `/api/admin/complaints?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load complaints.");
      }

      const formattedComplaints = data.complaints.map((item) => ({
        id: item.id,
        user: item.user?.name || "Unknown User",
        email: item.user?.email || "",
        phone: item.user?.phone || "",
        category: item.category,
        date: new Date(item.createdAt).toLocaleDateString(),
        description: item.description,
        status: statusLabels[item.status] || item.status,
      }));

      setComplaints(formattedComplaints);
      setStats(data.stats);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  async function updateStatus(id, status) {
    try {
      setUpdating(true);
      setError("");

      const statusMap = {
        "Under Review": "UNDER_REVIEW",
        Resolved: "RESOLVED",
        Dismissed: "DISMISSED",
      };

      const response = await fetch("/api/admin/complaints", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          status: statusMap[status],
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update complaint.");
      }

      setSelected((current) =>
        current && current.id === id
          ? { ...current, status }
          : current
      );

      await loadComplaints();
    } catch (err) {
      setError(err.message || "Unable to update complaint.");
    } finally {
      setUpdating(false);
    }
  }

  const filteredComplaints = complaints.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      item.id.toLowerCase().includes(searchText) ||
      item.user.toLowerCase().includes(searchText) ||
      item.category.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="complaints-page">
      <a href="/admin" className="back-dashboard-link">
        ← Back to Dashboard
      </a>

      <div className="complaints-header">
        <div>
          <h1>Complaints Management</h1>
          <p>Review and manage complaints submitted by users.</p>
        </div>

        <span className="complaints-count">
          {stats.total} Total Complaints
        </span>
      </div>

      {error && (
        <p role="alert" style={{ color: "red", marginBottom: "15px" }}>
          {error}
        </p>
      )}

      <div className="complaints-stats">
        <div className="complaint-stat">
          <span>Total Complaints</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="complaint-stat">
          <span>Pending</span>
          <strong>{stats.pending}</strong>
        </div>

        <div className="complaint-stat">
          <span>Under Review</span>
          <strong>{stats.underReview}</strong>
        </div>

        <div className="complaint-stat">
          <span>Resolved</span>
          <strong>{stats.resolved}</strong>
        </div>
      </div>

      <section className="complaints-panel">
        <div className="complaints-toolbar">
          <input
            type="search"
            placeholder="Search ID, user or category..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search complaints"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Resolved">Resolved</option>
            <option value="Dismissed">Dismissed</option>
          </select>
        </div>

        <div className="complaints-table-wrapper">
          <table className="complaints-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>User</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="complaints-empty">
                    Loading complaints...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredComplaints.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.user}</td>
                      <td>{item.category}</td>
                      <td>{item.date}</td>
                      <td>
                        <span
                          className={`complaint-status status-${item.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="complaint-view-btn"
                          onClick={() => setSelected(item)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredComplaints.length === 0 && (
                    <tr>
                      <td colSpan="6" className="complaints-empty">
                        No complaints found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div
          className="complaint-modal-backdrop"
          onClick={() => !updating && setSelected(null)}
        >
          <section
            className="complaint-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="complaint-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="complaint-modal-heading">
              <h2 id="complaint-modal-title">Complaint Details</h2>

              <button
                className="complaint-close-btn"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                disabled={updating}
              >
                ×
              </button>
            </div>

            <p><strong>ID:</strong> {selected.id}</p>
            <p><strong>User:</strong> {selected.user}</p>
            <p><strong>Email:</strong> {selected.email || "Not provided"}</p>
            <p><strong>Phone:</strong> {selected.phone || "Not provided"}</p>
            <p><strong>Category:</strong> {selected.category}</p>
            <p><strong>Date:</strong> {selected.date}</p>
            <p><strong>Description:</strong> {selected.description}</p>
            <p><strong>Status:</strong> {selected.status}</p>

            <div className="complaint-modal-actions">
              <button
                className="complaint-review-btn"
                onClick={() => updateStatus(selected.id, "Under Review")}
                disabled={updating || selected.status === "Under Review"}
              >
                Mark Under Review
              </button>

              <button
                className="complaint-resolve-btn"
                onClick={() => updateStatus(selected.id, "Resolved")}
                disabled={updating || selected.status === "Resolved"}
              >
                Resolve
              </button>

              <button
                className="complaint-dismiss-btn"
                onClick={() => updateStatus(selected.id, "Dismissed")}
                disabled={updating || selected.status === "Dismissed"}
              >
                Dismiss
              </button>
            </div>

            {updating && <p>Updating complaint...</p>}
          </section>
        </div>
      )}
    </div>
  );
}

export default ComplaintsManagement;