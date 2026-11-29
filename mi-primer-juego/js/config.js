// Constantes globales del juego
const W = 800, H = 640;
const T = 64, COLS = 11, ROWS = 8;
const HUD_H = 76;

const COLORS = {
    bg: 0x140b18, panel: 0x24142c, plum: 0x3a1f47,
    red: 0xb3123a, lime: 0x9fd356, neon: 0xff1f3d, bone: 0xefe3c8
};
const FONT_TITLE = '"Creepster", "Impact", cursive';
const FONT_BODY = '"Rubik", "Segoe UI", sans-serif';

// Leyenda: # obstáculo, P asesino, V víctima, S víctima sobria (huye si el asesino se para a su lado), F aparición de la víctima final, . piso
// intro: cartel que explica una mecánica nueva al entrar al nivel
// victimTex: dibujo de cada víctima en orden de lectura del mapa (sin repetir dentro del nivel); finalTex: la víctima final
// Todos los niveles se verificaron con un solver: "par" es la solución mínima para eliminar a las víctimas,
// "maxMoves" es el límite (par + 2; par + 3 o 4 en el caso 2) y "finalMoves" alcanza para atrapar a la víctima final desde
// cualquier casilla donde pueda terminar el asesino. La dificultad sube con cada nivel.
// Caso 1 (Quito): el Sargento, un policía corrupto que mataba estudiantes borrachos alrededor de la Universidad Central.
// Todos los escenarios están en esa zona: el local de shawarmas, las calles, un bar, el campus y las fiestas de Quito.
// La historia de cada nivel está en js/story.js.
const LEVELS = [
    {
        name: 'Shawarmas frente a la Central',
        par: 13,
        maxMoves: 15,
        finalMoves: 4,
        finalAlt: [{ r: 7, c: 10 }, { r: 5, c: 10 }],
        map: [
            '...V.#.....',
            '........#..',
            '.......#...',
            '.......#...',
            '.....#...V.',
            '###...#..#.',
            'V......#..F',
            'P####..#...'
        ],
        // Escenario: local de shawarmas frente a la Universidad Central, con su trompo (G) y cocina (k) y un baño sucio (b) en la esquina inferior izquierda.
        // Cada obstáculo (#) del mapa tiene aquí su objeto; ver THEMES más abajo.
        theme: 'fastfood',
        victimTex: ['victimA', 'victimB', 'victimC'],
        decor: [
            '.....D..kkk',
            '........Gkk',
            '.......Rkkk',
            '.......Ckkk',
            '.....M.....',
            'WWW...M..X.',
            'bbb....S...',
            'bTLON..S...'
        ],
        // Tabique del baño: borde izquierdo de la columna 3, filas 5 a 7, con la puerta en la fila 6.
        // Solo es dibujo: las casillas a ambos lados de las partes cerradas ya son obstáculos.
        partitions: [{ c: 3, r0: 5, r1: 7, door: 6 }],
    },
    {
        name: 'Calles solitarias',
        par: 15,
        maxMoves: 17,
        finalMoves: 4,
        map: [
            '....V.#F...',
            '......#....',
            '.#.#.#..#..',
            'P......#...',
            '.....##....',
            '..#V.#.....',
            '....V.#V...',
            '....#..#..#'
        ],
        // Escenario: calle vacía junto a la universidad, con veredas (w), paso cebra (x), autos estacionados y garúa
        theme: 'street',
        victimTex: ['victimD', 'victimE', 'victimF', 'victimG'],
        decor: [
            'wwwwwwHwwww',
            'wwwwwwLwwww',
            'wTwLwBwwSww',
            '.......O.xx',
            '.....KZ..xx',
            '..O..A...xx',
            'wwwwwwLwwww',
            'wwwwTwwNwwW'
        ]
    },
    {
        name: 'El bar de la esquina',
        par: 18,
        maxMoves: 20,
        finalMoves: 4,
        map: [
            '#...#P...#.',
            '....###..V.',
            '........#.#',
            '.##......#.',
            '.#...V...#.',
            'F..........',
            '#...#..##V.',
            '...#..###.V'
        ],
        // Escenario: bar de estudiantes cerca de la Central, con barra, billar, rocola y el baño (b) abajo a la derecha
        theme: 'bar',
        // Dibujo de cada víctima en orden de lectura del mapa, y de la víctima final
        victimTex: ['victimA', 'victimB', 'victimC', 'finalGirl'],
        finalTex: 'victimH',
        // Pareja en el baño del bar (el chico y la chica del vestido rosa): corazones en vez de notas
        lovers: [{ r: 6, c: 9 }, { r: 7, c: 10 }],
        decor: [
            'J...D....Y.',
            '....CQC....',
            '........T.S',
            '.PZ......T.',
            '.R.......U.',
            '...........',
            'R...T..WWbb',
            '...X..LKKbb'
        ]
    },
    {
        name: 'El campus de noche',
        par: 20,
        maxMoves: 22,
        finalMoves: 5,
        map: [
            '......###..',
            '..#.......V',
            '.V#.#.##...',
            '...#V...#V#',
            '#.V......P.',
            '........#.#',
            '...........',
            'F.#.#......'
        ],
        // Escenario: el campus de la Universidad Central de noche, con la plaza (p), el busto y la pileta
        theme: 'campus',
        victimTex: ['victimA', 'victimB', 'victimC', 'victimD', 'victimH'],
        finalTex: 'finalGirl',
        decor: [
            '......FEF..',
            '..N..pppp..',
            '..T.LpSOp..',
            '...B.pppK.L',
            'A..........',
            '........B.X',
            '...........',
            '..T.H......'
        ]
    },
    {
        name: 'Fiestas de Quito',
        par: 25,
        maxMoves: 27,
        finalMoves: 4,
        map: [
            '..##....#..',
            '....#P#....',
            '..V...VF#.V',
            '.##...##..#',
            '..#...#..#.',
            'V.#.#.....V',
            '##......#..',
            '..##..#.#..'
        ],
        // Escenario: la calle de la universidad en fiestas de Quito, con la chiva (C), canelazo (Q), parlantes y la tarima
        theme: 'fiestas',
        victimTex: ['victimE', 'victimF', 'victimG', 'victimH', 'victimI'],
        decor: [
            'wwHHwwwwLww',
            '....Q.A....',
            '........S..',
            '.YZ...CZ..L',
            '..A...OxxT.',
            '..Q.S..xx..',
            'KZ......L..',
            'wwMZwwAwTww'
        ]
    }
];

