# Magic Survival Clone

## Assets
PNG icons for all magics, passives, artifacts. Player walk cycle (8 frames).  
Enemy pixel frames (4 each). Spell art from CC0 OpenGameArt packs — see `ASSETS_CREDITS.md`.

HUD uses real images via `src/ui/Icons.tsx`.  
World renderer uses animated silhouettes + matching spell colors; sprite paths in `src/render/sprites.ts` ready for full texture upload.

## Run
```
npm install
npx expo start
```
