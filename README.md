# sofiavistas.com

My personal site: a small interactive terminal, written in strict TypeScript with no runtime framework.

```sh
npm install
npm run dev      # local server with live reload
npm test         # unit tests
npm run build    # type-check and build to dist/
npm run preview  # serve dist/ with the production headers
```

## How it works

| File | Role |
| --- | --- |
| `src/content.ts` | All the text on the site. **Edit this to update it.** |
| `src/filesystem.ts` | Turns the content into a virtual file system |
| `src/commands.ts` | The commands; add one to the array and `help` and Tab pick it up |
| `src/shell.ts` | Current directory, history and completion, with no DOM access |
| `src/text.ts` | Types for terminal output, which is data rather than HTML |
| `src/render.ts`, `src/main.ts` | The browser side |
| `src/static-html.ts` | Plain HTML copy, added at build time for crawlers and visitors without JavaScript |

Vercel builds and deploys `main`; security headers are in `vercel.json`.

The look is inspired by [hugo-theme-shell](https://github.com/Yukuro/hugo-theme-shell) by Yukuro, which powered the previous version.
