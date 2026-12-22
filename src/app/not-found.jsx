import NotFound from "../views/NotFound";

// Shown, with a 404 status, for any address that doesn't match a page
export const metadata = {
  title: "Page not found | Art by Claudia",
  robots: { index: false },
};

export default function NotFoundPage() {
  return <NotFound />;
}
