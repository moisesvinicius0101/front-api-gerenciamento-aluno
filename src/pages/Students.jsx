import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { api } from "../api";
import { useAuth } from "../auth";
import { Icon, Modal, initials, useToast } from "../components/ui";
import Spinner from "../components/Spinner";
import { studentSchema } from "../schemas/forms";

function StudentForm({ student, courses, onClose, onSaved }) {
  const isEdit = !!student.id;
  const notify = useToast();
  const [error, setError] = useState("");
  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(studentSchema),
    mode: "onChange",
    defaultValues: {
      nome: student.nome ?? "",
      idade: student.idade == null ? "" : String(student.idade),
      email: student.email ?? "",
      course_id: student.course_id == null ? "" : String(student.course_id),
    },
  });

  async function submit(values) {
    setError("");
    try {
      if (isEdit) await api.students.update(student.id, values);
      else await api.students.create(values);
      onSaved(isEdit ? "Aluno atualizado com sucesso." : "Aluno cadastrado com sucesso!");
    } catch (err) {
      setError(err.message);
      notify(err.message, "error");
    }
  }

  return (
    <Modal title={isEdit ? "Editar aluno" : "Novo aluno"} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit(submit)} noValidate>
        <label htmlFor="student-name">Nome e sobrenome
          <input id="student-name" autoComplete="name" maxLength={50} aria-invalid={Boolean(errors.nome)}
            aria-describedby={errors.nome ? "student-name-error" : undefined} {...registerField("nome")} />
        </label>
        {errors.nome && <span id="student-name-error" className="field-error" role="alert">{errors.nome.message}</span>}
        <div className="row">
          <label htmlFor="student-age">Idade
            <input id="student-age" type="number" min="0" step="1" aria-invalid={Boolean(errors.idade)}
              aria-describedby={errors.idade ? "student-age-error" : undefined} {...registerField("idade")} />
          </label>
          <label htmlFor="student-course">Curso
            <select id="student-course" {...registerField("course_id")}>
              <option value="">Sem curso</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        </div>
        {errors.idade && <span id="student-age-error" className="field-error" role="alert">{errors.idade.message}</span>}
        <label htmlFor="student-email">E-mail
          <input id="student-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "student-email-error" : undefined} {...registerField("email")} />
        </label>
        {errors.email && <span id="student-email-error" className="field-error" role="alert">{errors.email.message}</span>}
        {error && <div className="alert" role="alert" aria-live="polite">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={!isValid || isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting && <Spinner label="Salvando aluno" />}
            {isSubmitting ? "Salvando..." : "Salvar"}
          </button>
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
  const [isDeleting, setIsDeleting] = useState(false);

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
    setIsDeleting(true);
    try {
      await api.students.remove(removing.id);
      notify("Aluno removido com sucesso.");
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setIsDeleting(false);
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
          onSaved={(message) => {
            notify(message);
            setEditing(null);
            load();
          }} />
      )}
      {removing && (
        <Modal title="Remover aluno" onClose={() => setRemoving(null)}>
          <p>Tem certeza que deseja remover <strong>{removing.nome}</strong>? Essa ação não pode ser desfeita.</p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setRemoving(null)}>Cancelar</button>
            <button className="btn danger" onClick={confirmDelete} disabled={isDeleting} aria-busy={isDeleting}>
              {isDeleting && <Spinner label="Removendo aluno" />}
              {isDeleting ? "Removendo..." : "Remover"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
