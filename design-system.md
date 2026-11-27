# Design System — SucreQuest

> Sistema de diseño para **SucreQuest**, PWA móvil (`390 px`) de exploración patrimonial gamificada (estilo Pokémon GO) para jóvenes de 14 a 24 años en **Sucre, Bolivia** ("La Ciudad Blanca").
> Generado con el flujo `ui-ux-pro-max` y adaptado a la identidad colonial sucrense y legibilidad al sol de altura (~2 800 m s. n. m.).

---

## 1. Principios de Diseño

1. **Identidad Sucrense Viva**: Cal blanca de las fachadas coloniales, tejas de arcilla terracota, portones azul colonial y acentos de pan de oro barroco, traducidos a una estética juvenil y contemporánea.
2. **Legibilidad al Sol (WCAG AA/AAA)**: Interfaz **light-first** de alto contraste, superficies opacas (`>= 95%`), bordes nítidos de `2 px` y sombras táctiles que separan tarjetas del mapa incluso bajo luz solar directa.
3. **Ergonomía de Campo (`390 px` móvil)**: Controles clave en la zona del pulgar, áreas táctiles mínimas de `44 × 44 px`, separación mínima de `8 px` entre botones adyacentes y `overscroll-behavior: contain` para evitar recargas accidentales al mover el mapa.
4. **Gamificación Táctil (Claymorphism Suave + Bloques Vibrantes)**: Tarjetas redondeadas (`16–24 px`), botones con relieve suave al presionar y retroalimentación instantánea en EXP, medallas y capturas sin saturación visual.
5. **Movimiento con Propósito**: Animaciones con `motion/react` acotadas a `150–400 ms`, máximo 1–2 elementos animados por vista y respeto estricto a `prefers-reduced-motion`.

---

## 2. Arquitectura Móvil (390 px)

| Parámetro | Valor | Uso |
| :--- | :--- | :--- |
| Ancho de referencia PWA | `390 px` (`max-w-[390px] mx-auto`) | Contenedor principal centrado en desktop, fluido al 100% en móviles |
| Padding horizontal | `16 px` (`px-4`) | Margen lateral uniforme sin scroll horizontal |
| Barra flotante / HUD superior | `top-3 left-3 right-3` (`12 px`) | Barra de nivel, EXP y racha sobre el mapa |
| Navegación inferior | Altura `64 px` + `env(safe-area-inset-bottom)` | Zona del pulgar con máx. 4 destinos |
| Objetivo táctil mínimo | `44 × 44 px` (`min-h-11 min-w-11`) | Todos los botones, chips, pins y cierres |
| Separación táctil mínima | `8 px` (`gap-2`) | Entre elementos interactivos adyacentes |
| Radios de borde | `12 px` (`rounded-xl`) controles · `20 px` (`rounded-[20px]`) tarjetas · `24 px` (`rounded-3xl`) bottom sheets · `9999 px` (`rounded-full`) píldoras y badges | Jerarquía visual clara entre capas |

### Escala de Capas (`z-index`)

- `z-0`: Mapa base / fondo
- `z-10`: Marcadores y controles del mapa
- `z-20`: HUD flotante (EXP, brújula, filtro rápido) y barra de navegación inferior
- `z-30`: Tarjetas emergentes / bottom sheets deslizables
- `z-40`: Modales de trivia, captura de lugar y subida de nivel
- `z-50`: Notificaciones flotantes (+EXP, toasts)

---

## 3. Paleta de Colores y Contraste WCAG AA

Todos los pares de texto y componentes críticos han sido verificados matemáticamente para cumplir **WCAG 2.1 AA** (`>= 4.5:1` texto normal, `>= 3.0:1` texto grande y bordes interactivos) en uso exterior diurno.

### Tokens Principales

