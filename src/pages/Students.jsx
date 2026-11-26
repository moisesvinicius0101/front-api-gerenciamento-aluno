import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth";
import { Icon, Modal, initials, useToast } from "../components/ui";

function StudentForm({ student, courses, onClose, onSaved }) {
  const isEdit = !!student.id;
  const [form, setForm] = useState({
    nome: student.nome ?? "", idade: student.idade ?? "",
    email: student.email ?? "", course_id: student.course_id ?? "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const body = {
      nome: form.nome.trim(), idade: Number(form.idade), email: form.email.trim(),
      course_id: form.course_id === "" ? null : Number(form.course_id),
    };
    try {
      if (isEdit) await api.students.update(student.id, body);
      else await api.students.create(body);
      onSaved(isEdit ? "Aluno atualizado." : "Aluno cadastrado.");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={isEdit ? "Editar aluno" : "Novo aluno"} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Nome<input value={form.nome} onChange={set("nome")} minLength={3} maxLength={50} required /></label>
        <div className="row">
          <label>Idade<input type="number" min="0" value={form.idade} onChange={set("idade")} required /></label>
          <label>Curso
            <select value={form.course_id} onChange={set("course_id")}>
              <option value="">Sem curso</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        </div>
        <label>E-mail<input type="email" value={form.email} onChange={set("email")} required /></label>
        {error && <div className="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={busy}>{busy ? "Salvando..." : "Salvar"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Students() {
  const { isAdmin } = useAuth();
  const notify = useToast();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([api.students.list(), api.courses.list()]);
      setStudents(s);
      setCourses(c);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const filtered = students.filter((s) => {
    const q = query.toLowerCase();
    const matchText = !q || s.nome.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
    const matchCourse = courseFilter === "" ? true
      : courseFilter === "none" ? s.course_id == null : String(s.course_id) === courseFilter;
    return matchText && matchCourse;
  });

  async function confirmDelete() {
    try {
      await api.students.remove(removing.id);
      notify("Aluno removido.");
    } catch (e) {
      notify(e.message, "error");
    }
    setRemoving(null);
    load();
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Alunos</h1><p className="muted">{students.length} cadastrados</p></div>
        {isAdmin && <button className="btn primary" onClick={() => setEditing({})}><Icon name="plus" />Novo aluno</button>}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search"><Icon name="search" />
            <input placeholder="Buscar por nome ou e-mail" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
            <option value="">Todos os cursos</option>
            <option value="none">Sem curso</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>

        {loading ? <p className="muted">Carregando...</p> : filtered.length === 0 ? (
          <p className="empty">Nenhum aluno encontrado.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Aluno</th><th>Idade</th><th>Curso</th>{isAdmin && <th />}</tr></thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td><div className="person"><div className="avatar">{initials(s.nome)}</div>
                      <div><strong>{s.nome}</strong><span className="muted">{s.email}</span></div></div></td>
                    <td>{s.idade}</td>
                    <td>{s.course ? <span className="badge course">{s.course.title}</span> : <span className="muted">Sem curso</span>}</td>
                    {isAdmin && (
                      <td className="actions">
                        <button className="icon-btn" title="Editar" onClick={() => setEditing(s)}><Icon name="edit" /></button>
                        <button className="icon-btn danger" title="Remover" onClick={() => setRemoving(s)}><Icon name="trash" /></button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <StudentForm student={editing} courses={courses} onClose={() => setEditing(null)}
          onSaved={(msg) => { notify(msg); setEditing(null); load(); }} />
      )}
      {removing && (
        <Modal title="Remover aluno" onClose={() => setRemoving(null)}>
          <p>Tem certeza que deseja remover <strong>{removing.nome}</strong>? Essa ação não pode ser desfeita.</p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setRemoving(null)}>Cancelar</button>
            <button className="btn danger" onClick={confirmDelete}>Remover</button>
          </div>
        </Modal>
      )}
    </>
  );
}
