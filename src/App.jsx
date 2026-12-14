
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import Layout from "./components/Layout";
import AdminRoute from "./components/AdminRoute";
import { Login, Register } from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Courses from "./pages/Courses";
import Profile from "./pages/Profile";
import Catalog from "./pages/Catalog";
import NotFound from "./pages/NotFound";

function Private() {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash">Carregando...</div>;
  return user ? <Layout /> : <Navigate to="/login" replace />;
}

// Redireciona a raiz conforme o papel
function Home() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Dashboard /> : <Navigate to="/profile" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Private />}>
        <Route index element={<Home />} />
        <Route path="students" element={<AdminRoute><Students /></AdminRoute>} />
        <Route path="courses" element={<AdminRoute><Courses /></AdminRoute>} />
        <Route path="profile" element={<Profile />} />
        <Route path="catalog" element={<Catalog />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}