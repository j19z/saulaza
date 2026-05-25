"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Plus, RotateCcw, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAppState } from "@/hooks/use-app-state";
import { GROUP_MATCHES, TEAMS, VENUES } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { joinQuiniela, makeQuiniela, normalizeCode, upsertQuiniela } from "@/lib/store";

export function HomePage() {
  const router = useRouter();
  const { state, updateState, resetDemo } = useAppState();
  const [joinCode, setJoinCode] = useState("SAULAZA");
  const [name, setName] = useState("");
  const [newName, setNewName] = useState("Polla Saulaza 2026");
  const [error, setError] = useState("");

  const demo = state.quinielas.SAULAZA;
  const heroVenue = VENUES.find((venue) => venue.id === "mexico-city") ?? VENUES[0];
  const featuredVenues = useMemo(() => VENUES.slice(0, 6), []);

  function submitJoin() {
    setError("");

    const joined = joinQuiniela(state, joinCode, name);
    if (joined.error || !joined.participant) {
      setError(joined.error ?? "No pudimos entrar a la quiniela.");
      return;
    }

    updateState(joined.state);
    router.push(`/q/${normalizeCode(joinCode)}`);
  }

  function onJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitJoin();
  }

  function submitCreate() {
    const quiniela = makeQuiniela(newName);
    updateState((current) => upsertQuiniela(current, quiniela));
    router.push(`/admin/${quiniela.quiniela.adminToken}`);
  }

  function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitCreate();
  }

  return (
    <AppShell>
      <section
        className="relative isolate overflow-hidden border-b border-black/10 bg-[#111915] text-white"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(8,22,17,.92), rgba(8,22,17,.64), rgba(8,22,17,.34)), url(${heroVenue.imageUrl})`,
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="mx-auto grid min-h-[620px] max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.28em] text-[#f0c15d]">
              Mundial 2026 · 48 equipos · 104 partidos
            </p>
            <h1 className="mt-5 text-4xl font-black leading-tight sm:text-6xl">
              Polla Saulaza 2026
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/82">
              Entra con el codigo del grupo, llena tus marcadores por fases y sigue la tabla con las reglas bondadosas: ganador o empate acertado, goles exactos y premios calculados.
            </p>
            <div className="mt-8 grid max-w-2xl grid-cols-3 gap-3 text-sm">
              <Metric label="Partidos de grupos" value={GROUP_MATCHES.length.toString()} />
              <Metric label="Equipos" value={TEAMS.length.toString()} />
              <Metric label="Sede inicial" value={formatDate("2026-06-11")} />
            </div>
          </div>

          <div className="grid gap-4">
            <form onSubmit={onJoin} className="rounded-lg border border-white/20 bg-white p-5 text-[#1d2521] shadow-2xl">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-[#b1422f]">
                <KeyRound size={16} />
                Entrar a un grupo
              </div>
              <div className="mt-5 grid gap-3">
                <label className="grid gap-1 text-sm font-semibold">
                  Codigo
                  <input
                    value={joinCode}
                    onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                    className="h-12 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 text-lg font-black uppercase tracking-[0.18em] outline-none focus:border-[#0b5d3d]"
                    placeholder="SAULAZA"
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Tu nombre
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="h-12 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 outline-none focus:border-[#0b5d3d]"
                    placeholder="Ej. Nombre Apellido"
                  />
                </label>
                {error ? <p className="text-sm font-semibold text-[#b1422f]">{error}</p> : null}
                <button
                  type="button"
                  onClick={submitJoin}
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0b5d3d] px-4 font-black text-white transition hover:bg-[#08482f]"
                >
                  Entrar
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>

            <form onSubmit={onCreate} className="rounded-lg border border-white/20 bg-[#fbfaf5]/95 p-5 text-[#1d2521] shadow-2xl">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-[#0b5d3d]">
                <Plus size={16} />
                Crear otra quiniela
              </div>
              <label className="mt-5 grid gap-1 text-sm font-semibold">
                Nombre del grupo
                <input
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  className="h-12 rounded-lg border border-black/15 bg-white px-3 outline-none focus:border-[#0b5d3d]"
                />
              </label>
              <button
                type="button"
                onClick={submitCreate}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#0b5d3d] bg-white px-4 font-black text-[#0b5d3d] transition hover:bg-[#e9f3ee]"
              >
                Crear y abrir admin
                <Sparkles size={18} />
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-black">Sedes y grupos</h2>
            <button
              onClick={resetDemo}
              className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-bold text-[#5b635f] hover:bg-[#f0ede4]"
            >
              <RotateCcw size={16} />
              Reiniciar demo
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {featuredVenues.map((venue) => (
              <article key={venue.id} className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
                <div
                  className="h-36 bg-[#d7d1c4]"
                  style={{
                    backgroundImage: `linear-gradient(180deg, transparent, rgba(0,0,0,.42)), url(${venue.imageUrl})`,
                    backgroundPosition: "center",
                    backgroundSize: "cover",
                  }}
                />
                <div className="p-4">
                  <h3 className="font-black">{venue.name}</h3>
                  <p className="text-sm text-[#657069]">
                    {venue.city}, {venue.country}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Demo listo</h2>
          <p className="mt-2 text-sm leading-6 text-[#657069]">
            Usa el codigo <span className="font-black tracking-[0.16em] text-[#1d2521]">SAULAZA</span>. El admin demo esta en{" "}
            <Link className="font-bold text-[#0b5d3d] underline" href="/admin/admin-demo">
              /admin/admin-demo
            </Link>
            .
          </p>
          <div className="mt-4 grid gap-3 text-sm">
            <div className="rounded-lg bg-[#f6f4ef] p-3">
              <span className="block font-black">{demo?.participants.length ?? 0} participantes</span>
              <span className="text-[#657069]">incluye datos de prueba</span>
            </div>
            <div className="rounded-lg bg-[#f6f4ef] p-3">
              <span className="block font-black">Reglas 6 + 3 + 3</span>
              <span className="text-[#657069]">ganador/empate y goles exactos</span>
            </div>
          </div>
        </aside>
      </section>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/20 bg-white/10 p-3 backdrop-blur">
      <span className="block text-2xl font-black">{value}</span>
      <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">{label}</span>
    </div>
  );
}
