# Reglas del agente — SucreQuest

1. **Stack y formato**: Proyecto Vite + React + TypeScript estricto + Tailwind CSS, diseñado como PWA móvil de 390 px de ancho.
2. **Fuente única de datos**: Nunca inventes datos históricos, horarios, precios ni líneas de micro; usa únicamente `src/data/places.ts`.
3. **Seguridad y APIs**: Nunca pongas llaves de API en el frontend; toda la lógica de IA vive exclusivamente en `/api`.
4. **Arquitectura de carpetas**: Mantén componentes pequeños en `src/components`, lógica pura en `src/lib` y textos de interfaz en `src/i18n`.
5. **Commits**: Al terminar cada tarea, propón un mensaje de commit con formato `feat:`, `fix:` o `chore:`.
