import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

/**
 * Admin panel, full screen with its own side bar (the app's menus hide here).
 * src/proxy.ts only lets signed-in admins reach it; the data checks again in the database.
 */
export default function AdminPage() {
  return (
    <div className="h-full">
      <AdminApp />
    </div>
  );
}
