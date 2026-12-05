import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Incubadora } from "../../../core/entities/incubadora.entity";
import { useAppSelector } from "../../../hooks/hooks";
import { RootState } from "../../../store/store";
import {
  fetchIncubadoras,
  setError,
  setLoading,
} from "../../../store/slices/incubadoras/incubadorasSlice";
import { useDirectoryList } from "../../../hooks/useDirectoryList";
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  RecordCountChip,
  SectionHeader,
} from "../internal-shell";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

/* 44px minimum touch target. The negative margin keeps the enlarged hit area
   from pushing the text away from the card's own padding edge. */
const CONTACT_LINK_CLASS = `-mx-2 inline-flex min-h-11 items-center break-all rounded-xl px-2 text-sm font-medium text-[color:var(--color-brand)] underline decoration-[color:var(--color-border)] underline-offset-4 transition hover:opacity-80 ${FOCUS_RING}`;

const getText = (value?: string) => value?.trim() || "-";

const getSearchableText = (incubadora: Incubadora) =>
  [
    incubadora.nombre,
    incubadora.cuit,
    incubadora.nombreResponsable,
    incubadora.emailResponsable,
    incubadora.localidad,
    incubadora.provincia,
  ]
    .join(" ")
    .toLowerCase();

const compareByRegistration = (a: Incubadora, b: Incubadora) => {
  const first = Number(a.nroInscripcion);
  const second = Number(b.nroInscripcion);

  if (Number.isFinite(first) && Number.isFinite(second)) {
    return first - second;
  }

  return a.nroInscripcion.localeCompare(b.nroInscripcion);
};

const sortByRegistration = (items: Incubadora[]) =>
  [...items].sort(compareByRegistration);

const CardField = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="min-w-0">
    <dt className="text-xs font-semibold uppercase tracking-wide text-[color:var(--color-text-muted)]">
      {label}
    </dt>
    <dd className="mt-0.5 break-words text-sm text-[color:var(--color-text)]">{children}</dd>
  </div>
);

/**
 * Contact value for the card list: a tappable `mailto:`/`tel:` link when there
 * is something to dial or write to, and the same "-" placeholder as the table
 * when the record carries no value.
 */
const ContactValue = ({
  scheme,
  value,
}: {
  scheme: "mailto" | "tel";
  value?: string;
}) => {
  const text = value?.trim();

  if (!text) {
    return <span>-</span>;
  }

  const target = scheme === "tel" ? text.replace(/[^+\d]/g, "") : text;

  if (!target) {
    return <span>{text}</span>;
  }

  return (
    <a href={`${scheme}:${target}`} className={CONTACT_LINK_CLASS}>
      {text}
    </a>
  );
};

/**
 * Small-viewport row. The eight-column table needs 1100px to stay readable, so
 * below `md` the same record is stacked instead of scrolled sideways.
 */
const IncubadoraCard = ({ incubadora }: { incubadora: Incubadora }) => (
  <article className="rounded-[var(--radius-surface-inner)] border border-[color:var(--color-border)] bg-white p-4 shadow-sm">
    <header className="space-y-1">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--color-text-muted)]">
        Nro {getText(incubadora.nroInscripcion)}
      </p>
      <h3 className="text-pretty break-words text-base font-semibold leading-tight text-[color:var(--color-brand)]">
        {getText(incubadora.nombre)}
      </h3>
    </header>

    <dl className="mt-4 grid gap-3 sm:grid-cols-2">
      <CardField label="Provincia">{getText(incubadora.provincia)}</CardField>
      <CardField label="Localidad">{getText(incubadora.localidad)}</CardField>
      <CardField label="CUIT">{getText(incubadora.cuit)}</CardField>
      <CardField label="Responsable">{getText(incubadora.nombreResponsable)}</CardField>
      <CardField label="Email">
        <ContactValue scheme="mailto" value={incubadora.emailResponsable} />
      </CardField>
      <CardField label="Telefono">
        <ContactValue scheme="tel" value={incubadora.telefonoResponsable} />
      </CardField>
    </dl>
  </article>
);

