"use client";

import { useState } from "react";
import { OlogbonLogo } from "../../components/OlogbonLogo";

const DEMO_EMAIL = "admin@ologbon.ai";
const DEMO_PASSWORD = "123456";

export default function LoginPage() {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleLogin() {
    setError("");
    setIsLoading(true);

    window.setTimeout(() => {
      const validLogin =
        email.trim().toLowerCase() === DEMO_EMAIL &&
        password.trim() === DEMO_PASSWORD;

      if (!validLogin) {
        setIsLoading(false);
        setError("Acesso de demonstração inválido. Use admin@ologbon.ai / 123456.");
        return;
      }

      window.location.assign("/intro");
    }, 450);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleLogin();
    }
  }

  return (
    <main className="login-page">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grid-noise" />

      <section className="login-shell">
        <div className="login-left">
          <header className="topbar">
            <OlogbonLogo />
            <span className="prototype-tag">Prototype</span>
          </header>

          <div className="login-copy">
            <p className="eyebrow">Lola · Ologbon AI Interface</p>
            <h1>Acesse a inteligência operacional da Ologbon.</h1>
            <p className="lead">
              Uma plataforma para orientar equipes, conectar conhecimento, simular ambientes
              e apoiar decisões no mundo físico.
            </p>
          </div>

          <div className="login-card">
            <div className="form-heading">
              <h2>Entrar na plataforma</h2>
              <p>Use o acesso de demonstração para visualizar a abertura da Lola.</p>
            </div>

            <label className="field-label" htmlFor="email">
              E-mail
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="email"
                placeholder="admin@ologbon.ai"
              />
            </label>

            <label className="field-label" htmlFor="password">
              Senha
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="current-password"
                placeholder="••••••"
              />
            </label>

            {error ? <p className="form-error">{error}</p> : null}

            <button className="primary-button" type="button" onClick={handleLogin} disabled={isLoading}>
              {isLoading ? "Preparando a Lola..." : "Entrar na plataforma"}
            </button>

            <div className="login-meta">
              <span>IA ativa</span>
              <span>Digital Twins</span>
              <span>Visão Computacional</span>
            </div>
          </div>
        </div>

        <aside className="lola-stage" aria-label="Lola, avatar inteligente da Ologbon">
          <div className="lola-card-glow" />
          <img src="/images/lola-login.png" alt="Lola, avatar da Ologbon" className="lola-image" />
          <div className="assistant-bubble">
            <span className="assistant-dot" />
            <p>Olá, eu sou a Lola. Depois do login, vou te apresentar a Ologbon.</p>
          </div>
          <div className="floating-input">
            <span className="checkbox" />
            <span className="placeholder">Pergunte à Lola sobre a operação</span>
            <span className="input-chip">AI</span>
          </div>
        </aside>
      </section>
    </main>
  );
}