| Token Tailwind (`@theme`) | Hex | Rol Semántico | Inspiración Sucrense |
| :--- | :--- | :--- | :--- |
| `--color-blanco-cal` | `#FAF7F2` | Fondo base de la app | Fachadas encaladas al sol |
| `--color-blanco-cal-puro` | `#FFFFFF` | Superficie elevada (tarjetas, bottom sheets) | Cal fresca bajo luz directa |
| `--color-blanco-cal-calido` | `#F3EDE2` | Superficie secundaria, inputs, contenedores | Piedra y revoque colonial |
| `--color-borde-cal` | `#D9CEBD` | Bordes estructurales suaves de tarjetas | Cantería clara |
| `--color-borde-interactivo` | `#8A7B68` | Bordes de inputs, estados de control (`>= 3:1`) | Piedra tallada |
| `--color-terracota` | `#B5532D` | CTA principal, acento de acción y captura | Tejas coloniales de arcilla |
| `--color-terracota-oscuro` | `#8F3E1F` | Hover/active de CTA, texto acento sobre tintes | Arcilla cocida en sombra |
| `--color-terracota-suave` | `#FCECE5` | Fondo de chips y etiquetas cálidas | Polvo de terracota |
| `--color-azul-colonial` | `#1F3A5F` | Encabezados, navegación, autoridad y mapas | Portones y balcones sucrenses |
| `--color-azul-colonial-oscuro` | `#152945` | Hover/active azul, texto de máximo contraste sobre dorado | Añil colonial profundo |
| `--color-azul-colonial-suave` | `#E6EEF7` | Fondo de estados activos y chips informativos | Cielo claro de Chuquisaca |
| `--color-dorado` | `#C9A227` | Insignias, medallas, borde de captura, barra EXP | Pan de oro barroco |
| `--color-dorado-brillo` | `#F2C94C` | Destellos, íconos y texto destacado sobre Azul Colonial | Reflejo solar en retablos |
| `--color-dorado-texto` | `#8A690E` | Texto dorado legible sobre Blanco Cal o Dorado Suave | Bronce envejecido |
| `--color-dorado-suave` | `#FBF3D5` | Fondo de pills de EXP y logros | Pergamino iluminado |
| `--color-texto` | `#1E1E1E` | Texto principal (títulos y cuerpo) | Hierro forjado colonial |
| `--color-texto-secundario` | `#4A4640` | Subtítulos, metadatos, etiquetas | Piedra pizarra cálida |

### Tokens Semánticos de Feedback

| Token Tailwind | Hex | Uso |
| :--- | :--- | :--- |
| `--color-exito` | `#1E6F43` | Lugar capturado, respuesta correcta en trivia |
| `--color-exito-suave` | `#E3F5EB` | Fondo de badge de lugar completado |
| `--color-alerta` | `#9A5B00` | Avisos de distancia / GPS débil |
| `--color-error` | `#B42318` | Respuesta incorrecta o error de red |
| `--color-error-suave` | `#FDECEC` | Fondo de alerta de error |

### Matriz de Contraste Verificada (Uso al Sol)

| Primer plano | Fondo | Ratio | Nivel WCAG |
| :--- | :--- | :---: | :---: |
| `texto` (`#1E1E1E`) | `blanco-cal` (`#FAF7F2`) | `15.65:1` | **AAA** |
| `texto` (`#1E1E1E`) | `blanco-cal-puro` (`#FFFFFF`) | `16.72:1` | **AAA** |
| `texto-secundario` (`#4A4640`) | `blanco-cal` (`#FAF7F2`) | `8.77:1` | **AAA** |
| `blanco-cal` (`#FAF7F2`) | `azul-colonial` (`#1F3A5F`) | `10.75:1` | **AAA** |
| `blanco-cal-puro` (`#FFFFFF`) | `terracota` (`#B5532D`) | `4.95:1` | **AA** |
| `blanco-cal` (`#FAF7F2`) | `terracota` (`#B5532D`) | `4.63:1` | **AA** |
| `blanco-cal-puro` (`#FFFFFF`) | `terracota-oscuro` (`#8F3E1F`) | `7.30:1` | **AAA** |
| `terracota` (`#B5532D`) | `blanco-cal` (`#FAF7F2`) | `4.63:1` | **AA** |
| `terracota-oscuro` (`#8F3E1F`) | `terracota-suave` (`#FCECE5`) | `6.35:1` | **AA** |
| `azul-colonial` (`#1F3A5F`) | `azul-colonial-suave` (`#E6EEF7`) | `9.81:1` | **AAA** |
| `dorado-texto` (`#8A690E`) | `blanco-cal` (`#FAF7F2`) | `4.78:1` | **AA** |
| `dorado-texto` (`#8A690E`) | `dorado-suave` (`#FBF3D5`) | `4.60:1` | **AA** |
| `texto` (`#1E1E1E`) | `dorado` (`#C9A227`) | `6.91:1` | **AA** |
| `azul-colonial-oscuro` (`#152945`) | `dorado` (`#C9A227`) | `6.05:1` | **AA** |
| `dorado-brillo` (`#F2C94C`) | `azul-colonial` (`#1F3A5F`) | `7.24:1` | **AAA** |
| `dorado` (`#C9A227`) | `azul-colonial` (`#1F3A5F`) | `4.75:1` | **AA** |
| `blanco-cal-puro` (`#FFFFFF`) | `exito` (`#1E6F43`) | `6.16:1` | **AA** |
| `blanco-cal-puro` (`#FFFFFF`) | `error` (`#B42318`) | `6.57:1` | **AA** |

