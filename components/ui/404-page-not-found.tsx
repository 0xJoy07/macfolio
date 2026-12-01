"use client";
import { Button } from "./button";
export function NotFoundPage({ offline = false }: { offline?: boolean }) {
  return (
    <main className="recovery">
      <section>
        <div className="recovery-art">
          <h1>{offline ? "Offline" : "404"}</h1>
        </div>
        <h2>{offline ? "You're offline" : "Looks like you're lost"}</h2>
        <p>
          {offline
            ? "Check your connection and try opening this page again."
            : "The page you are looking for is unavailable."}
        </p>
        <Button
          className="bg-green-700 text-white hover:bg-green-800"
          onClick={() =>
            offline && !location.pathname.startsWith("/offline")
              ? location.reload()
              : location.assign("/")
          }
        >
          {offline ? "Try again" : "Go to Home"}
        </Button>
      </section>
    </main>
  );
}
