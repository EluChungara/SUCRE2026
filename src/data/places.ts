export type PlaceCategory = 'museo' | 'templo' | 'mirador'

export interface PlaceHours {
  /** Días de la semana según JS: 0 = domingo, 1 = lunes ... 6 = sábado. */
  days: number[]
  /** Hora de apertura en formato "HH:MM". */
  open: string
  /** Hora de cierre en formato "HH:MM" (hasta "24:00"). */
  close: string
}

export interface PlaceSource {
  title: string
  url: string
}

export interface PlaceLocaleContent {
  name: string
  /** Relato histórico en tono juvenil (máximo 120 palabras). */
  story: string
  characters: string[]
  objects: string[]
  funFact: string
}

export interface PlaceContent {
  es: PlaceLocaleContent
  en: PlaceLocaleContent
}

export interface Place {
  id: string
  lat: number
  lng: number
  category: PlaceCategory
  paid: boolean
  priceBs?: number
  exp: number
  hours?: PlaceHours[]
  howToGet?: string
  sources: PlaceSource[]
  verifiedBy: string
  content: PlaceContent
}

export const places: readonly Place[] = [
  {
    id: 'casa-de-la-libertad',
    lat: -19.047471,
    lng: -65.260385,
    category: 'museo',
    paid: true,
    priceBs: 15,
    exp: 200,
    hours: [
      { days: [1, 2, 3, 4, 5, 6], open: '08:30', close: '12:30' },
      { days: [1, 2, 3, 4, 5, 6], open: '14:30', close: '18:30' },
    ],
    howToGet:
      'Plaza 25 de Mayo N.º 11 (costado norte), centro histórico de Sucre. Acceso a pie desde la plaza principal.',
    sources: [
      {
        title: 'Trip.com — House of Liberty Museum (Casa de la Libertad)',
        url: 'https://au.trip.com/travel-guide/santa-cruz/house-of-liberty-museum-casa-de-la-libertad-23510019/',
      },
      {
        title: 'Audiala — Guía de Sucre, Bolivia',
        url: 'https://audiala.com/es/bolivia/sucre',
      },
      {
        title: 'Fundación Cultural del Banco Central de Bolivia (FCBCB)',
        url: 'https://www.fundacionculturalbcb.gob.bo/',
      },
      {
        title: 'Wikipedia — Casa de la Libertad',
        url: 'https://es.wikipedia.org/wiki/Casa_de_la_Libertad',
      },
    ],
    verifiedBy: 'Equipo SucreQuest (27/11/2026)',
    content: {
      es: {
        name: 'Casa de la Libertad',
        story:
          'Antes de ser el museo más famoso del país, este edificio colonial del siglo XVII fue la capilla y aula mayor de los jesuitas y de la Universidad San Francisco Xavier. Aquí se reunió la asamblea que firmó el Acta de Independencia el 6 de agosto de 1825, dando nacimiento oficial a Bolivia. Caminar por su salón principal es entrar al lugar exacto donde jóvenes universitarios y diputados debatieron ideas revolucionarias que cambiaron Sudamérica.',
        characters: [
          'Antonio José de Sucre',
          'Simón Bolívar',
          'Juana Azurduy de Padilla',
        ],
        objects: [
          'Acta original de Independencia de 1825',
          'Bandera de Macha',
          'Retratos al óleo de los libertadores',
        ],
        funFact:
          'En las aulas de la universidad que funcionaba aquí se formaron varios líderes de los movimientos independentistas de Sudamérica.',
      },
      en: {
        name: 'House of Liberty',
        story:
          'Before becoming Bolivia’s most iconic history museum, this 17th-century colonial building served as the Jesuit chapel and main hall of San Francisco Xavier University. On August 6, 1825, delegates gathered right here to sign the Declaration of Independence and found Bolivia. Stepping into its main chamber means standing in the exact spot where university thinkers and assembly leaders debated revolutionary ideas that reshaped South America.',
        characters: [
          'Antonio José de Sucre',
          'Simón Bolívar',
          'Juana Azurduy de Padilla',
        ],
        objects: [
          'Original 1825 Declaration of Independence',
          'Flag of Macha',
          'Oil portraits of the liberators',
        ],
        funFact:
          'Several key leaders of South American independence movements studied in the university halls connected to this building.',
      },
    },
  },
  {
    id: 'catedral-metropolitana',
    lat: -19.04854,
    lng: -65.26021,
    category: 'templo',
    paid: false,
    priceBs: 0,
    exp: 80,
    howToGet:
      'Plaza 25 de Mayo (costado sur), centro histórico de Sucre. Acceso a pie desde la plaza principal.',
    sources: [
      {
        title: 'Wanderlog — Museo de la Catedral de Sucre',
        url: 'https://wanderlog.com/place/details/7374166/museo-de-la-catedral-de-sucre',
      },
      {
        title: 'Wikipedia — Catedral metropolitana de Sucre',
        url: 'https://es.wikipedia.org/wiki/Catedral_metropolitana_de_Sucre',
      },
    ],
    verifiedBy: 'Equipo SucreQuest (27/11/2026)',
    content: {
      es: {
        name: 'Catedral Metropolitana',
        story:
          'Empezó a construirse en 1551 y tardó más de un siglo en completarse, mezclando estilos renacentista y barroco frente a la Plaza 25 de Mayo. Como iglesia primada de Bolivia, muestra la enorme importancia que tuvo la antigua ciudad de La Plata en la época colonial. Sus muros blancos, su torre blanca y su capilla dedicada a la Virgen de Guadalupe la convierten en el corazón visual y cultural del centro histórico.',
        characters: [
          'González Merquete (arquitecto de portadas barrocas)',
          'Arzobispos coloniales de La Plata',
        ],
        objects: [
          'Imagen de la Virgen de Guadalupe (1601)',
          'Reloj monumental londinense de la torre (1772)',
          'Rumi Cruz en el atrio exterior',
        ],
        funFact:
          'Su torre guarda un reloj fabricado en Londres en 1772, y en la esquina del atrio se encuentra la tradicional Rumi Cruz de piedra tallada.',
      },
      en: {
        name: 'Metropolitan Cathedral',
        story:
          'Construction began in 1551 and took over a century to complete, blending Renaissance and Baroque architecture right on Plaza 25 de Mayo. As Bolivia’s primatial church, it reflects the major colonial influence of the old city of La Plata. Its whitewashed walls, clock tower, and chapel dedicated to the Virgin of Guadalupe make it a centerpiece of Sucre’s historic square.',
        characters: [
          'González Merquete (Baroque portal architect)',
          'Colonial Archbishops of La Plata',
        ],
        objects: [
          'Painting of the Virgin of Guadalupe (1601)',
          'London-made tower clock (1772)',
          'Rumi Cruz stone cross in the outer atrium',
        ],
        funFact:
          'Its bell tower houses a mechanical clock crafted in London in 1772, while the carved stone Rumi Cruz stands on the atrium corner.',
      },
    },
  },
  {
    id: 'convento-san-felipe-neri',
    lat: -19.05,
    lng: -65.26113,
    category: 'templo',
    paid: true,
    priceBs: 15,
    exp: 200,
    hours: [{ days: [1, 2, 3, 4, 5, 6], open: '14:30', close: '18:00' }],
    howToGet:
      'Calle Nicolás Ortiz N.º 165, a pocas cuadras de la Plaza 25 de Mayo, centro histórico de Sucre. Acceso a pie desde el centro.',
    sources: [
      {
        title: 'Lonely Planet — Convento de San Felipe Neri',
        url: 'https://www.lonelyplanet.fr/poi/convento-de-san-felipe-neri',
      },
      {
        title: 'Trip.com — Church of San Felipe Neri',
        url: 'https://www.trip.com/travel-guide/city/church-of-san-felipe-neri-23510022/',
      },
      {
        title: 'Wikipedia — Convento de San Felipe Neri (Sucre)',
        url: 'https://es.wikipedia.org/wiki/Convento_de_San_Felipe_Neri_(Sucre)',
      },
    ],
    verifiedBy: 'Equipo SucreQuest (27/11/2026)',
    content: {
      es: {
        name: 'Convento San Felipe Neri',
        story:
          'Levantado entre 1795 y 1800 con piedra tallada del cerro Churuquella, este imponente convento neoclásico es uno de los secretos mejor guardados de Sucre. Hoy combina historia colonial con vida estudiantil, pero su verdadero imán está arriba: puedes subir a sus terrazas y caminar entre cúpulas blancas y tejas de terracota con una vista 360° increíble de toda la Ciudad Blanca. Abajo, sus patios silenciosos y su cripta conservan siglos de memoria.',
        characters: [
          'Arzobispo José Antonio de San Alberto',
          'Ramón García Pizarro',
        ],
        objects: [
          'Terrazas y cúpulas con tejas coloniales',
          'Pinturas de escuela colonial',
          'Cripta subterránea histórica',
        ],
        funFact:
          'Según la tradición oral sucrense, túneles subterráneos habrían conectado este convento con otros templos coloniales del centro.',
      },
      en: {
        name: 'San Felipe Neri Convent',
        story:
          'Built between 1795 and 1800 with carved stone from Churuquella Hill, this neoclassical convent is one of Sucre’s coolest architectural gems. Today it blends colonial heritage with school life, yet its biggest highlight sits overhead: you can climb to the rooftops and walk among white domes and terracotta tiles with sweeping views of the White City. Below, quiet cloisters and a historic crypt preserve centuries of local stories.',
        characters: [
          'Archbishop José Antonio de San Alberto',
          'Ramón García Pizarro',
        ],
        objects: [
          'Rooftop terraces and terracotta-tiled domes',
          'Colonial-era paintings',
          'Underground historic crypt',
        ],
        funFact:
          'Local Sucre lore claims secret underground tunnels once linked this convent to other colonial churches across the city center.',
      },
    },
  },
  {
    id: 'mirador-de-la-recoleta',
    lat: -19.05443,
    lng: -65.25408,
    category: 'mirador',
    paid: false,
    priceBs: 0,
    exp: 80,
    hours: [{ days: [0, 1, 2, 3, 4, 5, 6], open: '00:00', close: '24:00' }],
    howToGet:
      'Plaza Pedro Anzúrez (La Recoleta), a las faldas del cerro Churuquella. Acceso a pie subiendo desde el centro histórico.',
    sources: [
      {
        title: 'Gobierno Autónomo Municipal de Sucre — Guía Turística (PDF)',
        url: 'https://sucre.bo/wp-content/uploads/2024/04/GUIA-TURISTICA.pdf',
      },
      {
        title: 'Wikipedia — Convento de La Recoleta (Sucre)',
        url: 'https://es.wikipedia.org/wiki/Convento_de_La_Recoleta_(Sucre)',
      },
    ],
    verifiedBy: 'Equipo SucreQuest (27/11/2026)',
    content: {
      es: {
        name: 'Mirador de La Recoleta',
        story:
          'En la parte alta de la ciudad, a los pies del cerro Churuquella, la Plaza Pedro Anzúrez y su mirador de arquerías blancas regalan la postal más épica de Sucre al atardecer. Justo al lado se alza el Monasterio Franciscano de La Recoleta, fundado en 1601 como espacio de retiro en el borde de la ciudad colonial. Es el spot favorito para ver los techos de teja, sacar fotos y sentir cómo la ciudad creció desde estas laderas.',
        characters: [
          'Obispo Alonso Ramírez de Vergara',
          'Padre Francisco de Morales',
          'Juan Pérez de Villarroel (tallador del coro)',
        ],
        objects: [
          'Arquerías del mirador sobre Sucre',
          'Fuente histórica La Peregrina (1630)',
          'Sillería de coro tallada en cedro del monasterio',
        ],
        funFact:
          'En el huerto del monasterio vecino sobrevive un cedro centenario de varios siglos, testigo silencioso de casi toda la historia de Sucre.',
      },
      en: {
        name: 'La Recoleta Viewpoint',
        story:
          'High above the historic center at the foot of Churuquella Hill, Plaza Pedro Anzúrez and its white arched lookout offer the ultimate sunset panorama over Sucre. Right beside it stands the Franciscan Monastery of La Recoleta, founded in 1601 as a retreat on the edge of the colonial city. It is the go-to spot to take in the sea of terracotta roofs, snap photos, and see how Sucre expanded from these hillsides.',
        characters: [
          'Bishop Alonso Ramírez de Vergara',
          'Father Francisco de Morales',
          'Juan Pérez de Villarroel (choir woodcarver)',
        ],
        objects: [
          'White lookout arches over Sucre',
          'La Peregrina historic fountain (1630)',
          '17th-century cedar choir stalls inside the monastery',
        ],
        funFact:
          'Inside the neighboring monastery garden stands a centuries-old cedar tree that has watched over Sucre for generations.',
      },
    },
  },
  {
    id: 'parque-cretacico-cal-orcko',
    lat: -19.006667,
    lng: -65.236111,
    category: 'museo',
    paid: true,
    priceBs: 10,
    exp: 200,
    howToGet:
      'A aprox. 5 km al norte del centro de Sucre, zona de la cantera FANCESA (carretera hacia Cochabamba).',
    sources: [
      {
        title: 'Correo del Sur — Implementan realidad virtual en el Cretácico',
        url: 'https://correodelsur.com/local/20200219/implementan-realidad-virtual-en-el-cretacico.html',
      },
      {
        title: 'Lonely Planet — Parque Cretácico Cal Orck’o',
        url: 'https://www.lonelyplanet.com/bolivia/sucre/attractions/parque-cretacico-cal-orcko/a/poi-sig/458529/363145',
      },
      {
        title: 'Wikipedia — Cal Orck’o',
        url: 'https://es.wikipedia.org/wiki/Cal_Orck%27o',
      },
    ],
    verifiedBy: 'Equipo SucreQuest (27/11/2026)',
    content: {
      es: {
        name: "Parque Cretácico Cal Orck'o",
        story:
          'Sucre no solo guarda historia colonial: a minutos del centro te espera un viaje de 68 millones de años atrás. En el enorme farallón calizo de Cal Orck’o, los movimientos tectónicos inclinaron el antiguo lecho de un lago hasta volverlo casi vertical, dejando al descubierto miles de huellas reales de dinosaurios. Frente a este muro natural, el Parque Cretácico exhibe esculturas a tamaño real para dimensionar qué tan gigantes eran quienes caminaron aquí.',
        characters: [
          'Christian Meyer (paleontólogo investigador)',
          'Equipos científicos internacionales de los años 90',
        ],
        objects: [
          "Farallón de huellas fósiles de Cal Orck'o",
          'Réplica a escala real de un Titanosaurio',
          'Sendero paleontológico con esculturas del Cretácico',
        ],
        funFact:
          "El muro de Cal Orck'o reúne miles de huellas de distintas especies de dinosaurios en un solo plano casi vertical de unos 73 grados.",
      },
      en: {
        name: "Cal Orck'o Cretaceous Park",
        story:
          'Sucre’s story goes far beyond colonial times—just minutes from downtown lies a portal 68 million years into the past. On the massive limestone cliff of Cal Orck’o, tectonic forces tilted an ancient lakeshore nearly upright, revealing thousands of real dinosaur footprints. Facing the cliff, the Cretaceous Park displays life-size dinosaur sculptures so you can feel the sheer scale of the creatures that once roamed Chuquisaca.',
        characters: [
          'Christian Meyer (paleontologist)',
          '1990s international research teams',
        ],
        objects: [
          "Cal Orck'o fossilized footprint wall",
          'Life-size Titanosaur sculpture',
          'Cretaceous paleontology trail models',
        ],
        funFact:
          "The Cal Orck'o limestone wall preserves thousands of footprints from multiple dinosaur species tilted at a dramatic ~73-degree angle.",
      },
    },
  },
]
