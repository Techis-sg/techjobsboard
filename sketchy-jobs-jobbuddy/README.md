# JobBuddy AI — Sketchy Jobs Dashboard

A hand-drawn, paper-textured job application dashboard built with **TanStack Start**, **React 19**, **Tailwind CSS v4**, **RoughJS**, and **Framer Motion**. Track matched roles across Greenhouse, Lever, Workable, and Wellfound with sketchy SVG borders, animated progress rings, and interactive apply/save flows.

## Screenshots

### Dashboard Overview
![JobBuddy AI Dashboard Overview](./assets/screenshots/dashboard-overview.jpg)

### Job Matches Feed
![Job Matches Feed](./assets/screenshots/job-matches-feed.jpg)

### Application in Progress State
![Application in Progress Card](./assets/screenshots/application-in-progress.png)

## Features

- **Hand-drawn RoughJS UI**: Custom `RoughBox`, `RoughCheck`, `RoughProgress`, and `RoughRing` primitives rendered over a subtle paper-grain background using `Kalam` and `Architects Daughter` typography.
- **Interactive Job Feed**: Live client-side search, bookmark/save toggling, daily application cap tracker (`4/25`), one-click **Apply Now** state transitions (`open` → `applied`), and expandable "View more matches" list.
- **Profile Completeness & Recent Activity**: Animated spring checklist, 100% completion ring, and live recently saved job preview.
- **Multi-Platform Badges**: Connected board status cards for **Greenhouse**, **Lever**, **Workable**, and **Wellfound**.
- **Modern Stack**: Unified `radix-ui` primitives, `@radix-ui/react-icons`, Vite 8 with native `tsconfigPaths`, and Nitro SSR output.

## Tech Stack

| Category | Technology |
| --- | --- |
| **Framework** | [TanStack Start](https://tanstack.com/start), [TanStack Router](https://tanstack.com/router), [TanStack Query](https://tanstack.com/query) |
| **UI & Styling** | React 19, [Tailwind CSS v4](https://tailwindcss.com), [RoughJS](https://roughjs.com), [Framer Motion](https://www.framer.com/motion/) |
| **Components & Icons** | Unified [`radix-ui`](https://www.radix-ui.com), [`@radix-ui/react-icons`](https://www.radix-ui.com/icons) |
| **Build & Server** | [Vite 8](https://vite.dev), [Nitro](https://nitro.build), TypeScript |
| **Package Manager** | [Bun](https://bun.sh) |

## Getting Started

```bash
# Install dependencies
bun install

# Start the development server
bun run dev

# Build for production (client + SSR + Nitro)
bun run build

# Preview the production build
bun run preview
```

> **Note:** `bunfig.toml` includes a 24-hour `minimumReleaseAge` guard. If a freshly published dependency fails to resolve, pass `--minimum-release-age=0` to `bun install`.

## Available Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start Vite dev server |
| `bun run build` | Build client, SSR, and Nitro server bundles |
| `bun run build:dev` | Build in development mode |
| `bun run preview` | Preview the production build locally |
| `bun run lint` | Run ESLint across the repository |
| `bun run format` | Format files with Prettier |
| `bunx tsc --noEmit` | Run TypeScript type checking |

## Project Structure

```text
sketchy-jobs-dashboard/
├── assets/
│   └── screenshots/          # README screenshot assets
├── public/                   # Static assets (favicon)
├── src/
│   ├── components/
│   │   ├── rough.tsx         # RoughJS hand-drawn UI primitives
│   │   └── ui/               # Unified radix-ui + @radix-ui/react-icons components
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utilities and error helpers
│   ├── routes/
│   │   ├── __root.tsx        # Root shell, metadata, and error boundaries
│   │   └── index.tsx         # Main JobBuddy AI dashboard
│   ├── router.tsx            # TanStack Router setup
│   ├── server.ts             # SSR server entry wrapper
│   ├── start.ts              # TanStack Start request middleware
│   └── styles.css            # Tailwind v4 theme, paper texture, and font tokens
├── components.json           # shadcn/ui configuration (radix icon library)
├── package.json
├── tsconfig.json
└── vite.config.ts            # Vite 8 + TanStack Start + Nitro config
```

## License

Private project. Update this section if you choose to publish under an open-source license.
