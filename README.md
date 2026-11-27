# SucreQuest

**SucreQuest** es una aplicación web progresiva (PWA) móvil y gamificada que invita a jóvenes de 14 a 24 años de Sucre, Bolivia, a redescubrir el patrimonio histórico y paleontológico de la Ciudad Blanca caminando por sus calles.
Combina mapa interactivo offline, fichas curadas con narración de audio `ES | EN`, reconocimiento híbrido de fachadas con cámara y a **Lazari**, un titanosaurio inspirado en huellas reales de Cal Orck'o.
Todo el contenido histórico y científico está verificado con fuentes públicas y diseñado para funcionar bajo el sol de Sucre incluso sin conexión a internet.

**Demo en producción:** https://sucre-2026.vercel.app

---

## El Problema (Problemática 2 — Sede Sucre)

Miles de jóvenes sucrenses pasan todos los días frente a la Casa de la Libertad, la Catedral Metropolitana, el Convento San Felipe Neri o La Recoleta: reconocen sus fachadas blancas y techos de teja, pero desconocen las historias, personajes y datos científicos que convierten a Sucre en Patrimonio Cultural de la Humanidad y en sede del mayor yacimiento de huellas de dinosaurios del mundo (Cal Orck'o). Las fichas tradicionales son estáticas, dependen de guías presenciales costosos o carecen de dinámicas atractivas para la audiencia juvenil local.

---

## Funcionalidades Principales

- **Mapa patrimonial interactivo (OpenStreetMap + Leaflet)** centrado en Plaza 25 de Mayo con filtros en píldoras (*Todos*, *Abierto ahora* en hora oficial de Bolivia `America/La_Paz`, *Gratis* y *Museos*), **leyenda del mapa** desplegable y contador flotante de próxima evolución.
- **Fichas verificadas (`PlaceDetail`)** con carrusel fotográfico de Wikimedia Commons (licencias libres y dominio público), personajes y objetos explorables, dato curioso y narración de voz offline (`window.speechSynthesis`) en **ES | EN**.
- **Captura híbrida con cámara** (cascada de modelo local Teachable Machine en TensorFlow.js -> Gemini Vision en Vercel -> respaldo presencial por GPS `< 60 m` sin IA).
- **Quiz obligatorio de 3 preguntas para visitas simuladas**: las visitas reales (por proximidad GPS `< 60 m` o reconocimiento por cámara con IA) otorgan EXP de forma directa; en cambio, el botón *"Simular llegada"* exige aprobar al menos 2 de 3 preguntas generadas de forma determinista desde `places.ts`, diferenciando cada sello en el Pasaporte como *"Visita real"* o *"Aprendido con quiz"*.
- **Guía conversacional Lazari (`/api/chat`)** con mini-RAG determinista sobre `places.ts` y `dinos.ts`, tarjetas interactivas de lugares citados y chips rápidos en `ES | EN`.
- **Pasaporte, dato histórico diario y evolución de Lazari con guías de Cal Orck'o desbloqueables**: EXP única por lugar, 3 etapas de **Lazari** (*Huevo de Lazari*, *Lazari cría*, *Lazari titán* inspiradas en *Calorckosauripus lazari*), 3 medallas con barras de progreso que desbloquean y revelan los grupos de dinosaurios confirmados por sus huellas (**Ornitópodo**, **Anquilosaurio** y **Terópodo**), **dato histórico diario** *"¿Sabías que…?"* determinista en hora de Bolivia y cupón demo desde Nivel 2.
- **Código y QR de respaldo del progreso sin datos personales**: desde el menú lateral permite exportar el avance en un código corto compacto (`SQ1-...` en `base64url` con verificación de integridad) y su código QR estándar, así como restaurarlo pegando el código o escaneando el QR con la cámara, 100% local y sin servidores.
- **Perfil de explorador local, menú lateral, diseño responsivo y glassmorphism**: personalización de apodo y color de Lazari guardada solo en `localStorage`, bienvenida interactiva (*"Ver bienvenida otra vez"*), menú lateral fijo en escritorio (`>= 768 px`, diseño en 3 columnas) y cajón deslizable en móvil, e interfaz con **glassmorphism** visible (`bg-white/55`, `backdrop-blur-xl`, borde `white/60` sobre degradado temático) manteniendo contraste WCAG AA.
- **PWA instalable y modo sin conexión**: Service Worker con Workbox que precachea la app y el modelo local (`/model/**`), cachea tiles visitados de OpenStreetMap y fotos de Wikimedia Commons.

---

## Arquitectura

```mermaid
flowchart LR
  subgraph Cell["PWA en el celular (Vite + React + Workbox)"]
    UI["Mapa, Fichas, Audio TTS, Pasaporte, Dato Diario"]
    NoAI["Lógica determinista sin IA\n(schedule America/La_Paz, Haversine GPS, localStorage)"]
    LocalML["Modelo local TF.js\n(/model/model.json · 224x224)\nSi confianza >= 80%: responde offline"]
    UI --> NoAI
    UI --> LocalML
  end

  subgraph Vercel["Funciones Serverless en Vercel (/api)"]
    ChatAPI["POST /api/chat\nMini-RAG sobre places.ts y dinos.ts"]
    RecAPI["POST /api/recognize\nRespaldo visual si local < 80%"]
    HealthAPI["GET /api/health\nDiagnóstico sin exponer llaves"]
  end

  Gemini["Google Gemini API\n(GEMINI_MODEL + respaldo Flash ante 503,\nJSON estructurado)"]

  LocalML -- "Si confianza < 80% y hay red" --> RecAPI
  UI -- "Preguntas al guía Lazari" --> ChatAPI
  ChatAPI --> Gemini
  RecAPI --> Gemini
  HealthAPI --> Gemini
```

- **Respaldo automático entre modelos Gemini Flash**: todas las funciones serverless (`/api/chat`, `/api/recognize` y `/api/health`) usan un selector configurable (`GEMINI_MODEL`, por defecto `gemini-flash-latest`) con respaldo automático encadenado (`gemini-flash-lite-latest` y `gemini-3.8-flash`) cuando ocurre un error `503` por alta demanda o indisponibilidad temporal.
- **Diagnóstico en producción (`GET /api/health`)**: verifica la presencia de `GEMINI_API_KEY`, el modelo activo, la versión de Node.js y una llamada mínima real a Gemini sin exponer jamás la llave.

### ¿Qué módulos usan IA y cuáles no?

| Módulo | ¿Usa IA? | Tecnología | Por qué |
| :--- | :---: | :--- | :--- |
| Horarios (`Abierto ahora`) | **No** | `Intl.DateTimeFormat` (`America/La_Paz`) | Determinista, exacto al minuto, costo \$0 y funciona offline. |
| Proximidad y captura GPS (`< 60 m`) | **No** | Fórmula de Haversine local (`watchPosition`) | Privacidad total (la ubicación nunca sale del celular) y respaldo sin internet. |
| Progreso, EXP, medallas y dato diario | **No** | Lógica pura en TypeScript + `localStorage` | Reglas auditablemente justas e instantáneas sin cuentas ni servidores. |
| Audio narrado (`ES \| EN`) | **No** | `window.speechSynthesis` nativo | Funciona sin internet y sin costo por carácter. |
| Reconocimiento de fachadas — Capa 1 | **Sí (IA local)** | Teachable Machine + `@tensorflow/tfjs` | Inferencia en el dispositivo en milisegundos, gratis y 100% offline. |
| Reconocimiento de fachadas — Capa 2 | **Sí (IA nube)** | Gemini Vision (`/api/recognize`) | Respaldo cuando el modelo local tiene confianza `< 80%` (ángulos o luz difíciles). |
| Guía conversacional Lazari | **Sí (IA nube + mini-RAG)** | Mini-RAG determinista + Gemini (`/api/chat`) | Permite preguntas libres en `ES | EN` restringidas estrictamente a datos curados. |

---

## Resultados y Evaluación

La aplicación incluye una página de evaluación reproducible en **`/?eval=1`** (y `/eval`) con:
- Evaluación de visión comparando **Modelo local TF.js**, **Gemini (`/api/recognize`)** y **Cascada híbrida** (precisión total, por clase, falsos positivos en `"otro"` y latencia promedio).
- Evaluación de **12 preguntas** ([eval/questions.json](eval/questions.json)): 8 con respuesta verificada en `places.ts`/`dinos.ts` y 4 preguntas trampa (líneas de micro, precio del Museo de la Catedral, T-Rex en Sucre y horario no confirmado del Parque Cretácico).
- Comparación explícita contra el baseline sin IA (filtros del mapa y captura por proximidad).

Consulta la plantilla y resultados en [eval/RESULTS.md](eval/RESULTS.md).

---

## Uso Responsable de la IA y Privacidad

- **Fuentes verificables en la app**: cada monumento, imagen de Wikimedia Commons y dato paleontológico cita su fuente en la pantalla **Fuentes y agradecimientos**.
- **Privacidad de ubicación**: el cálculo Haversine corre 100% en memoria del navegador; la ubicación GPS nunca se envía a ningún servidor.
- **Sin almacenamiento de fotos**: las fotos tomadas con la cámara se redimensionan a `512 px` en memoria y se descartan al terminar la inferencia; nunca se guardan en servidor ni base de datos.
- **Sin cuentas ni datos personales**: el progreso y el perfil de explorador viven únicamente en `localStorage` del dispositivo (sin correo, teléfono ni contraseñas).
- **Anti-alucinación por diseño**: el guía Lazari recibe solo el contexto determinista recuperado y tiene instrucción explícita de responder *"no tengo ese dato confirmado"* y sugerir la ficha o la pantalla de fuentes ante preguntas fuera de contexto.
- **Umbral de confianza y respaldo humano/determinista**: si la confianza visual final es `< 70%`, la app informa que no está segura y ofrece captura presencial por proximidad (`< 60 m`) sin IA.
- **Revisión humana**: cada ficha histórica, horario, precio y dato científico de Cal Orck'o fue revisado por el equipo SucreQuest (`27/11/2026`).

---

## Costos y Sostenibilidad

Tomando como referencia la tabla oficial de precios de Google Gemini API ([ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing)) para modelos Flash (nivel estándar: ~\$0.30–\$0.75 por 1M de tokens de entrada y ~\$2.50–\$3.75 por 1M de tokens de salida):

### Fórmula estimada por operación

- **Consulta al guía (`/api/chat`)**:
  $$\text{Costo}_{\text{chat}} = \frac{T_{\text{in}}}{10^6} \cdot P_{\text{in}} + \frac{T_{\text{out}}}{10^6} \cdot P_{\text{out}}$$
  Con mini-RAG (~1 200 tokens de entrada y ~140 tokens JSON de salida), cada consulta cuesta aprox. **\$0.0007 a \$0.0014 USD** (más de **700 a 1 400 consultas por cada \$1 USD**).
- **Reconocimiento visual (`/api/recognize`, solo si falla el modelo local)**:
  $$\text{Costo}_{\text{vision}} = (1 - r_{\text{local}}) \cdot \left(\frac{T_{\text{img}} + T_{\text{prompt}}}{10^6} \cdot P_{\text{in}} + \frac{T_{\text{out}}}{10^6} \cdot P_{\text{out}}\right)$$
  donde $r_{\text{local}}$ es el porcentaje de capturas resueltas en el celular por el modelo de Teachable Machine (`$0` de API). Con imágenes reducidas a `512 px` (~400 tokens totales de entrada y ~60 de salida), cada llamada de respaldo cuesta menos de **\$0.0005 USD**.

### Modelo de sostenibilidad

- **Ahorro por arquitectura híbrida**: el modelo local TF.js, los horarios, el GPS y el audio TTS operan con costo marginal **\$0**.
- **Infraestructura liviana**: hosting y funciones serverless en Vercel (capa gratuita en piloto / Pro en escala municipal).
- **Financiamiento (Fase 2)**: convenios con el Gobierno Autónomo Municipal de Sucre (GAMS) para turismo educativo escolar y red de **comercios/cafés y museos aliados** vinculados al sistema de cupones desbloqueados desde Nivel 2.

---

## Qué nos diferencia

| Característica | SucreQuest | Visitas guiadas tradicionales | Audioguías de museo | Google Arts & Culture | Pokémon Go | Apps de reseñas de turismo |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Pensado para jóvenes locales (14–24) | Sí | No | No | Parcial | Sí | No |
| Contenido verificado con fuentes visibles | Sí | Parcial | Sí | Sí | No | No |
| Funciona sin internet (PWA + audio + modelo local) | Sí | Sí | Parcial | No | No | No |
| Reconoce el edificio con la cámara | Sí | No | No | Parcial | No | No |
| Guía conversacional `ES \| EN` | Sí | Parcial | No | No | No | No |
| Identidad de Sucre (dinosaurios de Cal Orck'o) | Sí | Parcial | Parcial | No | No | No |
| Gratis para el usuario | Sí | No | Parcial | Sí | Parcial | Sí |

---

## Cómo ejecutarlo localmente

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Configura tu clave de Gemini en `.env.local` (basado en `.env.example`):
   ```env
   GEMINI_API_KEY=tu_llave_de_google_ai_studio
   # Opcional:
   # GEMINI_MODEL=gemini-flash-latest
   ```
3. Ejecuta frontend + funciones serverless `/api` con Vercel CLI:
   ```bash
   npx vercel dev
   ```
4. Pruebas y compilación de producción:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## Hoja de ruta (fase 2)

- **Cuentas opcionales con correo o Google**: sincronización segura del Pasaporte y medallas entre múltiples dispositivos, manteniendo el modo anónimo local como alternativa.
- **Canje real de cupones con Alcaldía y comercios**: integración con el Gobierno Autónomo Municipal de Sucre (GAMS), museos y cafés aliados para validar cupones QR de recompensa.
- **Más lugares patrimoniales**: ampliación del mapa a más templos, casonas, museos universitarios y rutas históricas de Sucre y Chuquisaca.
- **Idiomas francés y portugués**: ampliación del diccionario `i18n`, fichas curadas, narración TTS y guía Lazari para visitantes internacionales.
- **Ranking por colegio**: desafíos educativos, misiones grupales y tablas de logros para unidades educativas y universidades locales.

---

## Declaración Transparente de Uso de IA

- **Herramientas usadas durante el desarrollo**:
  - **Google Antigravity con Gemini**: generación y refactorización asistida de código TypeScript, pruebas unitarias y arquitectura serverless.
  - **Skill `ui-ux-pro-max`**: auditoría de sistema de diseño, accesibilidad WCAG AA para uso exterior, espaciado móvil y microinteracciones.
  - **Claude**: apoyo en planificación de arquitectura, alcance y revisión técnica.
- **Decisiones y trabajo propios del equipo**:
  - Definición de la Problemática 2 en Sucre y foco en jóvenes locales de 14 a 24 años.
  - Diseño de la arquitectura híbrida (offline-first + modelo local TF.js + respaldo Gemini + fallback sin IA).
  - Curaduría, verificación y depuración de datos reales de los 5 monumentos y sus fuentes públicas.
  - Recolección de fotografías propias y entrenamiento del modelo de reconocimiento visual en **Teachable Machine** (`public/model/`).
  - Diseño de las mecánicas de juego (EXP, niveles, medallas y cupones de fase 2) y concepción científica de **Lazari** y los guías a partir de las huellas confirmadas en Cal Orck'o (*Calorckosauripus lazari*, Meyer et al., 2018).
