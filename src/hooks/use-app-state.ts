"use client";

import { useCallback, useMemo, useState } from "react";
import { useEffect, useRef } from "react";
import {
  createDefaultState,
  loadState,
  saveState,
} from "@/lib/store";
import { loadRemoteState, saveRemoteState } from "@/lib/remote-state";
import type { AppState } from "@/lib/types";

type Updater = AppState | ((state: AppState) => AppState);

export function useAppState() {
  const [state, setState] = useState<AppState>(() =>
    typeof window === "undefined" ? createDefaultState() : loadState(),
  );
  const remoteReady = useRef(false);
  const saveChain = useRef(Promise.resolve());

  const queueRemoteSave = useCallback((next: AppState) => {
    if (!remoteReady.current) return;

    saveChain.current = saveChain.current
      .then(() => saveRemoteState(next))
      .catch(() => undefined)
      .then(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;

    void loadRemoteState()
      .then((remoteState) => {
        if (cancelled) return;
        remoteReady.current = true;
        setState((current) => {
          const next = {
            ...remoteState,
            sessions: current.sessions,
          };
          saveState(next);
          return next;
        });
      })
      .catch(() => {
        remoteReady.current = false;
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const updateState = useCallback((updater: Updater) => {
    setState((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      saveState(next);
      queueRemoteSave(next);
      return next;
    });
  }, [queueRemoteSave]);

  const resetDemo = useCallback(() => {
    const next = createDefaultState();
    saveState(next);
    setState(next);
    queueRemoteSave(next);
  }, [queueRemoteSave]);

  return useMemo(
    () => ({ state, updateState, resetDemo }),
    [resetDemo, state, updateState],
  );
}
