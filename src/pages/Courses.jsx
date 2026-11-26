import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth";
import { Icon, Modal, useToast } from "../components/ui";

function CourseForm({ course, onClose, onSaved }) {
  const isEdit = !!course.id;
  const [form, setForm] = useState({ title: course.title ?? "", description: course.description ?? "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const body = { title: form.title.trim(), description: form.description.trim() || null };
    try {
      if (isEdit) await api.courses.update(course.id, body);
      else await api.courses.create(body);
      onSaved(isEdit ? "Curso atualizado." : "Curso criado.");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={isEdit ? "Editar curso" : "Novo curso"} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Título<input value={form.title} onChange={set("title")} maxLength={100} required /></label>
        <label>Descrição<textarea rows="4" value={form.description} onChange={set("description")} /></label>
        {error && <div className="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={busy}>{busy ? "Salvando..." : "Salvar"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Courses() {
  const { isAdmin } = useAuth();
  const notify = useToast();
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);

  const load = useCallback(async () => {
    try {
      const [c, s] = await Promise.all([api.courses.list(), api.students.list()]);
      setCourses(c);
      setStudents(s);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  async function confirmDelete() {
    try {
      await api.courses.remove(removing.id);
      notify("Curso removido.");
    } catch (e) {
      notify(e.message, "error");
    }
    setRemoving(null);
    load();
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Cursos</h1><p className="muted">{courses.length} cadastrados</p></div>
        {isAdmin && <button className="btn primary" onClick={() => setEditing({})}><Icon name="plus" />Novo curso</button>}
      </div>

      {loading ? <p className="muted">Carregando...</p> : courses.length === 0 ? (
        <div className="card"><p className="empty">Nenhum curso cadastrado.</p></div>
      ) : (
        <div className="cards">
          {courses.map((c) => {
            const count = students.filter((s) => s.course_id === c.id).length;
            return (
              <div className="card course" key={c.id}>
                <div className="course-icon"><Icon name="book" size={22} /></div>
                <h3>{c.title}</h3>
                <p className="muted">{c.description || "Sem descrição."}</p>
                <div className="course-foot">
                  <span className="badge course">{count} {count === 1 ? "aluno" : "alunos"}</span>
                  {isAdmin && (
                    <div className="actions">
                      <button className="icon-btn" title="Editar" onClick={() => setEditing(c)}><Icon name="edit" /></button>
                      <button className="icon-btn danger" title="Remover" onClick={() => setRemoving(c)}><Icon name="trash" /></button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <CourseForm course={editing} onClose={() => setEditing(null)}
          onSaved={(msg) => { notify(msg); setEditing(null); load(); }} />
      )}
      {removing && (
        <Modal title="Remover curso" onClose={() => setRemoving(null)}>
          <p>Tem certeza que deseja remover <strong>{removing.title}</strong>? Alunos vinculados a ele podem impedir a remoção.</p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setRemoving(null)}>Cancelar</button>
            <button className="btn danger" onClick={confirmDelete}>Remover</button>
          </div>
        </Modal>
      )}
    </>
  );
}
