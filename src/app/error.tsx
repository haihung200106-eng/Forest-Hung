"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="card empty" role="alert">
      <div className="empty-icon" aria-hidden>😕</div>
      <h1 style={{ fontSize: "1.4rem" }}>Something went wrong</h1>
      <p>This page could not be loaded. Please try again.</p>
      <button type="button" className="btn btn-primary" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
