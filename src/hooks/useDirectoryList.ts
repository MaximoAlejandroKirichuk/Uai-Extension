import { useEffect } from "react";
import type { ActionCreatorWithPayload } from "@reduxjs/toolkit";
import { getDirectoryFichas } from "../api/directorioApi";
import { resolveDirectorySource } from "../api/directorySource";
import { subscribeToRealtimeList } from "../firebase/realtimeRepository";
import { useAppDispatch } from "./hooks";

interface DirectoryListOptions<T> {
  path: string;
  action: ActionCreatorWithPayload<T[]>;
  setLoadingAction?: ActionCreatorWithPayload<boolean>;
  setErrorAction?: ActionCreatorWithPayload<string | null>;
  errorMessage?: string;
  errorLabel?: string;
  mapItem?: (value: unknown, id: string) => T;
  transformItems?: (items: T[]) => T[];
}

/**
 * Loads one directory category into the store.
 *
 * Both sources end in the same three dispatches -- loading, then either the
 * list or the shared error state -- so the dashboards do not know where the
 * records came from. `VITE_DIRECTORY_SOURCE` picks the source and defaults to
 * Firebase; see `src/api/directorySource.ts` for why the API path is not the
 * default yet.
 *
 * The Firebase path stays subscribed and re-publishes on every change. The API
 * path is a single request, so a record created or deleted elsewhere only shows
 * up on the next mount.
 */
export const useDirectoryList = <T>(options: DirectoryListOptions<T>) => {
  const dispatch = useAppDispatch();
  const {
    action,
    errorLabel,
    errorMessage,
    mapItem,
    path,
    setErrorAction,
    setLoadingAction,
    transformItems,
  } = options;

  useEffect(() => {
    if (setLoadingAction) {
      dispatch(setLoadingAction(true));
    }

    if (setErrorAction) {
      dispatch(setErrorAction(null));
    }

    const publish = (items: T[]) => {
      dispatch(action(transformItems ? transformItems(items) : items));
    };

    const fail = (error: unknown) => {
      if (errorLabel) {
        console.error(`Error al obtener ${errorLabel}:`, error);
      } else {
        console.error(`Error reading ${path}:`, error);
      }

      if (setLoadingAction) {
        dispatch(setLoadingAction(false));
      }

      if (setErrorAction && errorMessage) {
        dispatch(setErrorAction(errorMessage));
      }
    };

    if (resolveDirectorySource() === "firebase") {
      const unsubscribe = subscribeToRealtimeList<T>({
        path,
        mapItem,
        onData: publish,
        onError: fail,
      });

      return () => unsubscribe();
    }

    // The request outlives a quick remount, so a late response from the
    // previous mount is dropped instead of overwriting the newer list.
    let active = true;

    getDirectoryFichas(path)
      .then((fichas) => {
        if (!active) {
          return;
        }

        publish(
          fichas.map(({ datos, id }) =>
            mapItem ? mapItem(datos, id) : ({ ...datos, id } as T)
          )
        );
      })
      .catch((error: unknown) => {
        if (active) {
          fail(error);
        }
      });

    return () => {
      active = false;
    };
  }, [action, dispatch, errorLabel, errorMessage, mapItem, path, setErrorAction, setLoadingAction, transformItems]);
};
