import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useAuth } from "../auth/AuthContext";
import { formatBRL } from "./DrinkCard";

const INITIAL_FORM = {
  nome: "",
  tipo: "Cerveja",
  categoriaBacklog: "Prateleira",
  preco: "",
  emDesconto: false,
  percentualDesconto: 0,
  imagemUrl: "",
  possibilidadesDrinksText: "",
  combinacoesComidasText: "",
  descricao: "",
};

function parseListField(text) {
  return String(text || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatListField(list) {
  if (Array.isArray(list)) return list.join(", ");
  return typeof list === "string" ? list : "";
}

export function AdminPanel({ onNotify, onCatalogChanged }) {
  const { isAdmin } = useAuth();
  const [bebidas, setBebidas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [previewComErro, setPreviewComErro] = useState(false);

  const urlImagemAtual = typeof form.imagemUrl === "string" ? form.imagemUrl.trim() : "";

  useEffect(() => {
    setPreviewComErro(false);
  }, [urlImagemAtual]);

  async function fetchAdminData() {
    try {
      const [bebidasRes, usuariosRes] = await Promise.all([
        apiRequest("/bebidas"),
        apiRequest("/usuarios", { requireAuth: true }),
      ]);
      const listaBebidas = Array.isArray(bebidasRes)
        ? bebidasRes
        : bebidasRes?.bebidas || bebidasRes?.data || [];
      const listaUsuarios = Array.isArray(usuariosRes)
        ? usuariosRes
        : usuariosRes?.usuarios || usuariosRes?.data || [];

      setBebidas(listaBebidas);
      setUsuarios(listaUsuarios);
    } catch (err) {
      onNotify?.("error", err.message || "Erro ao carregar dados administrativos.");
    }
  }

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="container">
        <div className="card">
          <h2>Acesso restrito</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: 6 }}>
            Esta área é exclusiva para usuários com perfil <strong>admin</strong>.
          </p>
        </div>
      </div>
    );
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function startEdit(bebida) {
    setEditingId(bebida._id || bebida.id);
    setForm({
      nome: bebida.nome || "",
      tipo: bebida.tipo || "",
      categoriaBacklog: bebida.categoriaBacklog || "Prateleira",
      preco: bebida.preco ?? "",
      emDesconto: Boolean(bebida.emDesconto),
      percentualDesconto: bebida.percentualDesconto ?? 0,
      imagemUrl: bebida.imagemUrl || "",
      possibilidadesDrinksText: formatListField(bebida.possibilidadesDrinks),
      combinacoesComidasText: formatListField(bebida.combinacoesComidas),
      descricao: bebida.descricao || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(INITIAL_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      nome: form.nome.trim(),
      tipo: form.tipo.trim(),
      categoriaBacklog: form.categoriaBacklog,
      preco: Number(form.preco),
      emDesconto: Boolean(form.emDesconto),
      percentualDesconto: form.emDesconto ? Number(form.percentualDesconto) || 0 : 0,
      imagemUrl: urlImagemAtual,
      possibilidadesDrinks: parseListField(form.possibilidadesDrinksText),
      combinacoesComidas: parseListField(form.combinacoesComidasText),
      descricao: form.descricao.trim(),
    };

    try {
      if (editingId) {
        await apiRequest(`/bebidas/${encodeURIComponent(editingId)}`, {
          method: "PUT",
          requireAuth: true,
          body: payload,
        });
        onNotify?.("success", "Bebida atualizada com sucesso!");
      } else {
        await apiRequest("/bebidas", {
          method: "POST",
          requireAuth: true,
          body: payload,
        });
        onNotify?.("success", "Bebida cadastrada com sucesso!");
      }

      cancelEdit();
      await fetchAdminData();
      onCatalogChanged?.();
    } catch (err) {
      onNotify?.("error", err.message || "Falha ao salvar bebida.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(bebida) {
    const id = bebida._id || bebida.id;
    if (!id) return;
    try {
      await apiRequest(`/bebidas/${encodeURIComponent(id)}`, {
        method: "DELETE",
        requireAuth: true,
      });
      if (editingId === id) cancelEdit();
      onNotify?.("success", `Bebida "${bebida.nome}" excluída.`);
      await fetchAdminData();
      onCatalogChanged?.();
    } catch (err) {
      onNotify?.("error", err.message || "Falha ao excluir bebida.");
    }
  }

  return (
    <section className="container" style={{ display: "grid", gap: 24 }}>
      <div className="card">
        <h2 style={{ marginBottom: 4 }}>
          {editingId ? "Editar Bebida" : "Cadastrar Nova Bebida"}
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: 16 }}>
          Gerencie cervejas, vinhos, destilados, drinks ou bebidas não alcoólicas.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
            }}
          >
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                Nome *
              </label>
              <input
                className="input"
                name="nome"
                value={form.nome}
                onChange={handleChange}
                placeholder="Ex.: Malbec Reserva ou IPA Artesanal"
                required
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                Tipo *
              </label>
              <input
                className="input"
                name="tipo"
                list="tipos-sugeridos"
                value={form.tipo}
                onChange={handleChange}
                placeholder="Ex.: Cerveja, Vinho, Destilado, Não Alcoólica"
                required
              />
              <datalist id="tipos-sugeridos">
                <option value="Cerveja" />
                <option value="Vinho" />
                <option value="Destilado" />
                <option value="Não Alcoólica" />
                <option value="Drink / Pronto" />
              </datalist>
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                Categoria de Backlog *
              </label>
              <select
                className="select"
                name="categoriaBacklog"
                value={form.categoriaBacklog}
                onChange={handleChange}
              >
                <option value="Aguardo">Aguardo</option>
                <option value="Prateleira">Prateleira</option>
                <option value="Lixo">Lixo</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                Preço (R$) *
              </label>
              <input
                className="input"
                type="number"
                step="0.01"
                min="0"
                name="preco"
                value={form.preco}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
              URL da imagem (http:// ou https://)
            </label>
            <input
              className="input"
              type="url"
              name="imagemUrl"
              value={form.imagemUrl}
              onChange={handleChange}
              placeholder="https://exemplo.com/imagem-da-bebida.jpg"
            />
            {urlImagemAtual && (
              <div
                style={{
                  marginTop: 8,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  fontSize: "0.82rem",
                  color: "var(--text-secondary)",
                }}
              >
                {!previewComErro ? (
                  <img
                    src={urlImagemAtual}
                    alt="Prévia da bebida"
                    onError={() => setPreviewComErro(true)}
                    style={{
                      width: 64,
                      height: 64,
                      objectFit: "cover",
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  />
                ) : (
                  <span>Não foi possível carregar a prévia dessa URL.</span>
                )}
              </div>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              alignItems: "center",
            }}
          >
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                name="emDesconto"
                checked={form.emDesconto}
                onChange={handleChange}
              />
              Em desconto
            </label>

            {form.emDesconto && (
              <div>
                <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                  Percentual de desconto (%)
                </label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  max="100"
                  name="percentualDesconto"
                  value={form.percentualDesconto}
                  onChange={handleChange}
                />
              </div>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 12,
            }}
          >
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                Possibilidades de drinks (separadas por vírgula)
              </label>
              <input
                className="input"
                name="possibilidadesDrinksText"
                value={form.possibilidadesDrinksText}
                onChange={handleChange}
                placeholder="Ex.: Gin Tônica, Negroni, Puro com gelo"
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
                Combinações com comidas (separadas por vírgula)
              </label>
              <input
                className="input"
                name="combinacoesComidasText"
                value={form.combinacoesComidasText}
                onChange={handleChange}
                placeholder="Ex.: Queijos curados, Carnes grelhadas, Petiscos"
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: "0.85rem" }}>
              Descrição
            </label>
            <textarea
              className="textarea"
              rows={3}
              name="descricao"
              value={form.descricao}
              onChange={handleChange}
              placeholder="Notas sensoriais, origem, volume ou observações..."
            />
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? "Salvando..."
                : editingId
                ? "Salvar alterações"
                : "Cadastrar bebida"}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                Cancelar edição
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Bebidas cadastradas ({bebidas.length})</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {bebidas.map((bebida) => {
            const id = bebida._id || bebida.id;
            return (
              <div
                key={id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  padding: 12,
                  borderRadius: "var(--radius-sm)",
                  background: "var(--bg-surface-elevated)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div>
                  <strong>{bebida.nome}</strong>{" "}
                  <span className="badge badge-gold">{bebida.tipo}</span>{" "}
                  <span className="badge badge-wine">{bebida.categoriaBacklog}</span>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>
                    Preço: {formatBRL(bebida.preco)}
                    {bebida.emDesconto ? ` · Desconto: ${bebida.percentualDesconto}%` : ""}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => startEdit(bebida)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDelete(bebida)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Usuários cadastrados ({usuarios.length})</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {usuarios.map((user, index) => (
            <div
              key={user._id || user.id || user.email || index}
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
                padding: 10,
                borderRadius: "var(--radius-sm)",
                background: "var(--bg-surface-elevated)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div>
                <strong>{user.nome || "Sem nome"}</strong>
                <span style={{ color: "var(--text-secondary)", marginLeft: 8, fontSize: "0.9rem" }}>
                  {user.email}
                </span>
              </div>
              <span className={`badge ${user.tipo === "admin" ? "badge-gold" : "badge-nonalc"}`}>
                {user.tipo || "cliente"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}