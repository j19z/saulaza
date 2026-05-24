# Polla Saulaza 2026

Quiniela privada para el Mundial 2026 construida con Next.js, TypeScript y Tailwind. El repo incluye modo demo local para probar sin credenciales, mas el esquema Supabase para crear las tablas reales.

## Correr local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

Demo:

- Codigo publico: `SAULAZA`
- Admin: `http://localhost:3000/admin/admin-demo`

## Supabase

1. Crea un proyecto Supabase.
2. Copia `.env.example` a `.env.local` y llena:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Ejecuta `supabase/schema.sql` en el SQL editor.

La app actual usa persistencia local en el navegador para que sea jugable sin proyecto Supabase. El modelo de tablas ya esta separado para mover las acciones a API/server actions cuando existan credenciales reales.

## Scripts

```bash
npm run lint
npm test
npm run build
```

## Datos del torneo

El seed de fixtures esta en `src/lib/data.ts`: 48 equipos, 12 grupos, 72 partidos de grupos y 32 partidos de eliminatorias, basado en el calendario FIFA publicado para 2026.
