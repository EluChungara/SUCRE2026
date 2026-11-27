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

export interface PlaceImage {
  url: string
  alt: {
    es: string
    en: string
  }
  credit: string
  license: string
  sourceUrl: string
}

export interface PlaceEntity {
  name: string
  description: string
  image?: PlaceImage
}

export interface PlaceLocaleContent {
  name: string
  /** Relato histórico en tono juvenil (máximo 120 palabras). */
  story: string
  characters: PlaceEntity[]
  objects: PlaceEntity[]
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
  images?: PlaceImage[]
  sources: PlaceSource[]
  verifiedBy: string
  content: PlaceContent
}

const SUCRE_PORTRAIT: PlaceImage = {
  url: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Antonio_Jos%C3%A9_de_Sucre_%28MCDS%29.jpg',
  alt: {
    es: 'Retrato histórico de Antonio José de Sucre (siglo XIX)',
    en: '19th-century historical portrait of Antonio José de Sucre',
  },
  credit: 'Pintor anónimo, s. XIX (Museo Casa de Sucre)',
  license: 'Dominio público',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Antonio_Jos%C3%A9_de_Sucre_(MCDS).jpg',
}

const BOLIVAR_PORTRAIT: PlaceImage = {
  url: 'https://upload.wikimedia.org/wikipedia/commons/0/06/Sim%C3%B3n_Bol%C3%ADvar%2C_1825.jpg',
  alt: {
    es: 'Retrato de Simón Bolívar pintado por José Gil de Castro en 1825',
    en: 'Portrait of Simón Bolívar painted by José Gil de Castro in 1825',
  },
  credit: 'José Gil de Castro (1825)',
  license: 'Dominio público',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sim%C3%B3n_Bol%C3%ADvar,_1825.jpg',
}

const AZURDUY_PORTRAIT: PlaceImage = {
  url: 'https://upload.wikimedia.org/wikipedia/commons/5/52/Juana_Azurduy.jpg',
  alt: {
    es: 'Retrato histórico de Juana Azurduy de Padilla (siglo XIX)',
    en: '19th-century historical portrait of Juana Azurduy de Padilla',
  },
  credit: 'Autor anónimo, s. XIX',
  license: 'Dominio público',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Juana_Azurduy.jpg',
}

