"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./landing.module.css";

export default function HomePage() {
  const [boardings, setBoardings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadBoardings() {
      try {
        const response = await fetch("/api/boardings", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setBoardings((data.boardings || []).slice(0, 4));
        }
      } catch (error) {
        console.error("Failed to load boardings:", error);
      } finally {
        setLoading(false);
      }
    }

    loadBoardings();
  }, []);

  const filteredBoardings = boardings.filter((boarding) => {
    const text =
      `${boarding.title} ${boarding.city} ${boarding.address}`.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  return (
    <main className={styles.page}>
      {/* NAVIGATION */}
      <header className={styles.navbar}>
        <Link href="/" className={styles.logo}>
          <svg
            className={styles.logoIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v12h14V9" />
            <path d="M9 21v-7h6v7" />
          </svg>
          <span>Boarding Buddy</span>
        </Link>

        <nav className={styles.navLinks}>
          <Link href="/">Home</Link>
          <Link href="/find-boarding">Find Boarding</Link>
          <Link href="/login">Favorites</Link>
          <Link href="/login">My Bookings</Link>
        </nav>

        <Link href="/login" className={styles.loginButton}>
          Login
        </Link>
      </header>

      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroTag}>
            YOUR HOME AWAY FROM HOME
          </span>

          <h1>Find Your Perfect Boarding Place</h1>

          <p>
            Comfortable, affordable boarding places near your university
            or workplace.
          </p>

          <div className={styles.searchBox}>
            <svg
              className={styles.searchIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="text"
              placeholder="Search by city or boarding place..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <Link href="/find-boarding" className={styles.searchButton}>
              Find Boarding
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED BOARDINGS */}
      <section className={styles.featured}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionTag}>EXPLORE PLACES</span>
            <h2>Featured Boarding Places</h2>
            <p>
              Comfortable spaces. Convenient locations. A place to call home.
            </p>
          </div>

          <Link href="/find-boarding" className={styles.viewAll}>
            View All Boarding
          </Link>
        </div>

        {loading ? (
          <p className={styles.message}>Loading boarding places...</p>
        ) : filteredBoardings.length === 0 ? (
          <p className={styles.message}>
            No boarding places found. Try another search.
          </p>
        ) : (
          <div className={styles.boardingGrid}>
            {filteredBoardings.map((boarding) => {
              const reviews = boarding.reviews || [];

              const averageRating =
                reviews.length > 0
                  ? (
                      reviews.reduce(
                        (total, review) =>
                          total + Number(review.rating || 0),
                        0
                      ) / reviews.length
                    ).toFixed(1)
                  : null;

              return (
                <article
                  className={styles.boardingCard}
                  key={boarding.id}
                >
                  <div className={styles.cardImage}>
                    {boarding.imageUrl ? (
                      <img
                        src={boarding.imageUrl}
                        alt={boarding.title}
                      />
                    ) : (
                      <div className={styles.imagePlaceholder}>
                        <svg
                          viewBox="0 0 24 24"
                          width="48"
                          height="48"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          aria-hidden="true"
                        >
                          <path d="m3 10 9-7 9 7" />
                          <path d="M5 9v12h14V9" />
                          <path d="M9 21v-7h6v7" />
                        </svg>
                        <p>Boarding Buddy</p>
                      </div>
                    )}

                    <span className={styles.availableBadge}>
                      Available
                    </span>
                  </div>

                  <div className={styles.cardContent}>
                    <h3>{boarding.title}</h3>

                    <p className={styles.location}>
                      {boarding.address}, {boarding.city}
                    </p>

                    <div className={styles.cardInfo}>
                      <span>
                        {boarding.rooms?.length || 0} room types
                      </span>

                      <span>
                        {averageRating
                          ? `Rating: ${averageRating} (${reviews.length})`
                          : "New listing"}
                      </span>
                    </div>

                    <div className={styles.cardBottom}>
                      <div className={styles.price}>
                        <strong>
                          LKR {Number(boarding.price).toLocaleString("en-LK")}
                        </strong>
                        <span>/ month</span>
                      </div>

                      <Link
                        href="/find-boarding"
                        className={styles.detailsButton}
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div>
            <Link href="/" className={styles.footerLogo}>
              Boarding Buddy
            </Link>
            <p>
              Helping students find comfortable and affordable accommodation.
            </p>
          </div>

          <div className={styles.footerLinks}>
            <Link href="/">Home</Link>
            <Link href="/find-boarding">Find Boarding</Link>
            <Link href="/login">Contact</Link>
            <Link href="/login">Login</Link>
          </div>
        </div>

        <div className={styles.copyright}>
          (c) 2026 Boarding Buddy. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
