"use client";

import { AuthProvider } from "../context/AuthProvider";

// Wraps every /admin page (see src/app/admin/layout.jsx). Login state (and
// the Supabase auth code) is only loaded here, so public pages don't
// download it.
export default function AdminShell({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