> **Regla crítica de color**: Nunca usar `dorado` (`#C9A227`) ni `dorado-brillo` (`#F2C94C`) como texto pequeño sobre `blanco-cal`; usar siempre `dorado-texto` (`#8A690E`) sobre fondos claros, o `dorado`/`dorado-brillo` sobre `azul-colonial`.

---

## 4. Tipografía

Emparejamiento seleccionado con `ui-ux-pro-max` para audiencia juvenil (14–24 años) en pantallas exteriores: geométrica con carácter para títulos y sans-serif de alta apertura para lectura rápida en movimiento.

- **Display / Títulos (`--font-display`)**: `Outfit` (`600`, `700`, `800`) — moderna, geométrica y expresiva para nombres de monumentos, niveles y recompensas.
- **Cuerpo / UI (`--font-sans`)**: `Inter` (`400`, `500`, `600`, `700`) — máxima legibilidad en tamaño pequeño y sol directo; usar `tabular-nums` en contadores de EXP, distancias (`m`) y niveles.

### Escala Tipográfica Móvil

| Rol | Fuente | Tamaño / Interlineado | Peso | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| Hero / Nivel | `Outfit` | `28 px / 32 px` (`text-[1.75rem] leading-8`) | `800` | `-0.02em` |
| Título de Pantalla | `Outfit` | `22 px / 28 px` (`text-[1.375rem] leading-7`) | `700` | `-0.015em` |
| Título de Tarjeta | `Outfit` | `18 px / 24 px` (`text-lg leading-6`) | `700` | `-0.01em` |
| Cuerpo Principal | `Inter` | `15 px / 22 px` (`text-[0.9375rem] leading-[1.45]`) | `400` / `500` | `0` |
| Etiqueta / Botón | `Inter` | `14 px / 20 px` (`text-sm leading-5`) | `600` | `0.01em` |
| Metadato / Badge | `Inter` | `12 px / 16 px` (`text-xs leading-4`) | `600` | `0.02em` |

---

## 5. Elevación, Superficies y Componentes Base

### Sombras Táctiles (Estilo Claymorphism Sucrense)

- `--shadow-card`: `0 4px 12px rgba(31, 58, 95, 0.08), 0 1px 0 rgba(217, 206, 189, 0.9)` — tarjetas sobre `blanco-cal`.
- `--shadow-sheet`: `0 -6px 24px rgba(21, 41, 69, 0.16)` — tarjetas deslizables desde abajo (bottom sheet).
- `--shadow-cta`: `0 4px 0 #8F3E1F, 0 8px 16px rgba(181, 83, 45, 0.24)` — botón primario táctil con base 3D sutil.
- `--shadow-cta-azul`: `0 4px 0 #152945, 0 8px 16px rgba(31, 58, 95, 0.22)` — botón secundario en azul colonial.
- `--shadow-capture-glow`: `0 0 0 3px rgba(201, 162, 39, 0.45), 0 0 24px rgba(242, 201, 76, 0.65)` — halo dorado al capturar un lugar.

### Reglas de Componentes

