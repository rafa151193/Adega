import React, { useEffect, useState } from "react";

const BACKLOG_LABELS = {
  Aguardo: { text: "Aguardo", className: "badge-gold" },
  Prateleira: { text: "Prateleira", className: "badge-wine" },
  Pratilheira: { text: "Prateleira", className: "badge-wine" },
  Lixo: { text: "Lixo", className: "badge-nonalc" },
};

function isNonAlcoholic(tipo = "") {
  return /n[aã]o\s*alco[oó]lic|sem\s*[aá]lcool|suco|refrigerante|água|agua|chá|cha|energ[eé]tico/i.test(
    tipo
  );
}

export function formatBRL(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "R$ 0,00";
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function calculateFinalPrice(bebida) {
  const precoBase = Number(bebida?.preco) || 0;
  const desconto = Number(bebida?.percentualDesconto) || 0;
  if (bebida?.emDesconto && desconto > 0) {
    return Math.max(0, precoBase * (1 - desconto / 100));
  }
  return precoBase;
}

export function DrinkCard({ bebida, onSelect }) {
  const [imagemComErro, setImagemComErro] = useState(false);

  const precoOriginal = Number(bebida.preco) || 0;
  const temDesconto = Boolean(bebida.emDesconto) && Number(bebida.percentualDesconto) > 0;
  const precoFinal = calculateFinalPrice(bebida);
  const urlImagemLimpa = typeof bebida?.imagemUrl === "string" ? bebida.imagemUrl.trim() : "";

  const backlogBadge = BACKLOG_LABELS[bebida.categoriaBacklog] || {
    text: bebida.categoriaBacklog || "Sem categoria",
    className: "badge-gold",
  };

  useEffect(() => {
    setImagemComErro(false);
  }, [urlImagemLimpa]);

  return (
    <article
      className="card"
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 14,
      }}
    >
      <div>
        {urlImagemLimpa && !imagemComErro && (
          <div
            style={{
              width: "100%",
              height: 160,
              marginBottom: 12,
              borderRadius: "var(--radius-sm)",
              overflow: "hidden",
              background: "var(--bg-surface-elevated)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <img
              src={urlImagemLimpa}
              alt={bebida.nome || "Imagem da bebida"}
              loading="lazy"
              onError={() => setImagemComErro(true)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          {bebida.tipo && (
            <span
              className={`badge ${
                isNonAlcoholic(bebida.tipo) ? "badge-nonalc" : "badge-gold"
              }`}
            >
              {bebida.tipo}
            </span>
          )}
          <span className={`badge ${backlogBadge.className}`}>{backlogBadge.text}</span>
          {temDesconto && (
            <span className="badge badge-promo">-{bebida.percentualDesconto}% OFF</span>
          )}
        </div>

        <h3 style={{ fontSize: "1.1rem", marginBottom: 6 }}>{bebida.nome}</h3>

        {bebida.descricao && (
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.88rem",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {bebida.descricao}
          </p>
        )}
      </div>

      <div
        style={{
          borderTop: "1px solid var(--border-subtle)",
          paddingTop: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div>
          {temDesconto ? (
            <>
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  textDecoration: "line-through",
                }}
              >
                {formatBRL(precoOriginal)}
              </div>
              <div
                style={{
                  fontSize: "1.12rem",
                  fontWeight: 700,
                  color: "var(--accent-promo)",
                }}
              >
                {formatBRL(precoFinal)}
              </div>
            </>
          ) : (
            <div
              style={{
                fontSize: "1.12rem",
                fontWeight: 700,
                color: "var(--accent-gold)",
              }}
            >
              {formatBRL(precoOriginal)}
            </div>
          )}

          <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 2 }}>
            ★ {Number(bebida.mediaNota ?? 0).toFixed(1)} ({bebida.totalAvaliacoes ?? 0}{" "}
            {bebida.totalAvaliacoes === 1 ? "avaliação" : "avaliações"})
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onSelect(bebida)}
        >
          Detalhes
        </button>
      </div>
    </article>
  );
}