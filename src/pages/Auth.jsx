
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth";
import { Icon } from "../components/ui";
import GoogleButton from "../components/GoogleButton";

function Shell({ title, subtitle, footer, children }) {
  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="brand"><span className="brand-mark"><Icon name="grad" /></span>EduGest</div>
        <h1>Gestão acadêmica simples e organizada.</h1>
        <p>Cadastre alunos, organize cursos e acompanhe tudo em um só lugar.</p>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </section>
    </div>
  );
}

function useAuthForm(action, validate) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setCooldown((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit(e) {
    e.preventDefault();
    if (cooldown > 0) return;
    setError("");
    const problem = validate?.({ password, confirm });
    if (problem) return setError(problem);
    setBusy(true);
    try {
      await action(email.trim(), password);
    } catch (err) {
      setError(err.message);
      setCooldown(err.retryAfter || 0);
      setBusy(false);
    }
  }
  return { email, setEmail, password, setPassword, confirm, setConfirm, error, setError, busy, cooldown, submit };
}

function formatCooldown(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function GoogleSection({ onError }) {
  return (
    <>
      <div className="divider"><span>ou</span></div>
      <div className="google-wrap">
        <GoogleButton onError={onError} />
      </div>
    </>
  );
}

export function Login() {
  const { user, login } = useAuth();
  const f = useAuthForm(login);
  if (user) return <Navigate to="/" replace />;

  return (
    <Shell title="Bem-vindo de volta" subtitle="Entre com a sua conta para continuar."
      footer={<>Não tem conta? <Link to="/register">Cadastre-se</Link></>}>
      <form className="form" onSubmit={f.submit}>
        <label>E-mail
          <input type="email" value={f.email} onChange={(e) => f.setEmail(e.target.value)} placeholder="voce@email.com" required />
        </label>
        <label>Senha
          <input type="password" value={f.password} onChange={(e) => f.setPassword(e.target.value)} placeholder="Sua senha" required />
        </label>
        {f.error && (
          <div className="alert" role="alert" aria-live="polite">
            {f.error}{f.cooldown > 0 && ` Tente novamente em ${formatCooldown(f.cooldown)}.`}
          </div>
        )}
        <button className="btn primary" disabled={f.busy || f.cooldown > 0}>
          {f.busy ? "Entrando..." : f.cooldown > 0 ? `Aguarde ${formatCooldown(f.cooldown)}` : "Entrar"}
        </button>
      </form>
      <GoogleSection onError={f.setError} />
    </Shell>
  );
}

export function Register() {
  const { user, register } = useAuth();
  const f = useAuthForm(register, ({ password, confirm }) =>
    password.length < 8 ? "A senha precisa ter pelo menos 8 caracteres."
      : password !== confirm ? "As senhas não coincidem." : null);
  if (user) return <Navigate to="/" replace />;

  return (
    <Shell title="Crie sua conta" subtitle="Novas contas começam com acesso de consulta."
      footer={<>Já tem conta? <Link to="/login">Entrar</Link></>}>
      <form className="form" onSubmit={f.submit}>
        <label>E-mail
          <input type="email" value={f.email} onChange={(e) => f.setEmail(e.target.value)} placeholder="voce@email.com" required />
        </label>
        <label>Senha
          <input type="password" value={f.password} onChange={(e) => f.setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres" required />
        </label>
        <label>Confirmar senha
          <input type="password" value={f.confirm} onChange={(e) => f.setConfirm(e.target.value)} placeholder="Repita a senha" required />
        </label>
        {f.error && <div className="alert">{f.error}</div>}
        <button className="btn primary" disabled={f.busy}>{f.busy ? "Criando..." : "Criar conta"}</button>
      </form>
      <GoogleSection onError={f.setError} />
    </Shell>
  );
}