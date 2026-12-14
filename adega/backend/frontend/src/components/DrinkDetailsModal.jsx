import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useAuth } from "../auth/AuthContext";
import { calculateFinalPrice, formatBRL } from "./DrinkCard";

function normalizeStringList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function DrinkDetailsModal({ bebida, onClose, onNotify, onReviewSubmitted }) {
  const { isAuthenticated, usuario } = useAuth();
  const [comentarios, setComentarios] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [nota, setNota] = useState(5);
  const [texto, setTexto] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imagemComErro, setImagemComErro] = useState(false);

  const bebidaId = bebida?._id || bebida?.id;
  const drinks = normalizeStringList(bebida?.possibilidadesDrinks);
  const harmonizacoes = normalizeStringList(bebida?.combinacoesComidas);
  const precoOriginal = Number(bebida?.preco) || 0;
  const temDesconto = Boolean(bebida?.emDesconto) && Number(bebida?.percentualDesconto) > 0;
  const precoFinal = calculateFinalPrice(bebida);
  const urlImagemLimpa = typeof bebida?.imagemUrl === "string" ? bebida.imagemUrl.trim() : "";

  useEffect(() => {
    setImagemComErro(false);
  }, [bebidaId, urlImagemLimpa]);

  useEffect(() => {
    if (!bebidaId) return;
    let active = true;
    async function loadComentarios() {
      setLoadingComments(true);
      try {
        const data = await apiRequest(`/comentarios?bebidaId=${encodeURIComponent(bebidaId)}`);
        const list = Array.isArray(data)
          ? data
          : data?.comentarios || data?.avaliacoes || data?.data || [];
        if (active) setComentarios(list);
      } catch (err) {
        if (active) onNotify?.("error", err.message || "Erro ao carregar comentários.");
      } finally {
        if (active) setLoadingComments(false);
      }
    }
    loadComentarios();
    return () => {
      active = false;
    };
  }, [bebidaId]);

  if (!bebida) return null;

  async function handleAddComment(e) {
    e.preventDefault();
    if (!isAuthenticated) {
      onNotify?.("error", "Faça login para enviar uma avaliação ou comentário.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiRequest("/comentarios", {
        method: "POST",
        requireAuth: true,
        body: {
          bebidaId,
          nota: Number(nota),
          comentario: texto.trim(),
          texto: texto.trim(),
        },
      });

      const novoItem = created?.comentario || created?.data || created || {
        _id: String(Date.now()),
        nota: Number(nota),
        comentario: texto.trim(),
        autor: usuario?.nome || "Usuário",
      };

      setComentarios((prev) => [novoItem, ...prev]);
      setTexto("");
      setNota(5);
      onNotify?.("success", "Avaliação publicada com sucesso!");
      onReviewSubmitted?.();
    } catch (err) {
      onNotify?.("error", err.message || "Não foi possível publicar o comentário.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes de ${bebida.nome}`}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.78)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 50,
        overflowY: "auto",
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: 680,
          maxHeight: "90vh",
          overflowY: "auto",
          display: "grid",
          gap: 18,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
              {bebida.tipo && <span className="badge badge-gold">{bebida.tipo}</span>}
              {bebida.categoriaBacklog && (
                <span className="badge badge-wine">{bebida.categoriaBacklog}</span>
              )}
              {temDesconto && (
                <span className="badge badge-promo">-{bebida.percentualDesconto}% OFF</span>
              )}
            </div>
            <h2 style={{ fontSize: "1.4rem" }}>{bebida.nome}</h2>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Fechar
          </button>
        </div>

        {urlImagemLimpa && !imagemComErro && (
          <div
            style={{
              width: "100%",
              maxHeight: 280,
              borderRadius: "var(--radius-sm)",
              overflow: "hidden",
              background: "var(--bg-surface-elevated)",
              border: "1px solid var(--border-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={urlImagemLimpa}
              alt={bebida.nome || "Imagem da bebida"}
              onError={() => setImagemComErro(true)}
              style={{
                width: "100%",
                maxHeight: 280,
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "baseline" }}>
          <div>
            {temDesconto ? (
              <>
                <span
                  style={{
                    color: "var(--text-muted)",
                    textDecoration: "line-through",
                    marginRight: 8,
                  }}
                >
                  {formatBRL(precoOriginal)}
                </span>
                <strong style={{ fontSize: "1.3rem", color: "var(--accent-promo)" }}>
                  {formatBRL(precoFinal)}
                </strong>
              </>
            ) : (
              <strong style={{ fontSize: "1.3rem", color: "var(--accent-gold)" }}>
                {formatBRL(precoOriginal)}
              </strong>
            )}
          </div>
          <div style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Média: <strong>★ {Number(bebida.mediaNota ?? 0).toFixed(1)}</strong> (
            {bebida.totalAvaliacoes ?? 0} avaliações)
          </div>
        </div>

        {bebida.descricao && (
          <div>
            <h3 style={{ fontSize: "1rem", marginBottom: 6 }}>Descrição</h3>
            <p style={{ color: "var(--text-secondary)" }}>{bebida.descricao}</p>
          </div>
        )}

        {drinks.length > 0 && (
          <div>
            <h3 style={{ fontSize: "1rem", marginBottom: 8 }}>
              Possibilidades de drinks / formas de servir
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {drinks.map((item) => (
                <span key={item} className="badge badge-gold">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {harmonizacoes.length > 0 && (
          <div>
            <h3 style={{ fontSize: "1rem", marginBottom: 8 }}>
              Combinações com comidas / harmonizações
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {harmonizacoes.map((item) => (
                <span key={item} className="badge badge-wine">
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 16 }}>
          <h3 style={{ fontSize: "1.05rem", marginBottom: 12 }}>Avaliações e comentários</h3>

          {isAuthenticated ? (
            <form onSubmit={handleAddComment} style={{ display: "grid", gap: 10, marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <label htmlFor="nota-select" style={{ fontSize: "0.9rem" }}>
                  Sua nota:
                </label>
                <select
                  id="nota-select"
                  className="select"
                  style={{ width: 120 }}
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} ★
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                className="textarea"
                rows={3}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Compartilhe suas impressões, aroma, sabor ou ocasião ideal..."
                required
              />

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Enviando..." : "Publicar avaliação"}
              </button>
            </form>
          ) : (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 14 }}>
              Faça login para deixar sua avaliação e comentário.
            </p>
          )}

          {loadingComments ? (
            <p style={{ color: "var(--text-secondary)" }}>Carregando comentários...</p>
          ) : comentarios.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Ainda não há comentários para esta bebida.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {comentarios.map((c, idx) => (
                <div
                  key={c._id || c.id || idx}
                  style={{
                    background: "var(--bg-surface-elevated)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-sm)",
                    padding: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 4,
                      fontSize: "0.85rem",
                    }}
                  >
                    <strong>{c.autor || c.usuario?.nome || c.nomeUsuario || "Cliente"}</strong>
                    {c.nota !== undefined && (
                      <span style={{ color: "var(--accent-gold)" }}>★ {c.nota}</span>
                    )}
                  </div>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                    {c.comentario || c.texto || c.mensagem || ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}