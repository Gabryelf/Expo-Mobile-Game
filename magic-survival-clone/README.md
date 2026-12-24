# Magic Survival Clone (core)

Переписанная версия «Та самая игра» под механики **Magic Survival**.

## Что есть (core)

- Top-down движение виртуальным джойстиком
- Автоатака 10 видами магии (bolt, fireball, electric zone, satellite, spirit, blizzard, arcane ray, meteor, laser, mana orb)
- 10 пассивок (might, haste, amplify, cooldown, vitality, magnet, swift, greed, armor, recovery)
- 5 стартовых классов
- XP-орбы (small / medium / large), level-up с выбором из 3
- Орды врагов, элиты, боссы по таймеру
- Research (мета-прокачка за золото)
- Сохранение прогресса

## Запуск

```
npm install
npx expo start
```

## Структура

| Файл | Назначение |
|------|------------|
| `src/game/config.ts` | магии, пассивки, враги, баланс |
| `src/game/engine.ts` | вся симуляция |
| `src/render/renderer.ts` | простой top-down WebGL |
| `src/ui/*` | меню, HUD, level-up, результат |
| `App.tsx` | джойстик, экраны, сейв |

Визуал пока схематичный (круги) — следующий шаг: скетч-стиль как в оригинале.
