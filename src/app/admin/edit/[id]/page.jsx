import ProtectedRoute from "../../../../components/ProtectedRoute";
import AdminArtworkForm from "../../../../views/AdminArtworkForm";

export default function Page() {
  return (
    <ProtectedRoute>
      <AdminArtworkForm />
    </ProtectedRoute>
  );
}
