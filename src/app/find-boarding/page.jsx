
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./findBoarding.module.css";

export default function FindBoardingPage() {
  const [boardings, setBoardings] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBoardings() {
      try {
        const response = await fetch("/api/boardings", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load boarding places.");
        }

        setBoardings(data.boardings || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchBoardings();
  }, []);

  const filteredBoardings = boardings.filter((boarding) => {
    const value =
      `${boarding.title} ${boarding.city} ${boarding.address}`.toLowerCase();

    return value.includes(search.toLowerCase());
  });

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          <span>⌂</span> Boarding Buddy
        </Link>

        <nav className={styles.navigation}>
          <Link href="/">Home</Link>
          <Link href="/find-boarding" className={styles.active}>
            Find Boarding
          </Link>
          <Link href="/login">Favorites</Link>
          <Link href="/login">My Bookings</Link>
        </nav>

        <Link href="/login" className={styles.loginButton}>
          Login
        </Link>
      </header>

      <section className={styles.hero}>
        <span>FIND YOUR HOME AWAY FROM HOME</span>
        <h1>Find Your Perfect Boarding Place</h1>
        <p>
          Explore comfortable and affordable accommodation near your
          university or workplace.
        </p>

        <input
          className={styles.search}
          type="search"
          placeholder="Search by boarding name, city or location..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>

      <section className={styles.content}>
        <div className={styles.heading}>
          <div>
            <h2>Available Boarding Places</h2>
            <p>Explore accommodation options that match your needs.</p>
          </div>

          <span className={styles.count}>
            {filteredBoardings.length} Places
          </span>
        </div>

        {loading && (
          <p className={styles.message}>Loading boarding places...</p>
        )}

        {!loading && error && (
          <p className={styles.message}>{error}</p>
        )}

        {!loading && !error && filteredBoardings.length === 0 && (
          <p className={styles.message}>
            No boarding places found. Try another search.
          </p>
        )}

        {!loading && !error && filteredBoardings.length > 0 && (
          <div className={styles.grid}>
            {filteredBoardings.map((boarding) => (
              <article className={styles.card} key={boarding.id}>
                <div className={styles.image}>
                  {boarding.imageUrl ? (
                    <img
                      src={boarding.imageUrl}
                      alt={boarding.title}
                    />
                  ) : (
                    <div className={styles.placeholder}>
                      <span>⌂</span>
                      <p>Boarding Buddy</p>
                    </div>
                  )}

                  <span className={styles.badge}>Available</span>
                </div>

                <div className={styles.cardBody}>
                  <h3>{boarding.title}</h3>

                  <p className={styles.location}>
                    ⌖ {boarding.address}, {boarding.city}
                  </p>

                  <div className={styles.info}>
                    <span>
                      🏠 {boarding.rooms?.length || 0} room types
                    </span>
                    <span>
                      ⭐ {boarding.reviews?.length || 0} reviews
                    </span>
                  </div>

                  <div className={styles.cardFooter}>
                    <div className={styles.price}>
                      <strong>
                        LKR {Number(boarding.price).toLocaleString("en-LK")}
                      </strong>
                      <span>/ month</span>
                    </div>

                    <Link
                      href="/login"
                      className={styles.detailsButton}
                    >
                      Login to Book
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className={styles.footer}>
        <strong>⌂ Boarding Buddy</strong>
        <p>© 2026 Boarding Buddy. All rights reserved.</p>
      </footer>
    </main>
  );
}
