import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { EventDetail } from "./presentation/screens/EventDetail";
import { Home } from "./presentation/screens/Home";
import { Login } from "./presentation/screens/Login"
import { RootState } from "./store/store";


function App() {
  const {value} = useSelector((state: RootState) => state.user);
  // Guarded surfaces stay behind the session: without a user every internal
  // route falls back to the login screen.
  const guarded = (element: ReactNode) => (value.user ? element : <Navigate to="/" replace />);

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
