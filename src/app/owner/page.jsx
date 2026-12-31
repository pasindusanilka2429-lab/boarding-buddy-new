
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./owner.module.css";

const emptyForm = {
  title: "",
  description: "",
  address: "",
  city: "",
  price: "",
  imageUrl: "",
};

export default function OwnerDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [boardings, setBoardings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [bookingActionId, setBookingActionId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);

  async function loadBookings() {
    const response = await fetch("/api/owner/bookings");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not load booking requests.");
    }

    setBookings(data.bookings || []);
  }

  useEffect(() => {
    async function loadDashboard() {
      try {
        const authResponse = await fetch("/api/auth/me");
        const authData = await authResponse.json();

        if (
          !authResponse.ok ||
          !authData.authenticated ||
          !authData.user
        ) {
          router.replace("/login");
          return;
        }

        if (authData.user.role !== "OWNER") {
          router.replace(
            authData.user.role === "STUDENT" ? "/student" : "/admin"
          );
          return;
        }

        setUser(authData.user);

        const [boardingResponse, bookingResponse] = await Promise.all([
          fetch("/api/owner/boardings"),
          fetch("/api/owner/bookings"),
        ]);

        const boardingData = await boardingResponse.json();
        const bookingData = await bookingResponse.json();

        if (!boardingResponse.ok) {
          throw new Error(
            boardingData.message || "Could not load boardings."
          );
        }

        if (!bookingResponse.ok) {
          throw new Error(
            bookingData.message || "Could not load booking requests."
          );
        }

        setBoardings(boardingData.boardings || []);
        setBookings(bookingData.bookings || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.price
    ) {
      setError("Please complete all required fields.");
      return;
    }

    setSaving(true);

    try {
      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing
          ? `/api/owner/boardings/${editingId}`
          : "/api/owner/boardings",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save boarding.");
      }

      if (isEditing) {
        setBoardings((previous) =>
          previous.map((item) =>
            item.id === editingId ? { ...item, ...data.boarding } : item
          )
        );

        setSuccess("Boarding updated successfully!");
      } else {
        setBoardings((previous) => [data.boarding, ...previous]);
        setSuccess("Boarding added successfully!");
      }

      resetForm();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(boarding) {
    setError("");
    setSuccess("");
    setEditingId(boarding.id);

    setForm({
      title: boarding.title,
      description: boarding.description,
      address: boarding.address,
      city: boarding.city,
      price: String(boarding.price),
      imageUrl: boarding.imageUrl || "",
    });

    document.getElementById("add-boarding")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  async function handleAvailability(boarding) {
    setError("");
    setSuccess("");
    setActionId(boarding.id);

    try {
      const response = await fetch(
        `/api/owner/boardings/${boarding.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            available: !boarding.available,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update availability.");
      }

      setBoardings((previous) =>
        previous.map((item) =>
          item.id === boarding.id
            ? { ...item, ...data.boarding }
            : item
        )
      );

      setSuccess(
        `Boarding marked as ${
          data.boarding.available ? "Available" : "Unavailable"
        }.`
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(boarding) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${boarding.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setActionId(boarding.id);

    try {
      const response = await fetch(
        `/api/owner/boardings/${boarding.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete boarding.");
      }

      setBoardings((previous) =>
        previous.filter((item) => item.id !== boarding.id)
      );

      if (editingId === boarding.id) {
        resetForm();
      }

      setSuccess("Boarding deleted successfully!");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionId(null);
    }
  }

  async function handleBookingDecision(booking, status) {
    const action = status === "APPROVED" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this booking request?`
    );

    if (!confirmed) return;

    setBookingError("");
    setBookingSuccess("");
    setBookingActionId(booking.id);

    try {
      const response = await fetch(
        `/api/owner/bookings/${booking.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update booking.");
      }

      setBookings((previous) =>
        previous.map((item) =>
          item.id === booking.id
            ? { ...item, status: data.booking.status }
            : item
        )
      );

      setBookingSuccess(data.message || `Booking ${action}d successfully.`);
    } catch (err) {
      setBookingError(err.message || "Something went wrong.");
    } finally {
      setBookingActionId(null);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err.message || "Logout failed.");
    }
  }

  if (loading) {
    return <div className={styles.dashboard}>Loading dashboard...</div>;
  }

  if (!user) return null;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING"
  );

  return (
    <div className={styles.dashboard}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <h2>Boarding Buddy</h2>
          <p>OWNER PANEL</p>
        </div>

        <nav className={styles.nav}>
          <Link href="/owner">Dashboard</Link>
          <a href="#booking-requests">
            Booking Requests ({pendingBookings.length})
          </a>
          <a href="#add-boarding">Add Boarding</a>
          <a href="#my-boardings">My Boardings</a>
        </nav>

        <button
          className={styles.logoutButton}
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <h2>Owner Dashboard</h2>
          <div className={styles.profile}>
            <span>{user.name}</span>
          </div>
        </header>

        <section className={styles.welcome}>
          <h1>Welcome, {user.name}!</h1>
          <p>Manage your boarding places with Boarding Buddy.</p>
        </section>

        <section className={styles.stats}>
          <div>
            <h3>{boardings.length}</h3>
            <p>Total Boardings</p>
          </div>

          <div>
            <h3>
              {boardings.filter((item) => item.available).length}
            </h3>
            <p>Available Boardings</p>
          </div>

          <div>
            <h3>{pendingBookings.length}</h3>
            <p>Pending Requests</p>
          </div>

          <div>
            <h3>{bookings.filter((item) => item.status === "APPROVED").length}</h3>
            <p>Approved Bookings</p>
          </div>
        </section>

        <section
          className={styles.formSection}
          id="booking-requests"
        >
          <h2>Student Booking Requests</h2>
          <p>Review and manage booking requests for your boarding places.</p>

          {bookingError && (
            <p className={styles.error}>{bookingError}</p>
          )}

          {bookingSuccess && (
            <p className={styles.success}>{bookingSuccess}</p>
          )}

          {bookings.length === 0 ? (
            <p>No booking requests received yet.</p>
          ) : (
            <div className={styles.boardingList}>
              {bookings.map((booking) => (
                <article
                  className={styles.boardingCard}
                  key={booking.id}
                >
                  <h3>{booking.boarding?.title || "Boarding"}</h3>

                  <p>
                    <strong>Student:</strong>{" "}
                    {booking.user?.name || "Not available"}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {booking.user?.email || "Not available"}
                  </p>

                  <p>
                    <strong>Phone:</strong>{" "}
                    {booking.user?.phone || "Not provided"}
                  </p>

                  <p>
                    <strong>Location:</strong>{" "}
                    {booking.boarding?.address},{" "}
                    {booking.boarding?.city}
                  </p>

                  <p>
                    <strong>Monthly Price:</strong> LKR{" "}
                    {Number(booking.boarding?.price || 0).toLocaleString()}
                  </p>

                  <p>
                    <strong>Requested:</strong>{" "}
                    {new Date(booking.createdAt).toLocaleString()}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    <span>{booking.status}</span>
                  </p>

                  {booking.status === "PENDING" && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          handleBookingDecision(booking, "APPROVED")
                        }
                        disabled={bookingActionId === booking.id}
                      >
                        {bookingActionId === booking.id
                          ? "Please wait..."
                          : "Approve"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleBookingDecision(booking, "REJECTED")
                        }
                        disabled={bookingActionId === booking.id}
                      >
                        {bookingActionId === booking.id
                          ? "Please wait..."
                          : "Reject"}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section
          className={styles.formSection}
          id="add-boarding"
        >
          <h2>{editingId ? "Edit Boarding" : "Add New Boarding"}</h2>

          {error && <p className={styles.error}>{error}</p>}
          {success && <p className={styles.success}>{success}</p>}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <input
                className={styles.inputs}
                type="text"
                name="title"
                placeholder="Boarding Title"
                value={form.title}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={150}
              />

              <input
                className={styles.inputs}
                type="text"
                name="city"
                placeholder="City"
                value={form.city}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={100}
              />

              <input
                className={styles.inputs}
                type="text"
                name="address"
                placeholder="Full Address"
                value={form.address}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={250}
              />

              <input
                className={styles.inputs}
                type="number"
                name="price"
                placeholder="Monthly Price (LKR)"
                value={form.price}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
              />

              <input
                className={styles.inputs}
                type="url"
                name="imageUrl"
                placeholder="Image URL (Optional)"
                value={form.imageUrl}
                onChange={handleChange}
              />
            </div>

            <textarea
              className={styles.inputs}
              name="description"
              placeholder="Boarding Description"
              value={form.description}
              onChange={handleChange}
              required
              minLength={10}
              maxLength={3000}
              rows={5}
            />

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Boarding"
                  : "Add Boarding"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel Edit
              </button>
            )}
          </form>
        </section>

        <section
          className={styles.boardingList}
          id="my-boardings"
        >
          <h2>My Boarding Places</h2>

          {boardings.length === 0 ? (
            <p>You haven't added any boarding places yet.</p>
          ) : (
            <div>
              {boardings.map((boarding) => (
                <article
                  className={styles.boardingCard}
                  key={boarding.id}
                >
                  {boarding.imageUrl && (
                    <img
                      src={boarding.imageUrl}
                      alt={boarding.title}
                    />
                  )}

                  <h3>{boarding.title}</h3>

                  <p>
                    {boarding.address}, {boarding.city}
                  </p>

                  <p>
                    Monthly Price: LKR{" "}
                    {Number(boarding.price).toLocaleString()}
                  </p>

                  <p>
                    Status:{" "}
                    {boarding.available ? "Available" : "Unavailable"}
                  </p>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleEdit(boarding)}
                      disabled={actionId === boarding.id || saving}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAvailability(boarding)}
                      disabled={actionId === boarding.id}
                    >
                      {actionId === boarding.id
                        ? "Please wait..."
                        : boarding.available
                          ? "Mark Unavailable"
                          : "Mark Available"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(boarding)}
                      disabled={actionId === boarding.id}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
