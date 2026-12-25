# Changelog

All notable changes to VYBORA will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses Conventional Commits.

## [Unreleased]

### Phase 1 — Brand, Design System & Immersive Neon Nexus Landing
- Scaffolded Next.js 16 App Router with React 19, TypeScript strict mode (`5.9.3`), Tailwind CSS v4, and ESLint 9.
- Added brand design tokens, `Space Grotesk` / `Inter` / `JetBrains Mono` typography (`next/font/google`), and original V-shaped voxel portal emblem (`VyboraLogo`).
- Built lazy-loaded Three.js / React Three Fiber procedural **Neon Nexus** voxel city (`NeonNexusScene`) using instanced meshes, with WebGL unavailability/context-loss fallback (`NeonNexusFallback`), error boundary, and `prefers-reduced-motion` toggle.
- Added optional user-initiated Web Audio ambient sound control (off by default, volume persisted in `localStorage`).
- Built responsive landing experience with Watch Together mode switcher, Communities pillars, Voice & Share reliability notes, Discovery concept previews with category filter + empty state, and Closing Portal CTA.
- Added reusable UI state patterns (`LoadingPanel`, `EmptyState`, `ErrorState`, `StatusBadge`).
- Added visual auth-screen shells at `/login` and `/signup` clearly labeled as Phase 1 UI shells (form submission intentionally disabled until Phase 2 Supabase auth).

### Phase 0 — Workspace & GitHub Foundation
- Initialized Git repository on `main`.
- Connected private GitHub repository `ifazulhq/vybora`.
- Added `.gitignore`, `.env.example`, `README.md`, `CHANGELOG.md`, and `docs/architecture.md`.
- Standardized package management on `pnpm`.
