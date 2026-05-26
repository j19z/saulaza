"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Plus, RotateCcw, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAppState } from "@/hooks/use-app-state";
import { GROUP_MATCHES, TEAMS, VENUES } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { joinQuiniela, makeQuiniela, normalizeCode, upsertQuiniela } from "@/lib/store";
import {
  WORLD_CUP_LOGO_MARK,
  WORLD_CUP_LOGO_WORDMARK,
  WORLD_CUP_TROPHY_VISUAL,
  WORLD_CUP_VISUALS,
  type WorldCupVisual,
} from "@/lib/world-cup-assets";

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
        <div className="mx-auto grid min-h-[620px] w-full min-w-0 max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div className="w-full min-w-0 max-w-full sm:max-w-2xl">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div className="relative flex h-20 w-44 items-center justify-center rounded-lg border border-white/20 bg-white p-3 shadow-2xl">
                <Image
                  src={WORLD_CUP_LOGO_WORDMARK.imageUrl}
                  alt={WORLD_CUP_LOGO_WORDMARK.alt}
                  width={240}
                  height={107}
                  className="h-auto w-full object-contain"
                  priority
                />
              </div>
              <div className="grid h-20 w-20 grid-cols-2 overflow-hidden rounded-lg border border-white/20 shadow-2xl">
                <span className="bg-[#d93030]" />
                <span className="bg-[#0b5d3d]" />
                <span className="bg-[#1d4ed8]" />
                <span className="bg-[#f0c15d]" />
              </div>
            </div>
            <p className="text-sm font-bold uppercase tracking-[0.28em] text-[#f0c15d]">
              Mundial 2026 / 48 equipos / 104 partidos
            </p>
            <h1 className="mt-5 break-words text-4xl font-black leading-tight sm:text-6xl">
              Polla Saulaza 2026
            </h1>
            <p className="mt-5 max-w-xl break-words text-lg leading-8 text-white/82">
              Entra con el codigo del grupo, llena tus marcadores por fases y sigue la tabla con las reglas bondadosas: ganador o empate acertado, goles exactos y premios calculados.
            </p>
            <div className="mt-8 grid w-full max-w-full grid-cols-1 gap-3 text-sm sm:max-w-2xl sm:grid-cols-3">
              <Metric label="Partidos de grupos" value={GROUP_MATCHES.length.toString()} />
              <Metric label="Equipos" value={TEAMS.length.toString()} />
              <Metric label="Sede inicial" value={formatDate("2026-06-11")} />
            </div>
          </div>

          <div className="grid w-full min-w-0 gap-4">
            <form onSubmit={onJoin} className="w-full min-w-0 max-w-full rounded-lg border border-white/20 bg-white p-5 text-[#1d2521] shadow-2xl">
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
                    className="h-12 w-full min-w-0 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 text-lg font-black uppercase tracking-[0.18em] outline-none focus:border-[#0b5d3d]"
                    placeholder="SAULAZA"
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  Tu nombre
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="h-12 w-full min-w-0 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 outline-none focus:border-[#0b5d3d]"
                    placeholder="Ej. Nombre Apellido"
                  />
                </label>
                {error ? <p className="text-sm font-semibold text-[#b1422f]">{error}</p> : null}
                <button
                  type="button"
                  onClick={submitJoin}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0b5d3d] px-4 font-black text-white transition hover:bg-[#08482f]"
                >
                  Entrar
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>

            <form onSubmit={onCreate} className="w-full min-w-0 max-w-full rounded-lg border border-white/20 bg-[#fbfaf5]/95 p-5 text-[#1d2521] shadow-2xl">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-[#0b5d3d]">
                <Plus size={16} />
                Crear otra quiniela
              </div>
              <label className="mt-5 grid gap-1 text-sm font-semibold">
                Nombre del grupo
                <input
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  className="h-12 w-full min-w-0 rounded-lg border border-black/15 bg-white px-3 outline-none focus:border-[#0b5d3d]"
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
        <div className="absolute inset-x-0 bottom-0 h-2 bg-[linear-gradient(90deg,#d93030_0_25%,#0b5d3d_25%_50%,#1d4ed8_50%_75%,#f0c15d_75%_100%)]" />
      </section>

      <section className="border-b border-black/10 bg-[#101411] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#f0c15d]">
                Copas anteriores y leyendas
              </p>
              <h2 className="mt-3 max-w-3xl break-words text-2xl font-black sm:text-4xl">
                Mas fotos, mas copa, mas futbol.
              </h2>
            </div>
            <div className="relative hidden h-32 items-center justify-center rounded-lg border border-white/15 bg-white p-4 lg:flex">
              <Image
                src={WORLD_CUP_LOGO_MARK.imageUrl}
                alt={WORLD_CUP_LOGO_MARK.alt}
                width={120}
                height={185}
                className="h-full w-auto object-contain"
              />
            </div>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <WorldCupPhotoCard visual={WORLD_CUP_VISUALS[0]} featured />
            <WorldCupPhotoCard visual={WORLD_CUP_VISUALS[1]} featured />
            <WorldCupPhotoCard visual={WORLD_CUP_TROPHY_VISUAL} />
            {WORLD_CUP_VISUALS.slice(2).map((visual) => (
              <WorldCupPhotoCard key={visual.title} visual={visual} />
            ))}
          </div>

          <ImageCredits />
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
      <span className="block break-words text-2xl font-black">{value}</span>
      <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">{label}</span>
    </div>
  );
}

function WorldCupPhotoCard({
  visual,
  featured = false,
}: {
  visual: WorldCupVisual;
  featured?: boolean;
}) {
  return (
    <article
      className={
        featured
          ? "group relative min-h-[360px] overflow-hidden rounded-lg border border-white/15 bg-white/5 shadow-2xl md:col-span-1 xl:col-span-2"
          : "group relative min-h-[300px] overflow-hidden rounded-lg border border-white/15 bg-white/5 shadow-xl"
      }
    >
      <Image
        src={visual.imageUrl}
        alt={visual.alt}
        fill
        sizes={featured ? "(max-width: 1280px) 100vw, 50vw" : "(max-width: 768px) 100vw, 25vw"}
        priority={featured}
        unoptimized
        className="object-cover transition duration-500 group-hover:scale-105"
        style={{ objectPosition: visual.objectPosition ?? "center" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.78))]" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className={featured ? "text-2xl font-black" : "text-xl font-black"}>{visual.title}</h3>
        <p className="mt-1 max-w-md text-sm leading-6 text-white/76">{visual.subtitle}</p>
      </div>
    </article>
  );
}

function ImageCredits() {
  const credits = [WORLD_CUP_LOGO_WORDMARK, WORLD_CUP_LOGO_MARK, WORLD_CUP_TROPHY_VISUAL, ...WORLD_CUP_VISUALS];

  return (
    <div className="mt-6 rounded-lg border border-white/15 bg-white/[0.06] p-4 text-xs leading-6 text-white/68">
      <p className="font-bold uppercase tracking-[0.18em] text-white/86">Creditos visuales</p>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        {credits.map((item) => (
          <a
            key={`${item.credit}-${item.sourceUrl}`}
            href={item.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-white/30 underline-offset-4 hover:text-white"
          >
            {item.credit} ({item.license})
          </a>
        ))}
      </div>
      <p className="mt-2 text-white/52">
        Quiniela de fans no oficial. Las marcas FIFA y FIFA World Cup pertenecen a sus titulares.
      </p>
    </div>
  );
}
