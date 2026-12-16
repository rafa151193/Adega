import { useAdega } from "./AdegaProvider";
import { zonas, type Bebida } from "@/lib/adega/types";
export function ZoneChecks({ bebida }: { bebida: Bebida }) {
  const { demo, listaDe, marcarZona, bloqueioPrateleira } = useAdega();
  if (demo) return null;
  const atual = listaDe(bebida._id);
  return (
    <div className="zone-checks" role="group" aria-label={`Organizar ${bebida.nome}`}>
      {zonas.map((zona) => {
        const bloqueio = bloqueioPrateleira(bebida, zona);
        return (
          <label key={zona} title={bloqueio ?? undefined} className={bloqueio ? "bloqueada" : ""}>
            <input
              type="checkbox"
              disabled={!!bloqueio}
              checked={atual === zona}
              onChange={(e) => void marcarZona(bebida._id, e.target.checked ? zona : null)}
            />
            {zona}
          </label>
        );
      })}
    </div>
  );
}