const CAL_ORCKO_WALL_IMAGE: PlaceImage = {
  url: 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Dinosaur_footprints_in_Cal_Orcko_Bolivia_%28photo_scanned%29.jpg',
  alt: {
    es: "Farallón de huellas fósiles de dinosaurios en Cal Orck'o, Sucre",
    en: "Dinosaur footprint cliff wall at Cal Orck'o, Sucre",
  },
  credit: 'Pierre André Leclercq',
  license: 'CC BY 4.0',
  sourceUrl:
    'https://commons.wikimedia.org/wiki/File:Dinosaur_footprints_in_Cal_Orcko_Bolivia_(photo_scanned).jpg',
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
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Casa_de_la_Libertad_Sucre.jpg',
        alt: {
          es: 'Fachada colonial blanca de la Casa de la Libertad en Sucre',
          en: 'White colonial facade of the House of Liberty in Sucre',
        },
        credit: 'Henry Ponce Barco',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Casa_de_la_Libertad_Sucre.jpg',
      },
    ],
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
          {
            name: 'Antonio José de Sucre',
            description:
              'Mariscal y figura clave que convocó la Asamblea Deliberante de 1825 y dio su nombre a la capital constitucional de Bolivia.',
            image: SUCRE_PORTRAIT,
          },
          {
            name: 'Simón Bolívar',
            description:
              'Libertador cuya visión republicana inspiró la creación de Bolivia; su famoso retrato de 1825 pintado por José Gil de Castro se conserva aquí.',
            image: BOLIVAR_PORTRAIT,
          },
          {
            name: 'Juana Azurduy de Padilla',
            description:
              'Heroína chuquisaqueña de la independencia sudamericana cuyos restos mortales son honrados en la Casa de la Libertad.',
            image: AZURDUY_PORTRAIT,
          },
        ],
        objects: [
          {
            name: 'Acta original de Independencia de 1825',
            description:
              'Documento histórico firmado el 6 de agosto de 1825 que declaró la independencia de las provincias del Alto Perú.',
          },
          {
            name: 'Bandera de Macha',
            description:
              'Uno de los símbolos patrios precursores más antiguos conservados en Sudamérica, resguardado en el museo.',
          },
          {
            name: 'Retratos al óleo de los libertadores',
            description:
              'Galería pictórica del siglo XIX en el Salón de la Independencia, incluido el retrato de Simón Bolívar de 1825.',
            image: BOLIVAR_PORTRAIT,
          },
        ],
        funFact:
          'En las aulas de la universidad que funcionaba aquí se formaron varios líderes de los movimientos independentistas de Sudamérica.',
      },
      en: {
        name: 'House of Liberty',
        story:
          'Before becoming Bolivia’s most iconic history museum, this 17th-century colonial building served as the Jesuit chapel and main hall of San Francisco Xavier University. On August 6, 1825, delegates gathered right here to sign the Declaration of Independence and found Bolivia. Stepping into its main chamber means standing in the exact spot where university thinkers and assembly leaders debated revolutionary ideas that reshaped South America.',
        characters: [
          {
            name: 'Antonio José de Sucre',
            description:
              'Marshal who convened the 1825 Deliberative Assembly and gave his name to Bolivia’s constitutional capital.',
            image: SUCRE_PORTRAIT,
          },
          {
            name: 'Simón Bolívar',
            description:
              'Independence leader honored in Bolivia’s name; his celebrated 1825 life portrait by José Gil de Castro is housed here.',
            image: BOLIVAR_PORTRAIT,
          },
          {
            name: 'Juana Azurduy de Padilla',
            description:
              'Chuquisaca-born independence heroine whose legacy and remains are commemorated at the House of Liberty.',
            image: AZURDUY_PORTRAIT,
          },
        ],
        objects: [
          {
            name: 'Original 1825 Declaration of Independence',
            description:
              'Historic manuscript signed on August 6, 1825 establishing the independent republic.',
          },
          {
            name: 'Flag of Macha',
            description:
              'One of the oldest surviving early independence flags in South America, preserved inside the museum.',
          },
          {
            name: 'Oil portraits of the liberators',
            description:
              '19th-century paintings displayed in the Independence Hall, including the 1825 portrait of Simón Bolívar.',
            image: BOLIVAR_PORTRAIT,
          },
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
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Catedral_Metropolitana_de_Sucre.JPG',
        alt: {
          es: 'Torre blanca y fachada de la Catedral Metropolitana de Sucre',
          en: 'White bell tower and facade of the Metropolitan Cathedral of Sucre',
        },
        credit: 'Pablo Aviles Vacaflores',
        license: 'CC BY-SA 3.0',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Catedral_Metropolitana_de_Sucre.JPG',
      },
    ],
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
          {
            name: 'González Merquete (arquitecto de portadas barrocas)',
            description:
              'Maestro arquitecto vinculado al diseño y trabajo escultórico de las portadas barrocas de la catedral.',
          },
          {
            name: 'Arzobispos coloniales de La Plata',
            description:
              'Autoridades eclesiásticas que impulsaron las ampliaciones del templo durante los siglos XVI y XVII.',
          },
        ],
        objects: [
          {
            name: 'Imagen de la Virgen de Guadalupe (1601)',
            description:
              'Venerada patrona de Sucre pintada en 1601 y resguardada en su capilla anexa a la catedral.',
          },
          {
            name: 'Reloj monumental londinense de la torre (1772)',
            description:
              'Reloj mecánico histórico instalado en la torre blanca de la catedral, fabricado en Londres en 1772.',
          },
          {
            name: 'Rumi Cruz en el atrio exterior',
            description:
              'Tradicional cruz de piedra tallada ubicada en la esquina del atrio, muy presente en la devoción popular.',
          },
        ],
        funFact:
          'Su torre guarda un reloj fabricado en Londres en 1772, y en la esquina del atrio se encuentra la tradicional Rumi Cruz de piedra tallada.',
      },
      en: {
        name: 'Metropolitan Cathedral',
        story:
          'Construction began in 1551 and took over a century to complete, blending Renaissance and Baroque architecture right on Plaza 25 de Mayo. As Bolivia’s primatial church, it reflects the major colonial influence of the old city of La Plata. Its whitewashed walls, clock tower, and chapel dedicated to the Virgin of Guadalupe make it a centerpiece of Sucre’s historic square.',
        characters: [
          {
            name: 'González Merquete (Baroque portal architect)',
            description:
              'Master architect associated with the Baroque portals of Sucre’s cathedral.',
          },
          {
            name: 'Colonial Archbishops of La Plata',
            description:
              'Ecclesiastical leaders who oversaw the temple’s construction across the 16th and 17th centuries.',
          },
        ],
        objects: [
          {
            name: 'Painting of the Virgin of Guadalupe (1601)',
            description:
              'Venerated patron image of Sucre painted in 1601 and housed in its dedicated chapel beside the cathedral.',
          },
          {
            name: 'London-made tower clock (1772)',
            description:
              'Historic mechanical clock crafted in London in 1772 and mounted in the cathedral’s white bell tower.',
          },
          {
            name: 'Rumi Cruz stone cross in the outer atrium',
            description:
              'Traditional carved stone cross standing on the corner of the cathedral atrium.',
          },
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
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/f/fc/Convento_de_San_Felipe_de_Neri.jpg',
        alt: {
          es: 'Terrazas, cúpulas y arquitectura colonial del Convento San Felipe Neri',
          en: 'Colonial rooftops, domes, and architecture of San Felipe Neri Convent',
        },
        credit: 'Ariela2020',
        license: 'CC BY-SA 4.0',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Convento_de_San_Felipe_de_Neri.jpg',
      },
    ],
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
          {
            name: 'Arzobispo José Antonio de San Alberto',
            description:
              'Impulsor de la construcción del convento de la Congregación del Oratorio a fines del siglo XVIII.',
          },
          {
            name: 'Ramón García Pizarro',
            description:
              'Último presidente de la Real Audiencia de Charcas, figura histórica asociada a la época del edificio.',
          },
        ],
        objects: [
          {
            name: 'Terrazas y cúpulas con tejas coloniales',
            description:
              'Azoteas transitables entre campanarios, cúpulas blancas y techos de teja con vista panorámica de Sucre.',
          },
          {
            name: 'Pinturas de escuela colonial',
            description:
              'Obras pictóricas virreinales conservadas en los ambientes del antiguo convento.',
          },
          {
            name: 'Cripta subterránea histórica',
            description:
              'Espacio subterráneo bajo el templo donde reposan personajes eclesiásticos y coloniales.',
          },
        ],
        funFact:
          'Según la tradición oral sucrense, túneles subterráneos habrían conectado este convento con otros templos coloniales del centro.',
      },
      en: {
        name: 'San Felipe Neri Convent',
        story:
          'Built between 1795 and 1800 with carved stone from Churuquella Hill, this neoclassical convent is one of Sucre’s coolest architectural gems. Today it blends colonial heritage with school life, yet its biggest highlight sits overhead: you can climb to the rooftops and walk among white domes and terracotta tiles with sweeping views of the White City. Below, quiet cloisters and a historic crypt preserve centuries of local stories.',
        characters: [
          {
            name: 'Archbishop José Antonio de San Alberto',
            description:
              'Key patron who promoted the late-18th-century construction of the Oratory convent.',
          },
          {
            name: 'Ramón García Pizarro',
            description:
              'Last president of the Royal Audience of Charcas, linked to the historical era of the complex.',
          },
        ],
        objects: [
          {
            name: 'Rooftop terraces and terracotta-tiled domes',
            description:
              'Walkable rooftop terraces among bell towers, white domes, and clay tiles overlooking Sucre.',
          },
          {
            name: 'Colonial-era paintings',
            description:
              'Historic colonial school paintings preserved inside the former convent.',
          },
          {
            name: 'Underground historic crypt',
            description:
              'Subterranean burial vault beneath the church holding colonial-era figures.',
          },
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
    images: [
      {
        url: 'https://upload.wikimedia.org/wikipedia/commons/2/26/Bolivia_-Sucre_-_La_Recoleta.jpg',
        alt: {
          es: 'Arquerías blancas y plaza del Mirador de La Recoleta en Sucre',
          en: 'White arches and plaza at La Recoleta Viewpoint in Sucre',
        },
        credit: 'Mario Falcetti',
        license: 'CC BY 4.0',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Bolivia_-Sucre_-_La_Recoleta.jpg',
      },
    ],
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
          {
            name: 'Obispo Alonso Ramírez de Vergara',
            description:
              'Donó los terrenos iniciales para establecer el monasterio franciscano a las faldas del Churuquella.',
          },
          {
            name: 'Padre Francisco de Morales',
            description:
              'Primer responsable de la fundación del convento franciscano de La Recoleta en 1601.',
          },
          {
            name: 'Juan Pérez de Villarroel (tallador del coro)',
            description:
              'Maestro ebanista del siglo XVII autor de la célebre sillería del coro tallada en cedro.',
          },
        ],
        objects: [
          {
            name: 'Arquerías del mirador sobre Sucre',
            description:
              'Arcos blancos en la Plaza Pedro Anzúrez desde donde se contempla toda la Ciudad Blanca.',
          },
          {
            name: 'Fuente histórica La Peregrina (1630)',
            description:
              'Fuente colonial de piedra ubicada en la plaza exterior de La Recoleta.',
          },
          {
            name: 'Sillería de coro tallada en cedro del monasterio',
            description:
              'Conjunto escultórico tallado en madera de cedro en el siglo XVII dentro del monasterio vecino.',
          },
        ],
        funFact:
          'En el huerto del monasterio vecino sobrevive un cedro centenario de varios siglos, testigo silencioso de casi toda la historia de Sucre.',
      },
      en: {
        name: 'La Recoleta Viewpoint',
        story:
          'High above the historic center at the foot of Churuquella Hill, Plaza Pedro Anzúrez and its white arched lookout offer the ultimate sunset panorama over Sucre. Right beside it stands the Franciscan Monastery of La Recoleta, founded in 1601 as a retreat on the edge of the colonial city. It is the go-to spot to take in the sea of terracotta roofs, snap photos, and see how Sucre expanded from these hillsides.',
        characters: [
          {
            name: 'Bishop Alonso Ramírez de Vergara',
            description:
              'Donated the original hillside grounds to establish the Franciscan monastery.',
          },
          {
            name: 'Father Francisco de Morales',
            description:
              'First friar in charge of founding the Monastery of La Recoleta in 1601.',
          },
          {
            name: 'Juan Pérez de Villarroel (choir woodcarver)',
            description:
              '17th-century master woodcarver who crafted the cedar choir stalls inside the monastery.',
          },
        ],
        objects: [
          {
            name: 'White lookout arches over Sucre',
            description:
              'Iconic white colonial arches framing panoramic sunset views of the White City.',
          },
          {
            name: 'La Peregrina historic fountain (1630)',
            description:
              'Colonial stone water fountain standing in Plaza Pedro Anzúrez.',
          },
          {
            name: '17th-century cedar choir stalls inside the monastery',
            description:
              'Intricately carved cedarwood choir stalls preserved in the neighboring Franciscan monastery.',
          },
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
    images: [CAL_ORCKO_WALL_IMAGE],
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
          {
            name: 'Christian Meyer (paleontólogo investigador)',
            description:
              'Paleontólogo suizo que lideró los estudios científicos internacionales sobre las huellas de Cal Orck’o.',
          },
          {
            name: 'Equipos científicos internacionales de los años 90',
            description:
              'Investigadores que documentaron la magnitud de las pistas fósiles en la Formación El Molino.',
          },
        ],
        objects: [
          {
            name: "Farallón de huellas fósiles de Cal Orck'o",
            description:
              'Pared casi vertical de unos 65.000 m² con 12.092 huellas en 465 rastros de distintos grupos de dinosaurios.',
            image: CAL_ORCKO_WALL_IMAGE,
          },
          {
            name: 'Réplica a escala real de un Titanosaurio',
            description:
              'Escultura monumental del parque que ayuda a imaginar el tamaño de los saurópodos que dejaron sus rastros.',
          },
          {
            name: 'Sendero paleontológico con esculturas del Cretácico',
            description:
              'Recorrido educativo con modelos a escala de los grupos de dinosaurios del Maastrichtiano medio.',
          },
        ],
        funFact:
          "El muro de Cal Orck'o reúne miles de huellas de distintas especies de dinosaurios en un solo plano casi vertical de unos 73 grados.",
      },
      en: {
        name: "Cal Orck'o Cretaceous Park",
        story:
          'Sucre’s story goes far beyond colonial times—just minutes from downtown lies a portal 68 million years into the past. On the massive limestone cliff of Cal Orck’o, tectonic forces tilted an ancient lakeshore nearly upright, revealing thousands of real dinosaur footprints. Facing the cliff, the Cretaceous Park displays life-size dinosaur sculptures so you can feel the sheer scale of the creatures that once roamed Chuquisaca.',
        characters: [
          {
            name: 'Christian Meyer (paleontologist)',
            description:
              'Swiss paleontologist who led international ichnological studies of the Cal Orck’o trackways.',
          },
          {
            name: '1990s international research teams',
            description:
              'Scientists who mapped and documented the fossilized footprints in the El Molino Formation.',
          },
        ],
        objects: [
          {
            name: "Cal Orck'o fossilized footprint wall",
            description:
              'Nearly vertical ~65,000 m² limestone wall preserving 12,092 tracks across 465 trackways.',
            image: CAL_ORCKO_WALL_IMAGE,
          },
          {
            name: 'Life-size Titanosaur sculpture',
            description:
              'Monumental sculpture illustrating the scale of the sauropod group that left tracks nearby.',
          },
          {
            name: 'Cretaceous paleontology trail models',
            description:
              'Educational walkway with scale models of the Middle Maastrichtian dinosaur groups.',
          },
        ],
        funFact:
          "The Cal Orck'o limestone wall preserves thousands of footprints from multiple dinosaur groups tilted at a dramatic ~73-degree angle.",
      },
    },
  },
]
