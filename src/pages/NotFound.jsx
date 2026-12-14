import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="not-found">
      <section className="not-found-card" aria-labelledby="not-found-title">
        <span className="not-found-code">404</span>
        <p className="not-found-eyebrow">Ops! Página não encontrada</p>
        <h1 id="not-found-title">Este caminho não existe.</h1>
        <p className="muted">
          Talvez o endereço esteja incorreto ou a página tenha sido movida.
        </p>
        <Link className="btn primary" to="/">Voltar ao início</Link>
      </section>
    </main>
  );
}
