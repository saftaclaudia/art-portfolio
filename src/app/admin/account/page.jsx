import ProtectedRoute from "../../../components/ProtectedRoute";
import AdminAccountPage from "../../../views/AdminAccountPage";

export default function Page() {
  return (
    <ProtectedRoute>
      <AdminAccountPage />
    </ProtectedRoute>
  );
}
