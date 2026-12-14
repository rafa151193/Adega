import React, { useState } from "react";
import { useAuth } from "../auth/AuthContext";

export function AuthScreen({ onSuccess, onNotify }) {
  const { login, cadastrar, loading } = useAuth();
  const [mode, setMode] = useState("login");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      if (mode === "login") {
        await login({ email, senha });
        onNotify?.("success", "Login realizado com sucesso! Bem-vindo à Adega.");
      } else {
        await cadastrar({ nome, email, senha });
        onNotify?.("success", "Cadastro concluído com sucesso!");
      }
      setSenha("");
      onSuccess?.();
    } catch (err) {
      onNotify?.("error", err.message || "Falha na autenticação.");
    }
  }

  return (
    <div className="container" style={{ maxWidth: 460, paddingTop: 32 }}>
      <div className="card">
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <button
            type="button"
            className={`btn ${mode === "login" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1 }}
            onClick={() => setMode("login")}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`btn ${mode === "cadastro" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1 }}
            onClick={() => setMode("cadastro")}
          >
            Cadastrar
          </button>
        </div>

        <h2 style={{ marginBottom: 6 }}>
          {mode === "login" ? "Acessar sua conta" : "Criar conta na Adega"}
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: 20 }}>
          {mode === "login"
            ? "Entre para avaliar bebidas, comentar e gerenciar sua adega."
            : "Cadastre-se para acompanhar avaliações, harmonizações e novidades."}
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          {mode === "cadastro" && (
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                Nome completo
              </label>
              <input
                className="input"
                type="text"
                name="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Rafael Silva"
                required
              />
            </div>
          )}

          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
              E-mail
            </label>
            <input
              className="input"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
              Senha
            </label>
            <input
              className="input"
              type="password"
              name="senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? "Processando..."
              : mode === "login"
              ? "Entrar na Adega"
              : "Finalizar Cadastro"}
          </button>
        </form>
      </div>
    </div>
  );
}
