"use client";

import { useCallback, useMemo, useState } from "react";
import {
  createDefaultState,
  loadState,
  saveState,
} from "@/lib/store";
import type { AppState } from "@/lib/types";

type Updater = AppState | ((state: AppState) => AppState);

export function useAppState() {
  const [state, setState] = useState<AppState>(() =>
    typeof window === "undefined" ? createDefaultState() : loadState(),
  );

  const updateState = useCallback((updater: Updater) => {
    setState((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      saveState(next);
      return next;
    });
  }, []);

  const resetDemo = useCallback(() => {
    const next = createDefaultState();
    saveState(next);
    setState(next);
  }, []);

  return useMemo(
    () => ({ state, updateState, resetDemo }),
    [resetDemo, state, updateState],
  );
}
