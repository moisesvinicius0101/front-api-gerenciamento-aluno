import { useEffect, useState } from "react";
import { api } from "../api";
import { initials, useToast } from "../components/ui";

export default function Dashboard() {
  const notify = useToast();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.students.list(), api.courses.list()])
      .then(([s, c]) => { setStudents(s); setCourses(c); })
      .catch((e) => notify(e.message, "error"))
      .finally(() => setLoading(false));
  }, [notify]);

  const avgAge = students.length ? Math.round(students.reduce((a, s) => a + s.idade, 0) / students.length) : 0;
  const byCourse = courses.map((c) => ({ ...c, count: students.filter((s) => s.course_id === c.id).length }));
  const max = Math.max(1, ...byCourse.map((c) => c.count));
  const recent = [...students].reverse().slice(0, 5);

  const stats = [
    { label: "Alunos", value: students.length },
    { label: "Cursos", value: courses.length },
    { label: "Idade média", value: avgAge ? `${avgAge} anos` : "-" },
    { label: "Sem curso", value: students.filter((s) => s.course_id == null).length },
  ];

  if (loading) return <p className="muted">Carregando...</p>;

  return (
    <>
      <div className="page-head"><div><h1>Dashboard</h1><p className="muted">Visão geral do sistema.</p></div></div>
      <div className="stats">
        {stats.map((s) => (
          <div className="card stat" key={s.label}><span className="muted">{s.label}</span><strong>{s.value}</strong></div>
        ))}
      </div>
      <div className="grid-2">
        <div className="card">
          <h3>Alunos por curso</h3>
          {byCourse.length === 0 && <p className="muted">Nenhum curso cadastrado.</p>}
          {byCourse.map((c) => (
            <div className="bar-row" key={c.id}>
              <div className="bar-label"><span>{c.title}</span><strong>{c.count}</strong></div>
              <div className="bar"><div style={{ width: `${(c.count / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Últimos cadastros</h3>
          {recent.length === 0 && <p className="muted">Nenhum aluno cadastrado.</p>}
          {recent.map((s) => (
            <div className="person" key={s.id}>
              <div className="avatar">{initials(s.nome)}</div>
              <div><strong>{s.nome}</strong><span className="muted">{s.course?.title ?? "Sem curso"}</span></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
