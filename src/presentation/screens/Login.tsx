import { FOCUS_RING, Pressable } from "../components/Pressable";
import { useAuth } from "../../hooks/useAuth";

const LABEL_CLASS = "block text-sm font-medium text-[color:var(--color-text)]";

const INPUT_CLASS = `mt-1 w-full min-h-11 rounded-2xl border border-[color:var(--color-input-border)] bg-[var(--color-surface-elevated)] px-4 py-2.5 text-base text-[color:var(--color-text)] outline-none transition placeholder:text-[color:var(--color-text-muted)] focus:border-[color:var(--color-focus)] sm:text-sm ${FOCUS_RING}`;

const GUEST_NOTE_ID = "login-guest-note";

export const Login = () => {

  const {
    formData,
    loading,
    error,
    guestLoading,
    guestError,
    onSubmit,
    onGuestSignIn,
    onInputChange,
  } = useAuth();
  const authPending = loading || guestLoading;
  // Both sign-in paths clear the other message before they start, so a single
  // slot can carry whichever one is active and keep one error pattern.
  const feedback = error ?? guestError;

  return (
    <div className="flex min-h-viewport flex-col justify-center bg-[var(--color-surface)] text-[color:var(--color-text)] lg:grid lg:grid-cols-2">
      {/* Full-bleed brand column on wide screens, so the card never floats
          alone in the middle of an empty surface. */}
      <section className="m-4 rounded-[2rem] bg-[var(--color-brand)] px-6 py-7 text-[color:var(--color-brand-contrast)] shadow-sm sm:mx-6 sm:px-8 sm:py-9 lg:m-0 lg:flex lg:flex-col lg:justify-center lg:rounded-none lg:px-16 lg:py-16 lg:shadow-none">
        <div className="lg:max-w-lg">
          <p className="text-xs font-semibold tracking-wide uppercase opacity-80">
            Portal interno
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight lg:text-5xl">
            Extensión UAI
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 opacity-90 lg:text-base">
            Gestión de la información institucional del ecosistema emprendedor.
          </p>
        </div>
      </section>

      <div className="flex items-center justify-center px-4 pb-8 sm:px-6 lg:px-12 lg:py-12">
        <div className="w-full max-w-md rounded-[2rem] border border-[color:var(--color-border)] bg-[var(--color-surface-elevated)] p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">Iniciar sesión</h2>
          <p className="mt-1 text-sm leading-6 text-[color:var(--color-text-muted)]">
            Ingresá con tu cuenta institucional.
          </p>

          {/* The height is reserved so a message never pushes the form down. */}
          <div className="mt-2 min-h-14">
            {feedback && (
              <p
                role="alert"
                className="rounded-2xl border border-[color:var(--color-danger)]/30 bg-[color:var(--color-danger)]/10 px-3 py-2 text-sm leading-5 text-[color:var(--color-danger)]"
              >
                {feedback}
              </p>
            )}
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            <div>
              <label htmlFor="login-email" className={LABEL_CLASS}>
                Email
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={onInputChange}
                className={INPUT_CLASS}
                placeholder="tu@uai.edu.ar"
                required
              />
            </div>

            <div>
              <label htmlFor="login-password" className={LABEL_CLASS}>
                Password
              </label>
              <input
                id="login-password"
                type="password"
                name="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={onInputChange}
                className={INPUT_CLASS}
                placeholder="••••••••"
                required
              />
            </div>

            <Pressable
              type="submit"
              disabled={authPending}
              label={loading ? "Ingresando..." : "Ingresar"}
            />
          </form>

          <div className="mt-6 space-y-3 border-t border-[color:var(--color-border)] pt-6">
            <p id={GUEST_NOTE_ID} className="text-sm leading-6 text-[color:var(--color-text-muted)]">
              El acceso de invitado es de solo lectura: permite consultar la información, no editarla.
            </p>

            <Pressable
              variant="secondary"
              onClick={onGuestSignIn}
              disabled={authPending}
              describedBy={GUEST_NOTE_ID}
              label={guestLoading ? "Ingresando como invitado..." : "Continuar como invitado"}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
