
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const navItems = [
  ["▦", "Dashboard", "/admin"],
  ["♙", "Users", "/admin/users"],
  ["⌂", "Listings", "/admin/boarding-verification"],
  ["☑", "Complaints", "/admin/complaints"],
  ["☆", "Reviews", "/admin/reviews"],
  ["▥", "System Stats", "/admin/analytics"],
  ["⚙", "Settings", "/admin/settings"],
];

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalUsers, setTotalUsers] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (search.trim()) params.set("search", search.trim());
        if (roleFilter !== "All") params.set("role", roleFilter);

        const response = await fetch(
          `/api/admin/users?${params.toString()}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load users");
        }

        if (active) {
          setUsers(data.users || []);
          setTotalUsers(data.pagination?.totalUsers || 0);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUsers();

    return () => {
      active = false;
    };
  }, [search, roleFilter]);

  const students = users.filter((user) => user.role === "STUDENT").length;
  const owners = users.filter((user) => user.role === "OWNER").length;
  const admins = users.filter((user) => user.role === "ADMIN").length;

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-GB");
  }

  function roleLabel(role) {
    return {
      STUDENT: "Student",
      OWNER: "Boarding Owner",
      ADMIN: "Administrator",
    }[role] || role;
  }

  return (
    <div className="bb-admin">
      <aside className="bb-sidebar">
        <Link href="/admin" className="bb-brand">
          <span className="bb-logo">⌂</span>
          <span>Boarding Buddy<small>ADMINISTRATION</small></span>
        </Link>

        <p className="bb-menu-label">MAIN MENU</p>

        <nav className="bb-menu">
          {navItems.map(([icon, label, href]) => (
            <Link
              href={href}
              key={label}
              className={`bb-menu-link ${label === "Users" ? "selected" : ""}`}
              aria-current={label === "Users" ? "page" : undefined}
            >
              <span className="bb-menu-icon">{icon}</span>
              <span>{label}</span>
              {label === "Users" && <span className="bb-active-mark" />}
            </Link>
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
            <span>Boarding Buddy <span className="bb-divider">/</span> Users</span>
          </div>

          <div className="bb-header-right">
            <span className="bb-status"><i /> System Online</span>
            <div className="bb-header-avatar">A</div>
          </div>
        </header>

        <div className="bb-content">
          <div className="bb-page-heading">
            <div>
              <p className="bb-eyebrow">USER ADMINISTRATION</p>
              <h1>User Management</h1>
              <p className="bb-subtitle">
                View and search registered Boarding Buddy accounts.
              </p>
            </div>

            <button
              className="bb-report-button"
              type="button"
              onClick={() => window.print()}
            >
              ↓ &nbsp; Print User List
            </button>
          </div>

          <section className="um-summary">
            <article className="um-summary-card">
              <span className="um-summary-icon">♙</span>
              <div><p>Total Users</p><strong>{totalUsers}</strong></div>
            </article>

            <article className="um-summary-card">
              <span className="um-summary-icon um-green">✓</span>
              <div><p>Students (shown)</p><strong>{students}</strong></div>
            </article>

            <article className="um-summary-card">
              <span className="um-summary-icon um-purple">⌂</span>
              <div><p>Owners (shown)</p><strong>{owners}</strong></div>
            </article>

            <article className="um-summary-card">
              <span className="um-summary-icon um-red">A</span>
              <div><p>Admins (shown)</p><strong>{admins}</strong></div>
            </article>
          </section>

          <section className="um-table-panel">
            <div className="um-table-heading">
              <div>
                <h2>All Users</h2>
                <p>Registered students, boarding owners and administrators</p>
              </div>
              <span className="um-count">{users.length} users</span>
            </div>

            <div className="um-toolbar">
              <label className="um-search">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email..."
                  aria-label="Search users"
                />
              </label>

              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                aria-label="Filter by role"
              >
                <option value="All">All roles</option>
                <option value="STUDENT">Student</option>
                <option value="OWNER">Boarding Owner</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>

            {loading && <p className="um-empty">Loading users...</p>}

            {!loading && error && (
              <p className="um-empty">{error}</p>
            )}

            {!loading && !error && (
              <div className="um-table-scroll">
                <table className="um-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>User ID</th>
                      <th>Role</th>
                      <th>Joined Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="um-person">
                            <span className="um-person-avatar">
                              {user.name
                                .split(" ")
                                .map((part) => part[0])
                                .slice(0, 2)
                                .join("")}
                            </span>
                            <span>
                              <strong>{user.name}</strong>
                              <small>{user.email}</small>
                            </span>
                          </div>
                        </td>

                        <td className="um-id">{user.id}</td>

                        <td>
                          <span className={`um-role ${user.role.toLowerCase()}`}>
                            {roleLabel(user.role)}
                          </span>
                        </td>

                        <td className="um-date">
                          {formatDate(user.createdAt)}
                        </td>

                        <td>
                          <button
                            className="um-action"
                            type="button"
                            onClick={() => setSelectedUser(user)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}

                    {users.length === 0 && (
                      <tr>
                        <td colSpan={5} className="um-empty">
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="um-table-footer">
              <span>Showing {users.length} of {totalUsers} matching users</span>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRoleFilter("All");
                }}
              >
                Reset filters
              </button>
            </div>
          </section>
        </div>
      </main>

      {selectedUser && (
        <div
          className="um-modal-backdrop"
          onClick={() => setSelectedUser(null)}
        >
          <section
            className="um-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="um-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="um-modal-close"
              type="button"
              onClick={() => setSelectedUser(null)}
              aria-label="Close"
            >
              ×
            </button>

            <p className="bb-eyebrow">USER DETAILS</p>
            <h2 id="um-modal-title">{selectedUser.name}</h2>
            <p className="um-modal-email">{selectedUser.email}</p>

            <dl>
              <div><dt>User ID</dt><dd>{selectedUser.id}</dd></div>
              <div><dt>Role</dt><dd>{roleLabel(selectedUser.role)}</dd></div>
              <div><dt>Phone</dt><dd>{selectedUser.phone || "Not provided"}</dd></div>
              <div><dt>Joined</dt><dd>{formatDate(selectedUser.createdAt)}</dd></div>
            </dl>

            <p className="um-demo-note">
              User information loaded from the database.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
