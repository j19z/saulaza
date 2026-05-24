import { NextResponse } from "next/server";
import {
  createBrowserlessSupabaseClient,
  loadRemoteAppState,
  persistRemoteAppState,
} from "@/lib/supabase/app-state";
import type { AppState } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createBrowserlessSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured for this environment." },
      { status: 503 },
    );
  }

  try {
    const state = await loadRemoteAppState(supabase);
    return NextResponse.json(state, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to load Supabase state.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const supabase = createBrowserlessSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured for this environment." },
      { status: 503 },
    );
  }

  try {
    const state = (await request.json()) as AppState;
    await persistRemoteAppState(supabase, state);
    const nextState = await loadRemoteAppState(supabase);
    return NextResponse.json(nextState);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to save Supabase state.",
      },
      { status: 500 },
    );
  }
}