// Caso 2 (Ibarra): Don Efraín, el hombre del río. Su habilidad (Espacio) es preguntarle a la cabeza de su hermano
// Aurelio, que marca los siguientes 5 pasos de la mejor ruta; por eso los niveles son más largos y dan 3 o 4 movimientos de margen.
// Las víctimas son el equipo de filmación que llegó buscando locaciones para un corto de terror (ver js/story.js).
const TAHUANDO_LEVELS = [
    {
        name: 'Orillas del río Tahuando',
        // Escenario: la orilla del río Tahuando de noche, con niebla. La furgoneta del rodaje (K) llegó buscando otra locación;
        // el río (W) baja por la columna 7.
        par: 30,
        maxMoves: 34,
        finalMoves: 4,
        map: [
            '.#.....#.F#',
            '##....##P.V',
            '..##....V..',
            '..........#',
            '.#.#....#..',
            '....#.V#...',
            '#V..#..#.#V',
            'V..#.#.#...'
        ],
        theme: 'river',
        victimTex: ['crewCamera', 'crewSound', 'crewClapper', 'crewGaffer', 'crewActor', 'crewMakeup'],
        finalTex: 'crewScout',
        decor: [
            '.E.....U..S',
            'GJ....KZ...',
            '..CZ.......',
            '..........O',
            '.U.Y....F..',
            '....M..W...',
            'E...A..W.R.',
            '...J.N.W...'
        ]
    },
    {
        name: 'Puntas junto al fuego',
        // Sin la huida de las sobrias (S) el nivel no tiene solución: hay que usarla. Margen de 3 movimientos.
        // Escenario: fogata frente a la casa de Don Efraín (H), con sus damajuanas de puntas (D).
        par: 28,
        maxMoves: 31,
        finalMoves: 4,
        map: [
            'F##...#..#.',
            '...#..V..#.',
            '....#..#VP#',
            '.....V..#..',
            '..#.#..S...',
            '#...#....#.',
            'S..#...#...',
            '..#..V.V.#.'
        ],
        theme: 'river',
        victimTex: ['crewActor', 'crewCamera', 'crewGaffer', 'crewProducer', 'crewSound', 'crewClapper', 'crewScout'],
        finalTex: 'crewMakeup',
        decor: [
            '.HZ...U..W.',
            '...R.....W.',
            '....F..X..O',
            '........L..',
            '..B.A......',
            'U...D....R.',
            '...Y...J...',
            '..S......E.'
        ],
        intro: {
            title: 'Equipo sobrio',
            lines: [
                'Los del equipo sin notas musicales',
                'no tomaron puntas: están sobrios.',
                'Si el asesino se para justo a su lado,',
                'huyen en línea recta alejándose de él',
                'hasta que algo les cierre el paso.',
                '¡Úsalo para acercarlos!'
            ]
        }
    },
    {
        name: 'El patio de las cruces',
        // Tres sobrias; la solución óptima es única y necesita hacer huir a víctimas al menos 3 veces. Margen de 3 movimientos.
        // Escenario: el patio de las cruces bajo la lluvia; la casa arriba (H, W) con su corredor (p) y el rodaje entre las cruces.
        par: 33,
        maxMoves: 36,
        finalMoves: 4,
        map: [
            '.###V.S.#..',
            '#.V.#.S..P.',
            '...........',
            'V#...#.#...',
            '#V#.V....F#',
            '......##..#',
            '..S##.#....',
            '.#......#..'
        ],
        theme: 'yard',
        victimTex: ['crewCamera', 'crewSound', 'crewGaffer', 'crewDirector', 'crewClapper', 'crewActor', 'crewScout', 'crewMakeup'],
        finalTex: 'crewProducer',
        decor: [
            '.HWH....G..',
            'QpppK......',
            '...........',
            '.U...M.Y...',
            'J.U.......B',
            '......CZ..E',
            '...YJ.I....',
            '.D......U..'
        ]
    },
    {
        name: 'El trapiche viejo',
        // Un poco más fácil que el 2-3: 7 víctimas (2 sobrias, ambas imprescindibles) y basta con 2 huidas. Margen de 3 movimientos.
        // Escenario: el trapiche donde Don Efraín muele caña (R) y destila sus puntas (A), con bagazo en el piso (h).
        par: 31,
        maxMoves: 34,
        finalMoves: 4,
        map: [
            '..VV.#V....',
            '..######...',
            '#.###FP...#',
            '...#..#..#.',
            '.........##',
            '.S....#.#.V',
            'V.#..S..#.#',
            '.#....#...#'
        ],
        theme: 'trapiche',
        victimTex: ['crewClapper', 'crewActor', 'crewCamera', 'crewMakeup', 'crewGaffer', 'crewScout', 'crewProducer'],
        finalTex: 'crewDirector',
        decor: [
            'hhhhhCh....',
            '..RZABDC...',
            'T.SCS.....T',
            '...P..M..P.',
            '.........SB',
            '......P.D..',
            '..C.....B.T',
            '.S....E...D'
        ]
    },
    {
        name: 'El altar de Aurelio',
        // El más difícil del caso: solo se entra a la casa por la puerta (fila 5, columna 4).
        // 8 víctimas (3 sobrias, 2 de ellas imprescindibles), solución óptima única. Margen de 3 movimientos.
        // Escenario: la casa de adobe por dentro (i), con el altar (A) y la cabeza de Aurelio encima; afuera, más cruces.
        par: 41,
        maxMoves: 44,
        finalMoves: 4,
        map: [
            '#.#V...P...',
            '#...#######',
            '...###...#.',
            '....#V.#..V',
            'V#..#S..##.',
            '.#....F...#',
            '.S..###....',
            '.VS.####...'
        ],
        theme: 'house',
        victimTex: ['crewDirector', 'crewCamera', 'crewSound', 'crewGaffer', 'crewProducer', 'crewScout', 'crewClapper', 'crewMakeup'],
        finalTex: 'finalGirl',
        decor: [
            'E.F........',
            'Y...OHHHHHH',
            '...RVLiiiSi',
            '....ViiAiii',
            '.J..DiiiBKi',
            '.E..iiiiiiT',
            '....VXCiiii',
            '....VKXLiii'
        ]
    }
];

