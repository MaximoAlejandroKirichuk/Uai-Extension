import type { User as FirebaseUser } from "firebase/auth";
import { User } from "../core/entities/user.entity";
import {
  resolveCanWrite,
  resolveReadonly,
} from "../core/entities/session-access";

/**
 * Maps a Firebase session to the user the store keeps.
 *
 * The ID token is refreshed so freshly assigned custom claims (e.g. `readonly`)
 * are always read from the backend instead of a stale cached token, and the
 * write capability is resolved with the centralized guard so the demo and the
 * guest accounts stay read-only even when the claim is missing.
 */
export const mapFirebaseUser = async (userFirebase: FirebaseUser): Promise<User> => {
  const tokenResult = await userFirebase.getIdTokenResult(true);
  const emailUser = userFirebase.email || "";
  const claimsReadonly = tokenResult.claims.readonly === true;
  const isAnonymous = userFirebase.isAnonymous === true;

  return {
    emailUser,
    token: tokenResult.token,
    localId: userFirebase.uid,
    readonly: resolveReadonly(emailUser, claimsReadonly, isAnonymous),
    canWrite: resolveCanWrite(emailUser, claimsReadonly, isAnonymous),
    isAnonymous,
  };
};
