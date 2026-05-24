import type { AppState } from "./types";

export async function loadRemoteState() {
  const response = await fetch("/api/state", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Supabase load failed: ${response.status}`);
  }

  return (await response.json()) as AppState;
}

export async function saveRemoteState(state: AppState) {
  const response = await fetch("/api/state", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(state),
  });

  if (!response.ok) {
    throw new Error(`Supabase save failed: ${response.status}`);
  }

  return (await response.json()) as AppState;
}
