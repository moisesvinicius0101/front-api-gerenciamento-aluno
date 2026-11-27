
import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import "./Profile.css";

const getName = (email = "") => {
  const base = email.split("@")[0].replace(/[._-]+/g, " ").replace(/\d+/g, "").trim();
  return base ? base.replace(/\b\w/g, (l) => l.toUpperCase()) : "Usuário";
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }) : null;

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;

  const isAdmin = user.role === "admin";
  const name = getName(user.email);
  const created = formatDate(user.created_at); // só aparece se o backend enviar esse campo

  return (
    <div className="profile">
      <header className="profile-header">
        <h1>Meu perfil</h1>
        <p>Gerencie as informações da sua conta.</p>
      </header>

      <section className="profile-hero">
        <div className="profile-avatar">{name.charAt(0).toUpperCase()}</div>
        <div className="profile-hero-info">
          <h2>{name}</h2>
          <span>{user.email}</span>
        </div>
        <span className={`profile-badge ${isAdmin ? "admin" : "user"}`}>
          {isAdmin ? "Administrador" : "Usuário"}
        </span>
      </section>

      <div className="profile-grid">
        <section className="profile-card">
          <h3>Dados da conta</h3>
          <dl className="profile-list">
            <div>
              <dt>E-mail</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Tipo de conta</dt>
              <dd>{isAdmin ? "Administrador" : "Usuário"}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd><span className="profile-status">Ativa</span></dd>
            </div>
            {created && (
              <div>
                <dt>Membro desde</dt>
                <dd>{created}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="profile-card">
          <h3>Acesso rápido</h3>
          <p className="profile-muted">Explore os cursos disponíveis e encontre o próximo para fazer.</p>
          <Link to="/catalog" className="profile-btn">Ver cursos disponíveis</Link>
        </section>
      </div>
    </div>
  );
}