// Decorados por tema. En cada uno: letra de obstáculo -> textura y zona de piso que va debajo
// ('.' es el piso normal del tema); "floors" da los dos pisos alternos de cada zona.
// Opcionales: w (ancho en casillas), glow (resplandor que late; true = calor naranja, o un color), flicker (zona con luz que parpadea),
// fiestas (banderines rojos y azules de Quito y confeti), bulbs: false (sin los foquitos de feria),
// foggy (niebla del río que cruza el tablero y luciérnagas), rainy (lluvia, relámpagos y vapor de las alcantarillas m),
// indoor (zona bajo techo: la niebla no entra),
// top (imagen encima del objeto: { tex, scale, dy }).
const THEMES = {
    fastfood: {
        floors: { '.': ['ffFloorA', 'ffFloorB'], k: ['ffKitchen', 'ffKitchen'], b: ['bathFloorA', 'bathFloorB'] },
        flicker: { zone: 'b', color: 0x9fd356 },
        obstacles: {
            D: { tex: 'ffSoda', floor: '.' }, G: { tex: 'ffShawarma', floor: 'k', glow: true }, R: { tex: 'ffRegister', floor: '.' },
            C: { tex: 'ffCounter', floor: '.' }, M: { tex: 'ffTable', floor: '.' }, X: { tex: 'ffTrash', floor: '.' },
            S: { tex: 'ffBooth', floor: '.' }, W: { tex: 'bathWall', floor: 'b' },
            T: { tex: 'bathToilet', floor: 'b' }, L: { tex: 'bathSink', floor: 'b' },
            O: { tex: 'ffMop', floor: '.' }, N: { tex: 'ffCondiments', floor: '.' }
        }
    },
    street: {
        floors: { '.': ['stAsphaltA', 'stAsphaltB'], w: ['stSidewalkA', 'stSidewalkB'], x: ['stCross', 'stCross'] },
        rainy: true,
        obstacles: {
            H: { tex: 'stShutter', floor: 'w' }, L: { tex: 'stLamp', floor: 'w', glow: 0xffd27a }, T: { tex: 'stTrash', floor: 'w' },
            B: { tex: 'stBollard', floor: 'w' }, S: { tex: 'stBusStop', floor: 'w' }, O: { tex: 'stCone', floor: '.' },
            K: { tex: 'stCar', floor: '.', w: 2 }, A: { tex: 'stBarrier', floor: '.' }, N: { tex: 'stKiosk', floor: 'w' },
            W: { tex: 'stPosters', floor: 'w' }, Z: { tex: null, floor: '.' }
        }
    },
    bar: {
        floors: { '.': ['brFloorA', 'brFloorB'], b: ['bathFloorA', 'bathFloorB'] },
        flicker: { zone: 'b', color: 0x9fd356 },
        bulbs: false,
        obstacles: {
            J: { tex: 'brJukebox', floor: '.', glow: 0xff4fb8 }, D: { tex: 'brDart', floor: '.' }, Y: { tex: 'brShelf', floor: '.', glow: 0xff4fb8 },
            C: { tex: 'brCounter', floor: '.' }, Q: { tex: 'brTaps', floor: '.' }, T: { tex: 'brTable', floor: '.' },
            S: { tex: 'stSpeaker', floor: '.' }, P: { tex: 'brPool', floor: '.', w: 2 }, R: { tex: 'brCrates', floor: '.' },
            U: { tex: 'brSofa', floor: '.' }, X: { tex: 'ffTrash', floor: '.' }, W: { tex: 'bathWall', floor: 'b' },
            L: { tex: 'bathSink', floor: 'b' }, K: { tex: 'bathToilet', floor: 'b' }, Z: { tex: null, floor: '.' }
        }
    },
    campus: {
        floors: { '.': ['parkGrassA', 'parkGrassB'], p: ['stSidewalkA', 'stSidewalkB'] },
        foggy: true,
        obstacles: {
            F: { tex: 'ucFacade', floor: '.' }, E: { tex: 'ucEntrance', floor: '.' }, N: { tex: 'ucBoard', floor: '.' },
            T: { tex: 'parkTree', floor: '.' }, L: { tex: 'stLamp', floor: '.', glow: 0xffd27a }, S: { tex: 'ucStatue', floor: 'p' },
            O: { tex: 'ucFountain', floor: 'p' }, B: { tex: 'parkBench', floor: '.' }, K: { tex: 'ucBikes', floor: 'p' },
            A: { tex: 'stKiosk', floor: '.' }, X: { tex: 'stTrash', floor: '.' }, H: { tex: 'parkBush', floor: '.' }
        }
    },
    fiestas: {
        floors: { '.': ['stAsphaltA', 'stAsphaltB'], w: ['stSidewalkA', 'stSidewalkB'], x: ['stCross', 'stCross'] },
        fiestas: true,
        obstacles: {
            H: { tex: 'stShutter', floor: 'w' }, L: { tex: 'stLamp', floor: '.', glow: 0xffd27a }, Q: { tex: 'stCanelazo', floor: '.', glow: true },
            A: { tex: 'stBarrier', floor: '.' }, S: { tex: 'stSpeaker', floor: '.' }, Y: { tex: 'stTaxi', floor: '.', w: 2 },
            C: { tex: 'chiva', floor: '.', w: 2, glow: 0xffd23a }, O: { tex: 'stCone', floor: '.' }, T: { tex: 'stTrash', floor: '.' },
            K: { tex: 'stCar', floor: '.', w: 2 }, M: { tex: 'stStage', floor: 'w', w: 2, glow: 0xff4fb8 }, Z: { tex: null, floor: '.' }
        }
    },
    river: {
        floors: { '.': ['cmDirtA', 'cmDirtB'] },
        foggy: true,
        obstacles: {
            E: { tex: 'ibEuca', floor: '.' }, P: { tex: 'cmPine', floor: '.' }, S: { tex: 'ibSign', floor: '.' },
            K: { tex: 'ibVan', floor: '.', w: 2 }, C: { tex: 'ibCases', floor: '.', w: 2 }, H: { tex: 'ibHouse', floor: '.', w: 2, glow: 0xd8a83a },
            O: { tex: 'cmOuthouse', floor: '.' }, B: { tex: 'cmBush', floor: '.' }, R: { tex: 'cmRock', floor: '.' },
            F: { tex: 'cmFire', floor: '.', glow: true }, L: { tex: 'cmLogs', floor: '.' }, W: { tex: 'cmWater', floor: '.' },
            A: { tex: 'cmStumpAxe', floor: '.' }, T: { tex: 'cmStump', floor: '.' }, N: { tex: 'cmTent', floor: '.' },
            D: { tex: 'ibJugs', floor: '.' }, X: { tex: 'cmBoombox', floor: '.' }, G: { tex: 'ibPenco', floor: '.' },
            M: { tex: 'ibTripod', floor: '.' }, U: { tex: 'ibCrossA', floor: '.' }, Y: { tex: 'ibCrossB', floor: '.' },
            J: { tex: 'ibCrossC', floor: '.' }, Z: { tex: null, floor: '.' }
        }
    },
    yard: {
        floors: { '.': ['ydGrassA', 'ydGrassB'], p: ['ydPorchA', 'ydPorchB'] },
        rainy: true,
        obstacles: {
            H: { tex: 'ydWall', floor: 'p' }, W: { tex: 'ydWindow', floor: 'p', glow: 0xd8a83a }, K: { tex: 'ydSink', floor: 'p' },
            Q: { tex: 'ibPenco', floor: '.' }, G: { tex: 'ydCoop', floor: '.' }, B: { tex: 'ydBarrel', floor: '.' },
            E: { tex: 'ibEuca', floor: '.' }, M: { tex: 'ibTripod', floor: '.' }, I: { tex: 'ibLightStand', floor: '.', glow: 0xfff2c0 },
            D: { tex: 'ibChair', floor: '.' }, C: { tex: 'ibCases', floor: '.', w: 2 }, U: { tex: 'ibCrossA', floor: '.' },
            Y: { tex: 'ibCrossB', floor: '.' }, J: { tex: 'ibCrossC', floor: '.' }, Z: { tex: null, floor: '.' }
        }
    },
    trapiche: {
        floors: { '.': ['tpFloorA', 'tpFloorB'], h: ['tpBagasseA', 'tpBagasseB'] },
        flicker: { zone: '.', color: 0xffb060 },
        bulbs: false,
        obstacles: {
            R: { tex: 'tpPress', floor: '.', w: 2 }, A: { tex: 'tpStill', floor: '.', glow: true }, B: { tex: 'tpBarrel', floor: '.' },
            D: { tex: 'ibJugs', floor: '.' }, C: { tex: 'tpCane', floor: '.' }, S: { tex: 'tpSacks', floor: '.' },
            T: { tex: 'tpTools', floor: '.' }, P: { tex: 'tpPost', floor: '.', glow: 0xffd24a }, M: { tex: 'ibTripod', floor: '.' },
            E: { tex: 'ibCaseSmall', floor: '.' }, Z: { tex: null, floor: '.' }
        }
    },
    house: {
        floors: { '.': ['cmDirtA', 'cmDirtB'], i: ['shFloorA', 'shFloorB'] },
        foggy: true,
        indoor: 'i',
        obstacles: {
            H: { tex: 'shWallH', floor: 'i' }, V: { tex: 'shWallV', floor: 'i' }, O: { tex: 'shCorner', floor: 'i' },
            D: { tex: 'shWallDoor', floor: 'i' },
            A: { tex: 'shAltar', floor: 'i', glow: 0xffb020, top: { tex: 'brotherHead', scale: 0.4, dy: -10 } },
            B: { tex: 'shBed', floor: 'i' }, S: { tex: 'shStove', floor: 'i', glow: true }, T: { tex: 'shTable', floor: 'i', glow: 0xd8a83a },
            L: { tex: 'shShelf', floor: 'i' }, K: { tex: 'shTrunk', floor: 'i' }, X: { tex: 'shBones', floor: 'i' },
            C: { tex: 'shCandles', floor: 'i', glow: 0xffb020 },
            R: { tex: 'cmRock', floor: '.' }, Y: { tex: 'cmStumpAxe', floor: '.' },
            E: { tex: 'ibCrossA', floor: '.' }, F: { tex: 'ibCrossC', floor: '.' }, J: { tex: 'ibCrossB', floor: '.' }
        }
    }
};

