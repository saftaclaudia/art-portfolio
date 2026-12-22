import AdminShell from "../../components/AdminShell";

// Admin pages are never shown in search results
export const metadata = {
  title: "Admin | Art by Claudia",
  robots: { index: false },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
