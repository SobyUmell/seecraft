# Do not add files here

This folder intentionally stays empty. Next.js looks for a Pages Router
directory at `pages/` and then at `src/pages/`. Keeping this stub at the root
stops Next.js from treating the Feature-Sliced Design `src/pages` layer as
routes. Routing lives in `app/`; page compositions live in `src/pages`.
