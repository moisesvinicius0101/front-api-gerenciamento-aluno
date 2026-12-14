
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useAuth } from "../auth";
import { Icon, useToast } from "../components/ui";
import Spinner from "../components/Spinner";
import GoogleButton from "../components/GoogleButton";
import {
  loginSchema,
  passwordRequirements,
  registerSchema,
} from "../schemas/forms";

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
  const notify = useToast();
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setCooldown((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit(values) {
    setError("");
    try {
      await login(values.email, values.password);
      notify("Login realizado com sucesso.");
    } catch (err) {
      setError(err.message);
      setCooldown(err.retryAfter || 0);
      notify(err.message, "error");
    }
  }

  function handleGoogleError(message) {
    setError(message);
    notify(message, "error");
  }

  if (user) return <Navigate to="/" replace />;

  return (
    <Shell title="Bem-vindo de volta" subtitle="Entre com a sua conta para continuar."
      footer={<>Não tem conta? <Link to="/register">Cadastre-se</Link></>}>
      <form className="form" onSubmit={handleSubmit(submit)} noValidate>
        <label htmlFor="login-email">E-mail
          <input id="login-email" type="email" autoComplete="email" placeholder="voce@email.com"
            aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "login-email-error" : undefined}
            {...registerField("email")} />
        </label>
        {errors.email && <span id="login-email-error" className="field-error" role="alert">{errors.email.message}</span>}
        <label htmlFor="login-password">Senha
          <input id="login-password" type="password" autoComplete="current-password" placeholder="Sua senha"
            aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "login-password-error" : undefined}
            {...registerField("password")} />
        </label>
        {errors.password && <span id="login-password-error" className="field-error" role="alert">{errors.password.message}</span>}
        {error && (
          <div className="alert" role="alert" aria-live="polite">
            {error}{cooldown > 0 && ` Tente novamente em ${formatCooldown(cooldown)}.`}
          </div>
        )}
        <button className="btn primary" disabled={!isValid || isSubmitting || cooldown > 0} aria-busy={isSubmitting}>
          {isSubmitting && <Spinner label="Entrando" />}
          {isSubmitting ? "Entrando..." : cooldown > 0 ? `Aguarde ${formatCooldown(cooldown)}` : "Entrar"}
        </button>
      </form>
      <GoogleSection onError={handleGoogleError} />
    </Shell>
  );
}

export function Register() {
  const { user, register } = useAuth();
  const notify = useToast();
  const [error, setError] = useState("");
  const {
    register: registerField,
    handleSubmit,
    control,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" }) ?? "";

  async function submit(values) {
    setError("");
    try {
      await register(values.email, values.password);
      notify("Conta criada com sucesso.");
    } catch (err) {
      setError(err.message);
      notify(err.message, "error");
    }
  }

  function handleGoogleError(message) {
    setError(message);
    notify(message, "error");
  }

  if (user) return <Navigate to="/" replace />;

  return (
    <Shell title="Crie sua conta" subtitle="Novas contas começam com acesso de consulta."
      footer={<>Já tem conta? <Link to="/login">Entrar</Link></>}>
      <form className="form" onSubmit={handleSubmit(submit)} noValidate>
        <label htmlFor="register-email">E-mail
          <input id="register-email" type="email" autoComplete="email" placeholder="voce@email.com"
            aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "register-email-error" : undefined}
            {...registerField("email")} />
        </label>
        {errors.email && <span id="register-email-error" className="field-error" role="alert">{errors.email.message}</span>}
        <label htmlFor="register-password">Senha
          <input id="register-password" type="password" autoComplete="new-password" placeholder="Crie uma senha forte"
            aria-invalid={Boolean(errors.password)} aria-describedby="password-requirements"
            {...registerField("password")} />
        </label>
        <ul className="password-checklist" id="password-requirements" aria-label="Requisitos da senha">
          {passwordRequirements.map((requirement) => {
            const satisfied = requirement.test(password);
            return (
              <li key={requirement.key} className={satisfied ? "met" : ""}>
                <span aria-hidden="true">{satisfied ? "✓" : "○"}</span>
                {requirement.label}
              </li>
            );
          })}
        </ul>
        {errors.password && <span className="field-error" role="alert">{errors.password.message}</span>}
        <label htmlFor="register-confirm-password">Confirmar senha
          <input id="register-confirm-password" type="password" autoComplete="new-password" placeholder="Repita a senha"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "register-confirm-password-error" : undefined}
            {...registerField("confirmPassword")} />
        </label>
        {errors.confirmPassword && <span id="register-confirm-password-error" className="field-error" role="alert">{errors.confirmPassword.message}</span>}
        {error && <div className="alert" role="alert" aria-live="polite">{error}</div>}
        <button className="btn primary" disabled={!isValid || isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting && <Spinner label="Criando conta" />}
          {isSubmitting ? "Criando..." : "Criar conta"}
        </button>
      </form>
      <GoogleSection onError={handleGoogleError} />
    </Shell>
  );
}