export const DashboardIncubadoras = () => {
  const { incubadoras, loading, error } = useAppSelector(
    (state: RootState) => state.incubadoras
  );

  const [busqueda, setBusqueda] = useState("");
  const [provincia, setProvincia] = useState("");

  useDirectoryList<Incubadora>({
    path: "incubadoras",
    action: fetchIncubadoras,
    setLoadingAction: setLoading,
    setErrorAction: setError,
    errorMessage: "No se pudieron cargar las incubadoras.",
    errorLabel: "incubadoras",
    transformItems: sortByRegistration,
  });

  const provincias = useMemo(
    () =>
      Array.from(
        new Set(
          incubadoras
            .map((incubadora) => incubadora.provincia?.trim())
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b)),
    [incubadoras]
  );

  const incubadorasFiltradas = useMemo(() => {
    const busquedaNormalizada = busqueda.trim().toLowerCase();

    return incubadoras.filter((incubadora) => {
      const coincideBusqueda = busquedaNormalizada
        ? getSearchableText(incubadora).includes(busquedaNormalizada)
        : true;
      const coincideProvincia = provincia
        ? incubadora.provincia === provincia
        : true;

      return coincideBusqueda && coincideProvincia;
    });
  }, [busqueda, incubadoras, provincia]);

  const hasFilters = busqueda.trim() !== "" || provincia !== "";
  const hasNoResults = !loading && !error && incubadorasFiltradas.length === 0;

  return (
    <div className="space-y-6 pb-20">
      <SectionHeader
        title="Dashboard de Incubadoras"
        description="Revise el conjunto de datos de incubadoras actual y filtre por nombre o provincia sin cambiar el formato tabular."
        actions={
          <RecordCountChip total={incubadoras?.length ?? 0} visible={incubadorasFiltradas.length} />
        }
      />

      <div className="rounded-[1.75rem] border border-[color:var(--color-border)] bg-[var(--color-surface-elevated)] p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-[color:var(--color-text-muted)]">
                Buscar por nombre, CUIT, responsable, email o localidad
              </span>
              <input
                type="text"
                placeholder="Buscar incubadoras"
                className="w-full rounded-2xl border border-[color:var(--color-input-border)] bg-white px-4 py-3 text-base text-[color:var(--color-text)] sm:text-sm transition placeholder:text-[color:var(--color-text-muted)] focus-visible:border-[color:var(--color-focus)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-[color:var(--color-text-muted)]">
                Filtrar por provincia
              </span>
              <select
                className="w-full rounded-2xl border border-[color:var(--color-input-border)] bg-white px-4 py-3 text-base text-[color:var(--color-text)] sm:text-sm transition focus-visible:border-[color:var(--color-focus)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
                value={provincia}
                onChange={(event) => setProvincia(event.target.value)}
              >
                <option value="">Todas las provincias</option>
                {provincias.map((provincia) => (
                  <option key={provincia} value={provincia}>
                    {provincia}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <CardGridSkeleton />
          ) : error ? (
            <ErrorState
              title="No se pudieron cargar las incubadoras"
              description="La lista de incubadoras no se pudo cargar en este momento. Intente nuevamente más tarde."
            />
          ) : hasNoResults ? (
            <EmptyState
              title="No se encontraron incubadoras"
              description={
                hasFilters
                  ? "No hay incubadoras que coincidan con la búsqueda o el filtro actual."
                  : "Aún no hay incubadoras cargadas."
              }
            />
          ) : (
            <>
              <ul aria-label="Incubadoras" className="space-y-3 md:hidden">
                {incubadorasFiltradas.map((incubadora) => (
                  <li key={incubadora.id}>
                    <IncubadoraCard incubadora={incubadora} />
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-x-auto rounded-[1.5rem] border border-[color:var(--color-border)] bg-white shadow-sm md:block">
                <table className="min-w-[1100px] w-full text-sm text-[color:var(--color-text)]">
                  <thead className="bg-[var(--color-surface-muted)] text-[color:var(--color-text)]">
                    <tr className="bg-[var(--color-surface-muted)]">
                      <th scope="col" className="px-3 py-3 text-left font-semibold">Nro</th>
                      {/* Pinned so the record stays identified while the other
                          six columns scroll under it. The right-edge shadow is
                          what signals that there is more table to the right. */}
                      <th
                        scope="col"
                        className="sticky left-0 z-10 bg-inherit px-3 py-3 text-left font-semibold shadow-[8px_0_8px_-6px_var(--color-input-border)]"
                      >
                        Nombre
                      </th>
                      <th scope="col" className="px-3 py-3 text-left font-semibold">Provincia</th>
                      <th scope="col" className="px-3 py-3 text-left font-semibold">Localidad</th>
                      <th scope="col" className="px-3 py-3 text-left font-semibold">CUIT</th>
                      <th scope="col" className="px-3 py-3 text-left font-semibold">Responsable</th>
                      <th scope="col" className="px-3 py-3 text-left font-semibold">Email</th>
                      <th scope="col" className="px-3 py-3 text-left font-semibold">Telefono</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incubadorasFiltradas.map((incubadora) => (
                      <tr
                        key={incubadora.id}
                        className="border-t border-[color:var(--color-border)] odd:bg-white even:bg-[var(--color-surface)]"
                      >
                        <td className="px-3 py-3 align-top">{getText(incubadora.nroInscripcion)}</td>
                        {/* `bg-inherit` takes the row's own stripe colour, so the
                            pinned cell stays opaque without duplicating it. */}
                        <td className="sticky left-0 z-10 bg-inherit px-3 py-3 align-top font-medium text-[color:var(--color-brand)] shadow-[8px_0_8px_-6px_var(--color-input-border)]">
                          {getText(incubadora.nombre)}
                        </td>
                        <td className="px-3 py-3 align-top">{getText(incubadora.provincia)}</td>
                        <td className="px-3 py-3 align-top">{getText(incubadora.localidad)}</td>
                        <td className="px-3 py-3 align-top">{getText(incubadora.cuit)}</td>
                        <td className="px-3 py-3 align-top">
                          {getText(incubadora.nombreResponsable)}
                        </td>
                        <td className="px-3 py-3 align-top">{getText(incubadora.emailResponsable)}</td>
                        <td className="px-3 py-3 align-top">
                          {getText(incubadora.telefonoResponsable)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
