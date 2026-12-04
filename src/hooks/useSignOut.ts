import { signOut } from "firebase/auth";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/firebaseConfig";
import { clearUser } from "../store/slices/user/userSlice";
import { useAppDispatch } from "./hooks";

/**
 * Ends the current session: closes it in Firebase Auth, drops the user from the
 * store so every guarded surface loses access, and leaves the app on the login
 * route. The Redux state is only cleared once Firebase confirmed the sign out,
 * so a failed call keeps the session usable instead of stranding the user.
 */
export const useSignOut = () => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const signOutSession = async () => {
    if (pending) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      await signOut(auth);
      dispatch(clearUser());
      navigate("/", { replace: true });
    } catch (signOutError) {
      console.error("Error al cerrar sesión:", signOutError);
      setError("No pudimos cerrar la sesión. Por favor, intentá de nuevo.");
    } finally {
      setPending(false);
    }
  };

  return { signOutSession, pending, error };
};
