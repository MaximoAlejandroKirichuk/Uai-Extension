import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "../firebase/firebaseConfig";
import { mapFirebaseUser } from "../firebase/authUser";
import { clearUser, setUser } from "../store/slices/user/userSlice";
import { useAppDispatch } from "./hooks";

/**
 * Keeps the store in sync with the Firebase session.
 *
 * Firebase keeps the session across reloads but the store does not, so without
 * this the portal dropped every open session on a refresh and no module URL
 * could be reopened. `restoring` stays true until the first state is known, so
 * the guarded routes do not bounce to the login screen before that.
 */
export const useSessionRestore = () => {
  const [restoring, setRestoring] = useState(true);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          dispatch(setUser(await mapFirebaseUser(firebaseUser)));
        } else {
          dispatch(clearUser());
        }
      } catch (restoreError) {
        console.error("Error al restaurar la sesión:", restoreError);
        dispatch(clearUser());
      } finally {
        setRestoring(false);
      }
    });

    return unsubscribe;
  }, [dispatch]);

  return { restoring };
};
