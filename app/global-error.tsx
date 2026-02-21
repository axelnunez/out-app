"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body
        style={{
          backgroundColor: "#0D1117",
          color: "#E6E6E6",
          fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div>
          <p style={{ fontSize: "3rem", marginBottom: "1rem" }}>&#128060;</p>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>
            something went wrong
          </h2>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginBottom: "2rem" }}>
            the app ran into an unexpected error.
          </p>
          <button
            onClick={reset}
            style={{
              background: "#0088AA",
              color: "white",
              border: "none",
              padding: "0.75rem 2rem",
              borderRadius: "14px",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            reload
          </button>
        </div>
      </body>
    </html>
  );
}
