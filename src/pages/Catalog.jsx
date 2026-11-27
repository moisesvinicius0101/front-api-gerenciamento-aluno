
import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import "./Catalog.css";

const COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];

const getTitle = (c) => c.name ?? c.title ?? c.nome ?? "Curso";
const getDesc = (c) => c.description ?? c.descricao ?? "";

export default function Catalog() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.courses
      .list()
      .then(setCourses)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) =>
      `${getTitle(c)} ${getDesc(c)}`.toLowerCase().includes(q)
    );
  }, [courses, search]);

  return (
    <div>
      <h1>Cursos disponíveis</h1>
      <p className="catalog-sub">Encontre um curso para fazer.</p>

      <input
        className="catalog-search"
        type="text"
        placeholder="Buscar curso..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {!loading && !error && (
        <p className="catalog-count">
          {filtered.length} {filtered.length === 1 ? "curso encontrado" : "cursos encontrados"}
        </p>
      )}

      {loading && <p>Carregando...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && filtered.length === 0 && <p>Nenhum curso encontrado.</p>}

      <div className="course-grid">
        {filtered.map((c, i) => {
          const color = COLORS[i % COLORS.length];
          const title = getTitle(c);
          return (
            <article className="course-card" key={c.id}>
              <div className="course-cover" style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}>
                <span className="course-letter">{title.charAt(0).toUpperCase()}</span>
              </div>
              <div className="course-body">
                <h3>{title}</h3>
                <p>{getDesc(c)}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}