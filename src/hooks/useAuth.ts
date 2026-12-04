import { signInAnonymously, signInWithEmailAndPassword } from "firebase/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/firebaseConfig";
import { mapFirebaseUser } from "../firebase/authUser";
import { setUser } from "../store/slices/user/userSlice";

export const useAuth = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestError, setGuestError] = useState<string | null>(null);
  const authPendingRef = useRef(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const completeSignIn = async (userFirebase: FirebaseUser) => {
    const userMapped = await mapFirebaseUser(userFirebase);
    dispatch(setUser(userMapped));
    navigate("/Home");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (authPendingRef.current) {
      return;
    }

    authPendingRef.current = true;
    setLoading(true);
    setError(null);
    setGuestError(null);

    const { email, password } = formData;

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await completeSignIn(userCredential.user);
    } catch (authError) {
      console.error("Error de login:", authError);
      setError("Credenciales incorrectas. Por favor, intentá de nuevo.");
    } finally {
      authPendingRef.current = false;
      setLoading(false);
    }
  };

  const onGuestSignIn = async () => {
    if (authPendingRef.current) {
      return;
    }

    authPendingRef.current = true;
    setGuestLoading(true);
    setError(null);
    setGuestError(null);

    try {
      const userCredential = await signInAnonymously(auth);
      await completeSignIn(userCredential.user);
    } catch (authError) {
      console.error("Error de acceso invitado:", authError);
      setGuestError("No pudimos iniciar el acceso invitado. Por favor, intentá de nuevo.");
    } finally {
      authPendingRef.current = false;
      setGuestLoading(false);
    }
  };

  return {
    formData,
    loading,
    error,
    guestLoading,
    guestError,
    onSubmit,
    onGuestSignIn,
    onInputChange,
  };
};
