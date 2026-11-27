
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function AdminRoute({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/profile" replace />;
}