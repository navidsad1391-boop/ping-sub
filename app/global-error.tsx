"use client";
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ fontFamily: "Tahoma, sans-serif", padding: 40 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>خطایی رخ داد</h1>
        <p style={{ marginTop: 8, color: "#475569" }}>{error.message}</p>
        <button onClick={reset} style={{ marginTop: 16, padding: "8px 16px", borderRadius: 8, background: "#4f46e5", color: "#fff" }}>
          تلاش مجدد
        </button>
      </body>
    </html>
  );
}
