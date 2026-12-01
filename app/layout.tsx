import "./globals.css";
import type { Metadata } from "next";
import { ServiceWorker } from "@/components/service-worker";
export const metadata: Metadata = {
  title: "JoyOS · Joy Sengupta",
  description:
    "Explore Joy Sengupta's projects and research on a macOS-inspired desktop.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ServiceWorker />
        {children}
      </body>
    </html>
  );
}
