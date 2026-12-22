"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/useAuth";

// Shows its page only to the logged-in admin; anyone else is sent to the
// login page.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/admin/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="max-w-sm mx-auto px-4 py-24 text-center text-ink/75">
        Loading...
      </div>
    );
  }
  return children;
}
