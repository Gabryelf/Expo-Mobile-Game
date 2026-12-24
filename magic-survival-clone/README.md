# Magic Survival Clone

Клон механик **Magic Survival** на Expo (SDK 58) + expo-gl.

## Стиль UI

- Тёмная палитра (ink / cyan / chalk) в духе оригинала
- Меню с сеткой, выбор Subject, Research
- HUD: HP / XP, таймер, уровень, полоска магий
- Level-up карточки, пауза
- Визуальный джойстик
- Top-down рендер: силуэты врагов, glow снарядов, сетка

## Запуск

```
npm install
npx expo start
```

## Core

| Файл | Назначение |
|------|------------|
| `src/game/config.ts` | магии, пассивки, враги, research |
| `src/game/engine.ts` | симуляция |
| `src/render/renderer.ts` | WebGL top-down |
| `src/ui/*` | меню, HUD, джойстик, результат |
| `App.tsx` | ввод, экраны, сейв |
