import { useAppSelector } from "../../../hooks/hooks";
import { useSignOut } from "../../../hooks/useSignOut";
import type { RootState } from "../../../store/store";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

/**
 * Header slot that names the account the portal is open with and lets it be
 * closed. Anonymous guests have no email, so they are named as guests instead
 * of showing an empty account.
 */
export const SessionSummary = () => {
  const user = useAppSelector((state: RootState) => state.user.value.user);
  const { signOutSession, pending, error } = useSignOut();

  if (!user) {
    return null;
  }

  const accountLabel = user.isAnonymous || !user.emailUser ? "Invitado" : user.emailUser;

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <div className="flex w-full items-center gap-3 sm:w-auto">
        <p className="min-w-0 flex-1 truncate text-sm sm:flex-none sm:max-w-[16rem]">
          <span className="text-[color:var(--color-text-muted)]">Sesión: </span>
          <span className="font-semibold text-[color:var(--color-text)]">{accountLabel}</span>
        </p>
        <button
          type="button"
          onClick={signOutSession}
          disabled={pending}
          className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[color:var(--color-border)] px-4 text-sm font-semibold text-[color:var(--color-text)] transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
        >
          {pending ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-[color:var(--color-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
};
