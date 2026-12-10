import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ padding: "3rem", fontFamily: "Arial, sans-serif" }}>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link href="/">Return to Boarding Buddy</Link>
    </main>
  );
}
