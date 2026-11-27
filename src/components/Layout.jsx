
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth";
import { Icon, initials } from "./ui";

const adminLinks = [
  { to: "/", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/students", label: "Alunos", icon: "users" },
  { to: "/courses", label: "Cursos", icon: "book" },
];

const userLinks = [
  { to: "/profile", label: "Perfil", icon: "users" },
  { to: "/catalog", label: "Cursos disponíveis", icon: "book" },
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const links = isAdmin ? adminLinks : userLinks;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Icon name="grad" /></span>EduGest</div>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              <Icon name={l.icon} />{l.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-box">
          <div className="avatar">{initials(user.email)}</div>
          <div className="user-info">
            <strong title={user.email}>{user.email}</strong>
            <span className={`badge ${user.role}`}>{user.role === "admin" ? "Administrador" : "Usuário"}</span>
          </div>
          <button className="icon-btn" onClick={logout} title="Sair"><Icon name="logout" /></button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}