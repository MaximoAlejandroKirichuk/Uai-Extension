import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { EventDetail } from "./presentation/screens/EventDetail";
import { Home } from "./presentation/screens/Home";
import { Login } from "./presentation/screens/Login"
import { useSessionRestore } from "./hooks/useSessionRestore";
import { RootState } from "./store/store";


function App() {
  const {value} = useSelector((state: RootState) => state.user);
  const { restoring } = useSessionRestore();
  // Guarded surfaces stay behind the session: without a user every internal
  // route falls back to the login screen.
  const guarded = (element: ReactNode) => (value.user ? element : <Navigate to="/" replace />);

  if (restoring) {
    // The Firebase session is still unknown: redirecting now would throw an
    // open session out of the module it was reloaded on.
    return (
      <div className="min-h-viewport grid place-items-center bg-[var(--color-surface)] px-4">
        <p role="status" className="text-sm text-[color:var(--color-text-muted)]">
          Restaurando la sesión…
        </p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={value.user ? <Navigate to="/Home" replace /> : <Login />} />
      {/* `/Home` keeps working as an entry point: Home redirects it to the
          first module so the active module is always addressable. */}
      <Route path="/Home" element={guarded(<Home />)} />
      <Route path="/Home/:moduleSlug" element={guarded(<Home />)} />
      <Route path="/Home/eventos/:id" element={guarded(<EventDetail />)} />
      <Route path="/Home/events/:id" element={guarded(<EventDetail />)} />
      <Route path="*" element={<Navigate to={value.user ? "/Home" : "/"} replace />} />
    </Routes>
  )
}

export default App
