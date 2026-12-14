import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { api } from "../api";
import { useAuth } from "../auth";
import { Icon, Modal, useToast } from "../components/ui";
import Spinner from "../components/Spinner";
import { courseSchema } from "../schemas/forms";

function CourseForm({ course, onClose, onSaved }) {
  const isEdit = !!course.id;
  const notify = useToast();
  const [error, setError] = useState("");
  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(courseSchema),
    mode: "onChange",
    defaultValues: { title: course.title ?? "", description: course.description ?? "" },
  });

  async function submit(values) {
    setError("");
    try {
      if (isEdit) await api.courses.update(course.id, values);
      else await api.courses.create(values);
      onSaved(isEdit ? "Curso atualizado com sucesso." : "Curso cadastrado com sucesso!");
    } catch (err) {
      setError(err.message);
      notify(err.message, "error");
    }
  }

  return (
    <Modal title={isEdit ? "Editar curso" : "Novo curso"} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit(submit)} noValidate>
        <label htmlFor="course-title">Título
          <input id="course-title" maxLength={100} aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "course-title-error" : undefined} {...registerField("title")} />
        </label>
        {errors.title && <span id="course-title-error" className="field-error" role="alert">{errors.title.message}</span>}
        <label htmlFor="course-description">Descrição
          <textarea id="course-description" rows="4" {...registerField("description")} />
        </label>
        {error && <div className="alert" role="alert" aria-live="polite">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={!isValid || isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting && <Spinner label="Salvando curso" />}
            {isSubmitting ? "Salvando..." : "Salvar"}
          </button>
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
  const [isDeleting, setIsDeleting] = useState(false);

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
    setIsDeleting(true);
    try {
      await api.courses.remove(removing.id);
      notify("Curso removido com sucesso.");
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
          onSaved={(message) => { notify(message); setEditing(null); load(); }} />
      )}
      {removing && (
        <Modal title="Remover curso" onClose={() => setRemoving(null)}>
          <p>Tem certeza que deseja remover <strong>{removing.title}</strong>? Alunos vinculados a ele podem impedir a remoção.</p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setRemoving(null)}>Cancelar</button>
            <button className="btn danger" onClick={confirmDelete} disabled={isDeleting} aria-busy={isDeleting}>
              {isDeleting && <Spinner label="Removendo curso" />}
              {isDeleting ? "Removendo..." : "Remover"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