- **Botón Primario (Terracota)**: `bg-terracota text-blanco-cal-puro font-semibold min-h-11 px-5 rounded-xl shadow-cta cursor-pointer active:translate-y-0.5 transition-[transform,background-color] duration-150`.
- **Botón Secundario (Azul Colonial)**: `bg-azul-colonial text-blanco-cal-puro font-semibold min-h-11 px-5 rounded-xl shadow-cta-azul cursor-pointer`.
- **Botón Fantasma / Contorno**: `bg-blanco-cal-puro text-azul-colonial border-2 border-azul-colonial min-h-11 px-4 rounded-xl cursor-pointer`.
- **Tarjeta Patrimonial**: `bg-blanco-cal-puro border-2 border-borde-cal rounded-[20px] p-4 shadow-card`.
- **Badge de EXP**: `bg-dorado-suave text-dorado-texto border border-dorado/60 rounded-full px-3 py-1 text-xs font-bold tabular-nums`.
- **Íconos**: Usar únicamente íconos SVG de `lucide-react` (`strokeWidth={2.2}`, `20 px` o `24 px`). **Nunca usar emojis como íconos de interfaz.**
- **Foco visible**: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-colonial` (o `outline-dorado-brillo` sobre fondos oscuros).

---

## 6. Sistema de Animaciones (`motion/react`)

Implementado con `import { motion } from "motion/react"` en `src/lib/motion.ts` y `src/components/motion/MotionPrimitives.tsx`.

### Reglas Globales

- **Ventana de duración estricta**: Todas las duraciones están entre **`150 ms` y `400 ms`** (`0.15 s` – `0.40 s`).
- **Curvas**: `easeOut` (`[0.22, 1, 0.36, 1]`) al entrar, `easeIn` (`[0.4, 0, 1, 1]`) al salir y `easeInOut` para respiración/brillo.
- **Accesibilidad (`prefers-reduced-motion`)**:
  - La aplicación se envuelve en `<MotionConfig reducedMotion="user">` desde `src/main.tsx` mediante `MotionProvider`.
  - Las animaciones ambientales (respiración de la mascota) y los destellos consultan `useReducedMotion()` para detener bucles y degradar el movimiento a una transición de opacidad de `150 ms`.
  - Regla CSS `@media (prefers-reduced-motion: reduce)` en `src/index.css` como respaldo global.

### Catálogo de Presets

| Animación | Duración | Preset (`src/lib/motion.ts`) | Componente (`src/components/motion/MotionPrimitives.tsx`) | Comportamiento |
| :--- | :---: | :--- | :--- | :--- |
| **Transición entre pantallas** | `240 ms` entrada / `180 ms` salida | `screenVariants` | `ScreenTransition` | Desvanecimiento suave + microdesplazamiento vertical (`10 px`) |
| **Tarjetas que suben desde abajo** | `300 ms` entrada / `200 ms` salida | `cardRiseVariants`, `bottomSheetVariants` | `SlideUpCard` | Sube desde abajo (`y: 28 -> 0`) con desaceleración suave; soporta `delay` escalonado |
| **Rebote al ganar EXP** | `360 ms` | `expBounceVariants` | `ExpBadgeMotion` | Keyframes elásticos (`scale: [0.84, 1.14, 0.96, 1]`, `y: [10, -6, 1, 0]`) al cambiar `triggerKey` |
| **Brillo al capturar un lugar** | `380–400 ms` | `captureGlowVariants`, `captureShineVariants`, `captureRingVariants` | `CaptureGlow` | Pulso de halo dorado (`#C9A227`/`#F2C94C`), barrido de luz diagonal y anillo expansivo al activarse `captured` |
| **Mascota que respira** | `400 ms` por fase (+ pausa calmada) | `mascotBreatheVariants` | `MascotMotion` (`state="idle"`) | Respiración sutil (`scaleY: 1 -> 1.035`, `y: 0 -> -3`) desactivada con `prefers-reduced-motion` |
| **Mascota que salta al subir de nivel** | `380 ms` | `mascotLevelUpVariants` | `MascotMotion` (`state="levelUp"`) | Squash-and-stretch + salto celebratorio (`y: [0, 3, -18, 0]`, `scaleX/Y`) |

---

## 7. Anti-Patrones a Evitar

- No usar modo oscuro por defecto ni glassmorfismo translúcido (`bg-white/10`) que desaparece bajo el sol de Sucre.
- No usar emojis como íconos de navegación o botones; usar `lucide-react`.
- No superar `400 ms` en transiciones de interfaz ni animar más de 2 elementos protagonistas simultáneamente.
- No usar fuentes infantiles ni texto gris claro (`#94A3B8`) sobre `blanco-cal`.
- No crear botones más pequeños que `44 × 44 px` ni sin `cursor-pointer` y estado `:focus-visible`.

---

## 8. Checklist Pre-Entrega

- [x] Contraste WCAG AA (`>= 4.5:1` texto normal, `>= 3:1` bordes interactivos) verificado en toda la paleta.
- [x] Diseño optimizado para PWA móvil de `390 px` sin scroll horizontal.
- [x] Tema de Tailwind v4 aplicado en `src/index.css` con tokens semánticos sucrenses.
- [x] Tipografías `Outfit` + `Inter` configuradas y cargadas en `index.html`.
- [x] Animaciones con `motion/react` (150–400 ms) y soporte completo para `prefers-reduced-motion`.
- [x] Lógica y datos existentes intactos.
