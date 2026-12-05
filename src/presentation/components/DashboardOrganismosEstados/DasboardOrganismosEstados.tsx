import { useMemo, useState } from "react";
import { useAppSelector } from "../../../hooks/hooks";
import { RootState } from "../../../store/store";
import {
  fetchOrganismos,
  setError,
  setLoading,
} from "../../../store/slices/organismosEstados/organismosEstados";
import { OrganismoEstado } from "../../../core/entities/organismosEstado.entity";
import { ItemOrganismosEstados } from "./OrganismosEstados/ItemOrganismosEstados";
import { useDirectoryList } from "../../../hooks/useDirectoryList";
import { useDeleteConfirmation } from "../../../hooks/useDeleteConfirmation";
import {
  CARD_GRID_CLASS,
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  RecordCountChip,
  SectionHeader,
} from "../internal-shell";
import { ConfirmAction } from "../confirmation";

interface DashboardOrganismosProps {
  canWrite?: boolean;
}

export const DashboardOrganismos = ({ canWrite = true }: DashboardOrganismosProps) => {
  const { organismos, loading, error } = useAppSelector(
    (state: RootState) => state.organismos
  );

  const [busqueda, setBusqueda] = useState("");

  useDirectoryList<OrganismoEstado>({
    path: "organismosEstado",
    action: fetchOrganismos,
    setLoadingAction: setLoading,
    setErrorAction: setError,
    errorMessage: "No se pudieron cargar los registros.",
    errorLabel: "organismos",
  });

  const {
    selectedItem: selectedOrganismo,
    isDeleting,
    isOpen,
    requestDelete,
    confirmDelete,
    cancelDelete,
  } = useDeleteConfirmation<OrganismoEstado>({
    path: "organismosEstado",
    items: organismos ?? [],
    getId: (organismo) => organismo.id!,
    onSuccessMessage: "Organismo eliminado correctamente.",
    onErrorMessage: "Error al eliminar el organismo.",
    canWrite,
  });

  const organismosFiltrados = useMemo(() => {
    const busquedaNormalizada = busqueda.trim().toLowerCase();

    return (organismos ?? []).filter((organismo: OrganismoEstado) =>
      busquedaNormalizada ? organismo.nombre.toLowerCase().includes(busquedaNormalizada) : true
    );
  }, [busqueda, organismos]);

  const hasNoResults = !loading && !error && organismosFiltrados.length === 0;

  return (
    <div className="space-y-6 pb-20">
      <SectionHeader
        title="Dashboard de Organismos del Estado"
        description="Revise el conjunto de datos de organismos del estado actual, filtre por nombre y use la confirmación para las eliminaciones."
        actions={
          <RecordCountChip total={organismos?.length ?? 0} visible={organismosFiltrados.length} />
        }
      />

      <div className="rounded-[1.75rem] border border-[color:var(--color-border)] bg-[var(--color-surface-elevated)] p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
          <label className="space-y-2">
            <span className="text-sm font-medium text-[color:var(--color-text-muted)]">
              Buscar por nombre
            </span>
            <input
              type="text"
              placeholder="Buscar organismos"
              className="w-full rounded-2xl border border-[color:var(--color-input-border)] bg-white px-4 py-3 text-base text-[color:var(--color-text)] sm:text-sm transition placeholder:text-[color:var(--color-text-muted)] focus-visible:border-[color:var(--color-focus)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </label>
        </div>

        <div className="mt-6">
          {loading ? (
            <CardGridSkeleton />
          ) : error ? (
            <ErrorState
              title="No se pudieron cargar los registros"
              description="La lista de organismos del estado no se pudo cargar en este momento. Intente nuevamente más tarde."
            />
          ) : hasNoResults ? (
            <EmptyState
              title="No se encontraron registros"
              description={
                busqueda
                  ? "No hay registros que coincidan con la búsqueda actual."
                  : "Aún no hay registros de organismos del estado disponibles."
              }
            />
          ) : (
            <div className={CARD_GRID_CLASS}>
              {organismosFiltrados.map((organismo: OrganismoEstado) => (
                <ItemOrganismosEstados
                  key={organismo.id}
                  id={organismo.id!}
                  organismo={organismo}
                  onDelete={requestDelete}
                  canDelete={canWrite}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmAction
        open={isOpen}
        title={selectedOrganismo ? `¿Eliminar ${selectedOrganismo.nombre}?` : "¿Eliminar registro?"}
        description="Esta acción eliminará el registro seleccionado del nodo organismosEstado existente. Confirme solo si desea continuar."
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        pending={isDeleting}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
};