// Casos de la antología: cada uno es una historia distinta de Ecuador, con su asesino, su ciudad y 5 niveles.
// Un caso sin niveles se muestra como "Muy pronto". planned: casillas de nivel que se muestran aunque todavía no existan;
// ability y hints: habilidad del asesino y usos por nivel.
const WORLDS = [
    { name: 'El Sargento de la Central', place: 'Quito', killerTex: 'cop', levels: LEVELS },
    { name: 'Las cruces del río Tahuando', place: 'Ibarra', killerTex: 'efrain', ability: 'brother', hints: 3, planned: 5, levels: TAHUANDO_LEVELS },
    // Próximo caso: todavía sin niveles, se muestra como "Muy pronto"
    { name: 'La señora de los chuzos', place: 'Cuenca', levels: [] }
];

// Dificultad del minijuego de precisión: ancho de zona por ronda y velocidad de la aguja
const DIFFICULTY = {
    facil:   { label: 'Fácil',   zones: [120, 95, 75], speed: 260 },
    normal:  { label: 'Normal',  zones: [90, 66, 48],  speed: 360 },
    dificil: { label: 'Difícil', zones: [70, 48, 32],  speed: 470 }
};

// Ajustes persistentes
const Store = {
    key: 'risas-macabras',
    load() { try { return JSON.parse(localStorage.getItem(this.key) || '{}'); } catch (e) { return {}; } },
    save(o) { try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (e) { /* sin almacenamiento */ } }
};
const GameSettings = Object.assign({ introSeen: false, sound: true, difficulty: 'normal', grid: false, best: 0, progress: {}, stars: {}, lastPlayed: null }, Store.load());
function saveSettings() { Store.save(GameSettings); }

