import React, { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api";
import { DrinkCard } from "./DrinkCard";

const BACKLOG_OPTIONS = ["Todas", "Aguardo", "Pratilheira", "Lixo"];

export function CatalogScreen({ refreshKey, onOpenDetails, onNotify }) {
  const [bebidas, setBebidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [categoriaBacklog, setCategoriaBacklog] = useState("Todas");
  const [tipoSelecionado, setTipoSelecionado] = useState("Todos");
  const [apenasPromocao, setApenasPromocao] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadBebidas() {
      setLoading(true);
      try {
        const data = await apiRequest("/bebidas");
        const list = Array.isArray(data) ? data : data?.bebidas || data?.data || [];
        if (active) setBebidas(list);
      } catch (err) {
        if (active) onNotify?.("error", err.message || "Erro ao carregar o catálogo.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadBebidas();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const tiposDinamicos = useMemo(() => {
    const set = new Set();
    bebidas.forEach((item) => {
      if (item?.tipo && String(item.tipo).trim()) {
        set.add(String(item.tipo).trim());
      }
    });
    return ["Todos", ...Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [bebidas]);

  const bebidasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return bebidas.filter((item) => {
      const matchNome = !termo || String(item.nome || "").toLowerCase().includes(termo);
      const matchBacklog =
        categoriaBacklog === "Todas" || item.categoriaBacklog === categoriaBacklog;
      const matchTipo =
        tipoSelecionado === "Todos" ||
        String(item.tipo || "").trim() === tipoSelecionado;
      const matchPromo = !apenasPromocao || Boolean(item.emDesconto);
      return matchNome && matchBacklog && matchTipo && matchPromo;
    });
  }, [bebidas, busca, categoriaBacklog, tipoSelecionado, apenasPromocao]);

  return (
    <section className="container">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.5rem", marginBottom: 4 }}>Vitrine da Adega</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
          Cervejas, vinhos, destilados, drinks e opções não alcoólicas em um só lugar.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20, display: "grid", gap: 14 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          <input
            className="input"
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar bebida por nome..."
            aria-label="Buscar bebida por nome"
          />

          <select
            className="select"
            value={tipoSelecionado}
            onChange={(e) => setTipoSelecionado(e.target.value)}
            aria-label="Filtrar por tipo de bebida"
          >
            {tiposDinamicos.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo === "Todos" ? "Todos os tipos" : tipo}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {BACKLOG_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn ${categoriaBacklog === cat ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setCategoriaBacklog(cat)}
              >
                {cat === "Todas" ? "Todas as categorias" : cat}
              </button>
            ))}
          </div>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              fontSize: "0.9rem",
              color: "var(--accent-promo)",
              fontWeight: 500,
            }}
          >
            <input
              type="checkbox"
              checked={apenasPromocao}
              onChange={(e) => setApenasPromocao(e.target.checked)}
            />
            Somente em desconto
          </label>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: "center", padding: 36 }}>
          Carregando bebidas da adega...
        </div>
      ) : bebidasFiltradas.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 36 }}>
          <p style={{ color: "var(--text-secondary)", marginBottom: 12 }}>
            Nenhuma bebida encontrada com os filtros selecionados.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setBusca("");
              setCategoriaBacklog("Todas");
              setTipoSelecionado("Todos");
              setApenasPromocao(false);
            }}
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
            gap: 16,
          }}
        >
          {bebidasFiltradas.map((bebida) => (
            <DrinkCard
              key={bebida._id || bebida.id || bebida.nome}
              bebida={bebida}
              onSelect={onOpenDetails}
            />
          ))}
        </div>
      )}
    </section>
  );
}
