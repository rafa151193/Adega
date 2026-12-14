import React, { useState } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { AuthScreen } from "./components/AuthScreen";
import { CatalogScreen } from "./components/CatalogScreen";
import { DrinkDetailsModal } from "./components/DrinkDetailsModal";
import { AdminPanel } from "./components/AdminPanel";

function AdegaAppContent() {
  const { usuario, isAuthenticated, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("catalogo");
  const [selectedDrink, setSelectedDrink] = useState(null);
  const [catalogRefreshKey, setCatalogRefreshKey] = useState(0);
  const [feedback, setFeedback] = useState(null);

  function notify(type, message) {
    setFeedback({ type, message });
  }

  function refreshCatalog() {
    setCatalogRefreshKey((prev) => prev + 1);
  }

  function handleLogout() {
    logout();
    if (activeTab === "admin") {
      setActiveTab("catalogo");
    }
    notify("success", "Você saiu da sua conta.");
  }

  return (
    <div style={{ minHeight: "100vh", paddingBottom: 40 }}>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "rgba(18, 18, 18, 0.94)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="font-display" style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--accent-gold)" }}>
              ADEGA
            </span>
            {isAuthenticated && usuario?.nome && (
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                Olá, {usuario.nome}
              </span>
            )}
          </div>

          <nav style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              className={`btn ${activeTab === "catalogo" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setActiveTab("catalogo")}
            >
              Catálogo
            </button>

            {isAdmin && (
              <button
                type="button"
                className={`btn ${activeTab === "admin" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setActiveTab("admin")}
              >
                Painel Admin
              </button>
            )}

            {isAuthenticated ? (
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Sair
              </button>
            ) : (
              <button
                type="button"
                className={`btn ${activeTab === "auth" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setActiveTab("auth")}
              >
                Entrar / Cadastrar
              </button>
            )}
          </nav>
        </div>
      </header>

      {feedback && (
        <div className="container" style={{ paddingBottom: 0 }}>
          <div
            role="status"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              background:
                feedback.type === "success"
                  ? "rgba(34, 197, 94, 0.14)"
                  : "rgba(239, 68, 68, 0.14)",
              border: `1px solid ${
                feedback.type === "success"
                  ? "rgba(34, 197, 94, 0.45)"
                  : "rgba(239, 68, 68, 0.45)"
              }`,
              color: feedback.type === "success" ? "var(--success)" : "var(--danger)",
            }}
          >
            <span style={{ fontSize: "0.92rem", fontWeight: 500 }}>{feedback.message}</span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: "4px 10px", fontSize: "0.8rem" }}
              onClick={() => setFeedback(null)}
            >
              OK
            </button>
          </div>
        </div>
      )}

      <main>
        {activeTab === "catalogo" && (
          <CatalogScreen
            refreshKey={catalogRefreshKey}
            onOpenDetails={(drink) => setSelectedDrink(drink)}
            onNotify={notify}
          />
        )}

        {activeTab === "auth" && (
          <AuthScreen
            onSuccess={() => setActiveTab("catalogo")}
            onNotify={notify}
          />
        )}

        {activeTab === "admin" && (
          <AdminPanel
            onNotify={notify}
            onCatalogChanged={refreshCatalog}
          />
        )}
      </main>

      <DrinkDetailsModal
        bebida={selectedDrink}
        onClose={() => setSelectedDrink(null)}
        onNotify={notify}
        onReviewSubmitted={refreshCatalog}
      />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AdegaAppContent />
    </AuthProvider>
  );
}

export default App;