// Progreso por caso (en el código, "world"): niveles desbloqueados (al menos el primero) y mejores estrellas de cada nivel
// Un mundo se abre al superar el último nivel del anterior
// Con el código secreto (unlockAll) todo queda abierto
const UNLOCK_CODE = 'TAHUANDO';
function worldUnlocked(w) { return w === 0 || GameSettings.unlockAll || (GameSettings.progress[w - 1] || 1) > WORLDS[w - 1].levels.length; }
function unlockedLevels(w) {
    if (!worldUnlocked(w)) return 0;
    return GameSettings.unlockAll ? WORLDS[w].levels.length : Math.min(WORLDS[w].levels.length, GameSettings.progress[w] || 1);
}
// Último nivel jugado (no el último desbloqueado), si todavía existe en la lista de mundos
function lastPlayedLevel() {
    const p = GameSettings.lastPlayed;
    return p && WORLDS[p.world] && WORLDS[p.world].levels[p.level] ? p : null;
}
function levelStars(w, l) { return GameSettings.stars[`${w}-${l}`] || 0; }
function recordLevelResult(w, l, stars) {
    GameSettings.progress[w] = Math.max(GameSettings.progress[w] || 1, l + 2);
    const k = `${w}-${l}`;
    GameSettings.stars[k] = Math.max(GameSettings.stars[k] || 0, stars);
    saveSettings();
}
