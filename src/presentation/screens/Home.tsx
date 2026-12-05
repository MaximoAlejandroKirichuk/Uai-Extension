import { Navigate, useParams } from "react-router-dom";
import { InternalPortalShell, ModuleNav } from "../components/internal-shell";
import { useAppSelector } from "../../hooks/hooks";
import type { RootState } from "../../store/store";
import { resolveCanWrite } from "../../core/entities/session-access";
import { HOME_BASE_PATH } from "./homeModuleRoutes";
import { DEFAULT_HOME_MODULE_PATH, HOME_MODULES, findHomeModule } from "./homeModules";

export const Home = () => {
  // The active module is a route param, so a module can be opened directly,
  // reloaded and reached with the browser history.
  const { moduleSlug } = useParams<{ moduleSlug: string }>();
  // Derive write capability from the session user, preferring the centralized
  // demo-email guard so the readonly demo account stays readonly even when the
  // Firebase custom claim is missing or stale.
  const user = useAppSelector((state: RootState) => state.user.value.user);
  const canWrite = user
    ? resolveCanWrite(user.emailUser, user.readonly, user.isAnonymous)
    : false;
  const isReadOnlySession = !canWrite;

  const activeModule = findHomeModule(moduleSlug);

  if (!activeModule) {
    // Both `/Home` and an unknown slug land on the first module, replacing the
    // entry so the back button does not bounce against the redirect.
    return <Navigate to={DEFAULT_HOME_MODULE_PATH} replace />;
  }

  return (
    <InternalPortalShell
      title="Portal interno institucional"
      description="Seleccione un módulo para trabajar con las superficies internas actuales."
      navigation={<ModuleNav modules={HOME_MODULES} basePath={HOME_BASE_PATH} />}
      contentKey={activeModule.slug}
    >
      <div className="space-y-6">
        {isReadOnlySession ? (
          <section
            aria-label="Contexto de acceso de solo lectura"
            className="rounded-[var(--radius-surface-inner)] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <p className="font-semibold">
              {user?.isAnonymous ? "Acceso invitado de solo lectura" : "Acceso de solo lectura"}
            </p>
            <p className="mt-1">
              Podés consultar todos los módulos actuales, pero las acciones para crear, editar, eliminar, aprobar o subir datos están deshabilitadas.
            </p>
          </section>
        ) : null}
        {activeModule.render(canWrite)}
      </div>
    </InternalPortalShell>
  );
};
