
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import styles from "./student.module.css";

export default function StudentDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const [boardings, setBoardings] = useState([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingInProgress, setBookingInProgress] = useState("");

  // Complaint states
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const [complaintCategory, setComplaintCategory] = useState("OTHER");
  const [complaintDescription, setComplaintDescription] = useState("");
  const [complaintSubmitting, setComplaintSubmitting] = useState(false);
  const [complaintMessage, setComplaintMessage] = useState("");
  const [complaintError, setComplaintError] = useState("");

  // Load authenticated student
  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.authenticated) {
          router.replace("/login");
          return;
        }

        if (data.user.role !== "STUDENT") {
          router.replace("/login");
          return;
        }

        setUser(data.user);
      } catch {
        setError("Unable to load your profile. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [router]);

  // Load boarding search results
  useEffect(() => {
    if (!user) return;

    const controller = new AbortController();

    async function loadBoardings() {
      try {
        setSearchLoading(true);
        setSearchError("");

        const params = new URLSearchParams();

        if (search.trim()) params.set("search", search.trim());
        if (city.trim()) params.set("city", city.trim());
        if (minPrice !== "") params.set("minPrice", minPrice);
        if (maxPrice !== "") params.set("maxPrice", maxPrice);

        params.set("sort", sort);

        const response = await fetch(
          `/api/boardings?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load boardings.");
        }

        setBoardings(data.boardings);
      } catch (err) {
        if (err.name !== "AbortError") {
          setSearchError("Unable to load boarding results. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }

    const timer = setTimeout(loadBoardings, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [user, search, city, minPrice, maxPrice, sort]);

  // Load student's bookings
  const loadBookings = useCallback(async () => {
    try {
      setBookingsLoading(true);
      setBookingError("");

      const response = await fetch("/api/student/bookings", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load bookings.");
      }

      setBookings(data.bookings || []);
    } catch {
      setBookingError("Unable to load your bookings. Please try again.");
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadBookings();
  }, [user, loadBookings]);

  // Load student's complaints
  const loadComplaints = useCallback(async () => {
    try {
      setComplaintsLoading(true);
      setComplaintError("");

      const response = await fetch("/api/student/complaints", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load complaints.");
      }

      setComplaints(data.complaints || []);
    } catch {
      setComplaintError("Unable to load your complaints. Please try again.");
    } finally {
      setComplaintsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadComplaints();
  }, [user, loadComplaints]);

  // Submit a booking request
  async function handleBooking(boardingId) {
    const boarding = boardings.find((item) => item.id === boardingId);

    if (!boarding) return;

    const alreadyBooked = bookings.some(
      (booking) =>
        booking.boardingId === boardingId &&
        ["PENDING", "APPROVED"].includes(booking.status)
    );

    if (alreadyBooked) {
      setBookingMessage("You already have an active booking for this boarding.");
      return;
    }

    const confirmed = window.confirm(
      `Do you want to send a booking request for "${boarding.title}"?`
    );

    if (!confirmed) return;

    try {
      setBookingInProgress(boardingId);
      setBookingMessage("");
      setBookingError("");

      const response = await fetch("/api/student/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ boardingId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit booking.");
      }

      setBookingMessage("Your booking request was submitted successfully!");
      await loadBookings();
    } catch (err) {
      setBookingError(err.message || "Unable to submit booking.");
      await loadBookings();
    } finally {
      setBookingInProgress("");
    }
  }

  // Submit a complaint
  async function handleComplaintSubmit(e) {
    e.preventDefault();

    if (complaintDescription.trim().length < 10) {
      setComplaintError("Please enter at least 10 characters.");
      return;
    }

    try {
      setComplaintSubmitting(true);
      setComplaintError("");
      setComplaintMessage("");

      const response = await fetch("/api/student/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          category: complaintCategory,
          description: complaintDescription.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit complaint.");
      }

      setComplaintMessage("Your complaint was submitted successfully!");
      setComplaintDescription("");
      setComplaintCategory("OTHER");

      await loadComplaints();
    } catch (err) {
      setComplaintError(err.message || "Unable to submit complaint.");
    } finally {
      setComplaintSubmitting(false);
    }
  }

  // Logout
  async function handleLogout() {
    try {
      setLoggingOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error("Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Logout failed. Please try again.");
      setLoggingOut(false);
    }
  }

  function formatStatus(status) {
    const labels = {
      PENDING: "Pending",
      APPROVED: "Approved",
      REJECTED: "Rejected",
      CANCELLED: "Cancelled",
    };

    return labels[status] || status;
  }

  function formatComplaintStatus(status) {
    const labels = {
      PENDING: "Pending",
      UNDER_REVIEW: "Under Review",
      RESOLVED: "Resolved",
      DISMISSED: "Dismissed",
    };

    return labels[status] || status;
  }

  function formatComplaintCategory(category) {
    const labels = {
      PAYMENT: "Payment Issue",
      BOARDING_QUALITY: "Boarding Quality",
      OWNER_BEHAVIOUR: "Owner Behaviour",
      FAKE_LISTING: "Fake Listing",
      OTHER: "Other",
    };

    return labels[category] || category;
  }

  if (loading) {
    return (
      <main className={styles.statusMessage}>
        <p>Loading dashboard...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.statusMessage}>
        <p>{error}</p>
      </main>
    );
  }

  if (!user) return null;

  const initial = user.name?.trim()?.charAt(0).toUpperCase() || "S";

  return (
    <div className={styles.dashboard}>
      <aside className={styles.sidebar}>
        <h1 className={styles.logo}>
          Boarding <span>Buddy</span>
        </h1>

        <p className={styles.navTitle}>MENU</p>

        <nav className={styles.nav}>
          <a href="#dashboard" className={`${styles.navItem} ${styles.active}`}>
            Dashboard
          </a>
          <a href="#find-boarding" className={styles.navItem}>
            Find Boarding
          </a>
          <a href="#my-bookings" className={styles.navItem}>
            My Bookings
          </a>
          <a href="#my-complaints" className={styles.navItem}>
            My Complaints
          </a>
        </nav>

        <div className={styles.sidebarBottom}>
          <button
            type="button"
            className={styles.logoutButton}
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <main className={styles.main} id="dashboard">
        <header className={styles.topbar}>
          <div>
            <p className={styles.pageLabel}>STUDENT PORTAL</p>
            <h2 className={styles.pageTitle}>Dashboard</h2>
          </div>

          <div className={styles.profileArea}>
            <div className={styles.avatar}>{initial}</div>
            <div>
              <div className={styles.profileName}>{user.name}</div>
              <div className={styles.profileRole}>Student</div>
            </div>
          </div>
        </header>

        <section className={styles.welcome}>
          <h2>Hi {user.name}!</h2>
          <p>
            Find your ideal boarding near your university.
            Your perfect student accommodation starts here!
          </p>
        </section>

        {bookingMessage && (
          <div className={styles.resultsInfo} role="status">
            {bookingMessage}
          </div>
        )}

        {bookingError && (
          <div className={styles.noResults} role="alert">
            {bookingError}
          </div>
        )}

        {/* Find Boarding */}
        <section className={styles.searchSection} id="find-boarding">
          <h3>Find Your Boarding</h3>

          <div className={styles.filterGrid}>
            <div className={styles.filterGroup}>
              <label htmlFor="boarding-search">Search</label>
              <input
                id="boarding-search"
                className={styles.filterInput}
                type="search"
                placeholder="Boarding or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="boarding-city">City</label>
              <input
                id="boarding-city"
                className={styles.filterInput}
                type="text"
                placeholder="Enter city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="boarding-sort">Sort by</label>
              <select
                id="boarding-sort"
                className={styles.filterSelect}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="min-price">Minimum Budget (LKR)</label>
              <input
                id="min-price"
                className={styles.filterInput}
                type="number"
                min="0"
                placeholder="Minimum price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="max-price">Maximum Budget (LKR)</label>
              <input
                id="max-price"
                className={styles.filterInput}
                type="number"
                min="0"
                placeholder="Maximum price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Available Boardings */}
        <section>
          <div className={styles.sectionHeader}>
            <h3>Available Boardings</h3>
            <span>
              {searchLoading ? "Searching..." : `${boardings.length} results`}
            </span>
          </div>

          {searchError ? (
            <div className={styles.noResults}>{searchError}</div>
          ) : searchLoading && boardings.length === 0 ? (
            <div className={styles.noResults}>Loading boardings...</div>
          ) : boardings.length === 0 ? (
            <div className={styles.noResults}>
              No available boardings found. Try changing your search filters.
            </div>
          ) : (
            <div className={styles.recommendations}>
              {boardings.map((boarding) => {
                const alreadyBooked = bookings.some(
                  (booking) =>
                    booking.boardingId === boarding.id &&
                    ["PENDING", "APPROVED"].includes(booking.status)
                );

                return (
                  <article key={boarding.id} className={styles.boardingCard}>
                    {boarding.imageUrl ? (
                      <img
                        src={boarding.imageUrl}
                        alt={boarding.title}
                        className={styles.cardImage}
                      />
                    ) : (
                      <div className={styles.cardImage}>Boarding</div>
                    )}

                    <h4>{boarding.title}</h4>

                    <p className={styles.cardLocation}>
                      {boarding.address}, {boarding.city}
                    </p>

                    <div className={styles.cardFooter}>
                      <span className={styles.price}>
                        LKR {Number(boarding.price).toLocaleString()}
                      </span>
                    </div>

                    <p className={styles.sampleLabel}>
                      {boarding.rooms?.length || 0} room types available
                    </p>

                    <button
                      type="button"
                      className={styles.searchButton}
                      disabled={alreadyBooked || bookingInProgress === boarding.id}
                      onClick={() => handleBooking(boarding.id)}
                    >
                      {bookingInProgress === boarding.id
                        ? "Submitting..."
                        : alreadyBooked
                          ? "Already Requested"
                          : "Book Now"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* My Bookings */}
        <section id="my-bookings" style={{ marginTop: "40px" }}>
          <div className={styles.sectionHeader}>
            <h3>My Bookings</h3>

            <button
              type="button"
              className={styles.searchButton}
              onClick={loadBookings}
              disabled={bookingsLoading}
            >
              {bookingsLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {bookingError ? (
            <div className={styles.noResults}>{bookingError}</div>
          ) : bookingsLoading && bookings.length === 0 ? (
            <div className={styles.noResults}>Loading bookings...</div>
          ) : bookings.length === 0 ? (
            <div className={styles.noResults}>
              You have not made any booking requests yet.
            </div>
          ) : (
            <div className={styles.recommendations}>
              {bookings.map((booking) => (
                <article key={booking.id} className={styles.boardingCard}>
                  <h4>{booking.boarding?.title || "Boarding"}</h4>

                  <p className={styles.cardLocation}>
                    {booking.boarding?.address || ""}
                    {booking.boarding?.city ? `, ${booking.boarding.city}` : ""}
                  </p>

                  <p className={styles.price}>
                    LKR {Number(booking.boarding?.price || 0).toLocaleString()}
                  </p>

                  <p className={styles.sampleLabel}>
                    Requested: {new Date(booking.createdAt).toLocaleDateString()}
                  </p>

                  <p>
                    Status: <strong>{formatStatus(booking.status)}</strong>
                  </p>

                  {booking.message && (
                    <p className={styles.cardLocation}>
                      Message: {booking.message}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Submit Complaint */}
        <section id="my-complaints" className={styles.complaintSection}>
          <div className={styles.sectionHeader}>
            <h3>Submit a Complaint</h3>
          </div>

          <p className={styles.complaintDescription}>
            If you experience an issue with a boarding or service, let our
            administration team know.
          </p>

          {complaintMessage && (
            <div className={styles.complaintSuccess} role="status">
              {complaintMessage}
            </div>
          )}

          {complaintError && (
            <div className={styles.noResults} role="alert">
              {complaintError}
            </div>
          )}

          <form
            className={styles.complaintForm}
            onSubmit={handleComplaintSubmit}
          >
            <div className={styles.filterGroup}>
              <label htmlFor="complaint-category">Complaint Category</label>
              <select
                id="complaint-category"
                className={styles.filterSelect}
                value={complaintCategory}
                onChange={(e) => setComplaintCategory(e.target.value)}
                required
              >
                <option value="PAYMENT">Payment Issue</option>
                <option value="BOARDING_QUALITY">Boarding Quality</option>
                <option value="OWNER_BEHAVIOUR">Owner Behaviour</option>
                <option value="FAKE_LISTING">Fake Listing</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="complaint-description">
                Complaint Description
              </label>
              <textarea
                id="complaint-description"
                className={styles.complaintTextarea}
                placeholder="Describe your issue clearly (minimum 10 characters)..."
                value={complaintDescription}
                onChange={(e) => setComplaintDescription(e.target.value)}
                minLength={10}
                maxLength={2000}
                rows={5}
                required
              />
              <span className={styles.sampleLabel}>
                {complaintDescription.length}/2000 characters
              </span>
            </div>

            <button
              type="submit"
              className={styles.searchButton}
              disabled={complaintSubmitting}
            >
              {complaintSubmitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>

          {/* My Complaints */}
          <div className={styles.complaintsHistory}>
            <div className={styles.sectionHeader}>
              <h3>My Complaints</h3>

              <button
                type="button"
                className={styles.searchButton}
                onClick={loadComplaints}
                disabled={complaintsLoading}
              >
                {complaintsLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {complaintsLoading && complaints.length === 0 ? (
              <div className={styles.noResults}>Loading complaints...</div>
            ) : complaints.length === 0 ? (
              <div className={styles.noResults}>
                You have not submitted any complaints yet.
              </div>
            ) : (
              <div className={styles.recommendations}>
                {complaints.map((complaint) => (
                  <article key={complaint.id} className={styles.boardingCard}>
                    <h4>{formatComplaintCategory(complaint.category)}</h4>

                    <p className={styles.complaintCardText}>
                      {complaint.description}
                    </p>

                    <p className={styles.sampleLabel}>
                      Submitted:{" "}
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </p>

                    <p className={styles.complaintStatus}>
                      Status: {formatComplaintStatus(complaint.status)}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
