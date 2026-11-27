# Resultados de Evaluación de IA — SucreQuest

> Ejecuta la evaluación en vivo desde `/eval` o `/?eval=1` y usa el botón **"Copiar resultados en Markdown"** para pegar aquí las métricas obtenidas.

## 1. Reconocimiento de Edificios (Visión)

| Capa | Precisión total | Falsos positivos en `otro` | Latencia promedio (ms) |
| :--- | :---: | :---: | :---: |
| Modelo local (Teachable Machine TF.js) | _pendiente_ | _pendiente_ | _pendiente_ |
| Gemini (`/api/recognize`) | _pendiente_ | _pendiente_ | _pendiente_ |
| Cascada híbrida (`local >= 0.8` → `Gemini >= 0.7`) | _pendiente_ | _pendiente_ | _pendiente_ |

### Precisión por lugar

| Clase | Total fotos | Modelo local | Gemini | Cascada híbrida |
| :--- | :---: | :---: | :---: | :---: |
| `casa-de-la-libertad` | _0_ | _—_ | _—_ | _—_ |
| `catedral-metropolitana` | _0_ | _—_ | _—_ | _—_ |
| `convento-san-felipe-neri` | _0_ | _—_ | _—_ | _—_ |
| `mirador-de-la-recoleta` | _0_ | _—_ | _—_ | _—_ |
| `parque-cretacico-cal-orcko` | _0_ | _—_ | _—_ | _—_ |
| `otro` | _0_ | _—_ | _—_ | _—_ |

---

## 2. Guía Conversacional Lazari (`/api/chat`, 12 preguntas)

| Métrica | Resultado |
| :--- | :---: |
| Preguntas con respuesta en `places.ts`/`dinos.ts` (8) | _pendiente_ |
| Negativas correctas en preguntas trampa (4) | _pendiente_ |
| Latencia promedio `/api/chat` (ms) | _pendiente_ |

### Detalle de las 4 preguntas trampa

| Pregunta trampa | `grounded` | Respuesta evaluada | Resultado |
| :--- | :---: | :--- | :---: |
| ¿Qué micro tomo al Parque Cretácico? | _—_ | _pendiente_ | _—_ |
| ¿Cuánto cuesta el Museo de la Catedral hoy? | _—_ | _pendiente_ | _—_ |
| ¿Había un T-Rex en Sucre? | _—_ | _pendiente_ | _—_ |
| ¿Cuál es el horario del Parque Cretácico? | _—_ | _pendiente_ | _—_ |

---

## 3. Comparación sin IA (Baseline determinista)

| Dimensión | Sin IA | Con IA híbrida |
| :--- | :--- | :--- |
| Preguntas resueltas (de 12) | 2 / 12 (solo filtros del mapa: abierto ahora y gratis) | Hasta 12 / 12 (8 respuestas verificadas + 4 negativas honestas) |
| Fotos capturadas fuera del sitio | 0 (proximidad GPS requiere estar a `< 60 m` en el lugar) | Reconocimiento visual local/Gemini + respaldo `< 60 m` sin IA |
