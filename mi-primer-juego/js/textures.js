// Todas las texturas se dibujan por código: el juego no depende de imágenes externas
function generateTextures(scene) {
    if (scene.textures.exists('cop')) return;
    const mk = (key, w, h, draw) => {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        draw(g);
        g.generateTexture(key, w, h);
        g.destroy();
    };

    // Piso tipo feria abandonada (damero oscuro)
    const floor = (key, tones) => mk(key, T, T, g => {
        for (let i = 0; i < 4; i++) {
            g.fillStyle(tones[i % tones.length]); g.fillRect(0, i * 16, T, 16);
            g.fillStyle(0x000000, 0.35); g.fillRect(0, i * 16 + 15, T, 1);
            g.fillStyle(0xffffff, 0.04); g.fillRect(0, i * 16, T, 1);
            const seam = (i % 2) ? 22 : 46;
            g.fillStyle(0x000000, 0.3); g.fillRect(seam, i * 16, 1, 15);
            g.fillStyle(0x000000, 0.25); g.fillCircle(seam + 4, i * 16 + 8, 1);
        }
        g.lineStyle(1, 0x000000, 0.12); g.lineBetween(6, 6, 18, 7); g.lineBetween(30, 38, 44, 39);
    });
    floor('floorA', [0x2b1d24, 0x31212a, 0x281a21, 0x2e1f27]);
    floor('floorB', [0x251920, 0x2b1d25, 0x22171d, 0x281b22]);

    // Panel de carpa de circo con franjas
    mk('wall', T, T, g => {
        g.fillStyle(0x3b0a16); g.fillRect(0, 0, T, T);
        for (let x = 4; x < T - 4; x += 14) {
            g.fillStyle(0x9e1530); g.fillRect(x, 6, 7, T - 12);
            g.fillStyle(0xe9dcc0); g.fillRect(x + 7, 6, 7, T - 12);
        }
        g.fillStyle(0xff1f3d); g.fillRect(2, 2, T - 4, 5); g.fillRect(2, T - 7, T - 4, 5);
        g.fillStyle(0x000000, 0.25); g.fillRect(2, T - 7, T - 4, 5);
    });

    // Caja de madera con estrella pintada
    mk('crate', T, T, g => {
        g.fillStyle(0x5a3a22); g.fillRect(4, 4, T - 8, T - 8);
        g.lineStyle(4, 0x3a2414); g.strokeRect(6, 6, T - 12, T - 12);
        g.lineBetween(8, 8, T - 8, T - 8); g.lineBetween(T - 8, 8, 8, T - 8);
        g.fillStyle(0xff1f3d, 0.85); g.fillCircle(T / 2, T / 2, 7);
        g.fillStyle(0x000000, 0.3); g.fillRect(4, T - 10, T - 8, 6);
    });

    // Personajes en pixel art: mapas de 85 filas dibujados a 2 px por píxel (texturas de 170 px de alto,
    // y el ancho que tenga el mapa). La paleta es un objeto por letra, o una lista donde 'A' = 0, 'B' = 1, ...;
    // '.' es transparente. "pad" agrega espacio arriba (para gorros) y "extra" dibuja encima.
    const PAL_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const HAT_PAD = 40;
    const CHAR_MAPS = {};
    // Piel de los adolescentes un poco menos pálida: los tonos beige claros (piel y sus sombras) se entibian;
    // el pelo rubio, la ropa y los contornos no cambian. Las copias con accesorios heredan la paleta ya corregida.
    const TEENS = /^(victim[A-I]|finalGirl)$/;
    const warmSkin = c => {
        const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255;
        if (!(r >= g && g >= b && r >= 140 && r - b >= 12 && r - b <= 48 && (r - b) / r < 0.25)) return c;
        return (Math.round(r * 0.97) << 16) | (Math.round(g * 0.87) << 8) | Math.round(b * 0.76);
    };
    const pixelMap = (key, rows, pal, extra, pad = 0) => {
        if (TEENS.test(key)) pal = Array.isArray(pal) ? pal.map(warmSkin) : Object.fromEntries(Object.entries(pal).map(([k, c]) => [k, warmSkin(c)]));
        CHAR_MAPS[key] = { rows, pal };
        const w = rows[0].length * 2;
        mk(key, w, 170 + pad, g => {
            g.fillStyle(0x000000, 0.35); g.fillEllipse(w / 2 + 1, pad + 166, 80, 10);
            rows.forEach((row, y) => [...row].forEach((ch, x) => {
                if (ch === '.') return;
                g.fillStyle(Array.isArray(pal) ? pal[PAL_KEYS.indexOf(ch)] : pal[ch]); g.fillRect(x * 2, pad + y * 2, 2, 2);
            }));
            if (extra) extra(g);
        });
    };

    // Personajes originales dibujados sobre una cuadrícula de píxeles con rectángulos, elipses, polígonos y líneas;
    // el contorno negro se agrega solo. Devuelve filas + paleta en el mismo formato que usa pixelMap.
    const pixelGrid = (w, h, draw) => {
        const grid = Array.from({ length: h }, () => Array(w).fill(null));
        const P = {
            px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < w && y >= 0 && y < h) grid[y][x] = c; },
            rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.px(x + i, y + j, c); },
            ellipse(cx, cy, rx, ry, c) {
                for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
                    const dx = (x - cx) / rx, dy = (y - cy) / ry;
                    if (dx * dx + dy * dy <= 1) P.px(x, y, c);
                }
            },
            poly(pts, c) {
                const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
                for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
                    let inside = false;
                    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
                        const [xi, yi] = pts[i], [xj, yj] = pts[j];
                        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
                    }
                    if (inside) P.px(x, y, c);
                }
            },
            line(x0, y0, x1, y1, c, t = 1) {
                const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
                for (let i = 0; i <= n; i++) P.rect(Math.round(x0 + (x1 - x0) * i / n - (t - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (t - 1) / 2), t, t, c);
            }
        };
        draw(P);
        const out = grid.map(r => r.slice());
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            if (grid[y][x] !== null) continue;
            if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grid[y + dy] && grid[y + dy][x + dx] != null)) out[y][x] = 0x000000;
        }
        const pal = [];
        const rows = out.map(r => r.map(c => {
            if (c === null) return '.';
            let i = pal.indexOf(c);
            if (i < 0) { pal.push(c); i = pal.length - 1; }
            return PAL_KEYS[i];
        }).join(''));
        return { rows, pal };
    };

    // Sprites convertidos desde las imágenes del autor del juego: se dibujan a la altura de los demás personajes (170 px),
    // con los pies abajo; extra(g, s, top) dibuja encima usando la escala y el borde superior del dibujo.
    const fitSprite = (key, map, pal, extra) => {
        const s = 166 / map.length, w = Math.ceil(map[0].length * s), top = 166 - map.length * s;
        mk(key, w, 170, g => {
            g.fillStyle(0x000000, 0.35); g.fillEllipse(w / 2 + 1, 166, 80, 10);
            map.forEach((row, y) => [...row].forEach((ch, x) => {
                if (ch === '.') return;
                const x0 = Math.round(x * s), y0 = Math.round(top + y * s);
                g.fillStyle(pal[PAL_KEYS.indexOf(ch)]);
                g.fillRect(x0, y0, Math.round((x + 1) * s) - x0, Math.round(top + (y + 1) * s) - y0);
            }));
            if (extra) extra(g, s, top);
        });
    };
    // Asesino del caso 1: "el Sargento", un policía corrupto que rondaba la Universidad Central.
    // Sprite del autor del juego (80x142 píxeles): uniforme azul, gorra con placa dorada, lentes oscuros y el cuchillo ensangrentado
    // que le regaló su papá de niño, antes de abandonarlo.
    const COP_MAP = [
        '......................................AAAAA.....................................',
        '...................................AAAHBDDDHAA..................................',
        '................................AAAAJDVBJJBDDBAA................................',
        '............................AAAAAHCJBDBBHANJDDBAAAA.............................',
        '..........................AAAANABDDBBBAAAiAACJDDAAAF............................',
        '.......................HAAAFVDVVDBBBB...ZQaAHHJBBBBAAA..........................',
        '.......................AAABVDBBBBBBBBAbcdefeeAJBBVVVDAA.........................',
        '....................AAABDDBBBBBBBJCCJHgeaaQddHCCCBBBVVCA........................',
        '...................ADDBBBBBCCCCCCCCCCHgaaQQhbACCCCCCCCCA........................',
        '...................ABJCCCCCCCCCNNNNFNFiQQQQhjFNCCCCCCAA.........................',
        '...................AJCCCCCCCCNCNFCJNNFAQeQecHNJNCCCNAA..........................',
        '....................ACCCNNFFFNNCCCJJJJCAkgZHCJJCFFHA............................',
        '....................FAAHHFNCCCCCJJJJJJJNAHACJJJCCCA.............................',
        '.....................HANNHlFFFHHHHHHHHHHHHHHHHHAHHH.............................',
        '.....................HANAFAEFHFHFFFFAHHHHGHKHHHHHAA.............................',
        '......................AAAAAHFFFEEFEIGGKKKKKKKKKIEFFA............................',
        '.......................H.IGLAAFFEIIGKKKKKKrKrrKKrrKGAA..........................',
        '......................AA.KKKKKHAAAHAAHAAAAAAAAAAAAHAF...........................',
        '.....................KAKKKKKKKxrKqKrrKLL2t.KrqGKGtHF............................',
        '....................AKAKKAAAAAAA6AAAAAAAAA6AAAAAAuAF............................',
        '....................AKKK4LLLLLA6AAAAAATTA6AAAA.A4LHA............................',
        '....................AKKK2mLLLMAAAAAAAATtAAAAAAAAzLAA............................',
        '....................KAKKuuLLRTAAAAAAAAMtAAAAAAAAziiF............................',
        '.....................AiwkLLLLMTTLwRRLMMwkMMSRRRwzHH.............................',
        '......................AtkkLLLTTTTTTTMTTttMMMMMMMzAA.............................',
        '.......................AowLLLMMTTTTMMTptLtMMMMMMzAH.............................',
        '........................AALLLLuTTuTTMTTooiTMMTMMAH..............................',
        '........................AAvLLLvTTTTTTTTTTTTTTTMMHH..............................',
        '..........................ALLLRTTTTTRRRRRRTTTTMMH...............................',
        '..........................FALLLLTMTuMMmMMMMTMTzA................................',
        '...........................FAtLLvTuTHiuRTRHMToAF................................',
        '............................FtovvMTTTMuuTvvTMAH.................................',
        '...........................FFAHARLvuMTMwRkuuHA..................................',
        '.......................AAAAFAFNkAAtvMT7uvupHCNAAAA..............................',
        '......................AAAAAHHCJARLiAHAA.AAADBAHAAAAAF...........................',
        '.....................AAKKKKAACJHtRmAHiAHHADBBACCHHHAAAA.........................',
        '...................AHAGFFFrAAJDJBARLkHNJJDDDNNNCBBDCAHAA........................',
        '.................AAACHKGEKKAFVDDUDAHAVVDDVVADBBBCCCBDDBNAA......................',
        '.................AHBCAGFEIKHFCDUUHFEIHVVVUEBDDDDDVVVCCCVVAA.....................',
        '................FAFBBAGIIEKAFHDUAEEEEAAVVBHVDDDDDVVVDDCDUCA.....................',
        '................AHCJBAEEEIEAJABHFEEEEAAUVABDDDDDDDDVDCDDUAA.....................',
        '................AJDCBDHFAAHFBJHNJAFFFHJHHDBBBBDDVDDDJDDDUUA.....................',
        '................ANBCDDAIACVDDDDDDAHFABDBDVHAAAAHBDDJBDDDVVUA....................',
        '...............AJBBCDDAEAVDDDDDDDAFEFDDDDNagccQeHDVCDDDDDUUA....................',
        '...............ACBDCBDAIHVDDDDDDDHEEFBDDDAgccbQfHDDCDDDDDVUA....................',
        '...............ABBDCJDNqHDDDDDDDDAEEEBDDDAjaaQchHVVCDDDDDDUHA...................',
        '..............HABBBNFVHKNDDDDDDDAEEEEADDDNjaaQcaHVBCDDDDDDUUAA..................',
        '.............AAJBBBCHFIABDDDDDDDAEEEFADDDDAgbQQbBDCNDDDDDDDUA...................',
        '.............AACBBBCAFEEBDBDDDDVAEEEEAVDDVJAbebHVDCNDDDDDDDUHA..................',
        '.............AABBBBCAAAHCCNNCBDDAEEEEAVDBJCHHAANCCCHBDDDDDDDVAF.................',
        '.............AABBCCCACVDVVDVUFVDAEEEEHDVCUVVVDVDVJJACDDDDDDDUAA.................',
        '............AANDBJCCAUVDJDDVUNVBAEEEEADVCVVVVJVVVCJACJDDDDDDUUA.................',
        '............AABBBJCCANDDBVBBDFVAAEEEEFJDJBBVVJVVDHCACJDDDDDDUHA.................',
        '............AHBBBCCCAHNJBBCBJCVAFEEEEFAVVFCJDVVNCFJANCCDDDDDDVHA................',
        '............AJBBBJCCANDJVDVDCCVAEEEEEFNDCCVBCBCBVFCCACCDDDDDDVUA................',
        '............AHBBBJCCAHDVDDDDVCVAEEEEEEAVVJVDDDDDDFCJANCDDDDDDUDA................',
        '...........ACBBBBCCCANVDDDDVVNVAEEEEEFAVVCDDDDDDDFJJANCCDDDDDDUCH...............',
        '...........ABBBBBCCCANDDDDDDVCVAEEEEEEADBCDVDDDDDFJAAAJCDDDDDDDUA...............',
        '...........ABBBBCCCCAAJDDDDDDJVAEEEEEEAVDCVDDDDDBFCA.AACBDDDDDDVA...............',
        '...........ADBBBCCCCHAHDDDDCFBDAEEEEEEADVNVDDDDVNFJA..ACDDDDBBDVGA..............',
        '..........ACBDBBCCCCAAAHHNHJBDVAEEEEEEADDDNNNNHHNJJA..ACBBDJCNCDUAA.............',
        '..........ABBBBBBCCAA.ABVDDVDDBAEEEEEEADDVJBJBBBBJJA..AFJJCCBDDDUHA.............',
        '.........HADCNNCCCCA..AVDDDDDDCAEEEEEEAVDDDDVDDDCJJA...ACCJVDBDBVCNA............',
        '..........HBCCJCCCCA..ADDDDDDDDAEEEEEEAVDDDDDDDDJCNA...ACCCDDBDDVUVA............',
        '........AHCBBBBNCCCA..AJDDDDDDDAEEEEEEADDDDDDDDDCJCA...ACCDBDDBDDUDA............',
        '........AABBBBBBCCCA..AJBJDDDDDDAEEEEADDDDDDDDDDCCJA...ACCCBDDBDJJAA............',
        '........AABBBBBCCNA...AJJJDDDDDVDAEEHDDDDDVVDDDJCCCA...ANJCBDNCCNNCHA...........',
        '.......AAABDCBDCCCA..AAJJCVJDDDDDAAFHDDDDVJDAAAAAAAAHAAANCCDDBCNCNJDA...........',
        '.......ACBBNNCCCCCA.AAAAAHJJBBVDDBHCBDDDDDJAHrrKGHGrKAAAANCNCNBDDUUUA...........',
        '.......ACBBBBCNFCNAAAAAAAAJJCJNAAAHAAAAJJJCAFEGGKAHGGKA.AANJDDDDDDDUA...........',
        '.......ACBBBBBBCNHAAGGrKAHAAAHAFWXXYXYHHAAAAHEGFGAHGFrA.AAJVDDDDDDUUA...........',
        '.......ABBBBBJCCCAAGIGGKHFAIIIAEWOOWWYHEEIEHAFFEIAFIrFA.ACCJDDDDDDDUAA..........',
        '.......ABBBBBJCCCAAGGGGGHEAIIIA7YOOOOYHIIGEAAFFKEAFEGFA.HHCJDDDDDDDUJA..........',
        '.......AABBDDCCCHAAGGEGIAIAIIIAOOOOOOWHGIGEAAEGFGAHIFEA..AACDBDBDDDAAA..........',
        '........AAAHCCCCAFAAGKGHEIFEEEHEPPPPPOHEEEFAFEKGGAHIIIA..AACDDBJAHAA............',
        '........HpkwAAHAAEFAHHFIEEAAAAHAAAHAHAAAHAAAAEGIGAFIGGA...HJHAAAwkt2A...........',
        '......AHLSvRHHAAAEEAHEHKEEAFEHNHAAAAAACFNNNHAEIGGAFGIGA...ACAHHAwRLLA.A.........',
        '.....AHmvTuvLwtAFFEAIIIKEEACCCCCFCCNNCCCCCCHAAHAAAAAAAA....ALLRLTMTTkHA.........',
        '.....AAtuuuTvRwAFFFAGGIGFEHCBBBCNBCNCBBBBBCCAAAAHNNHAA.....ALRRLMTTMuAHH........',
        '.....AHuSwuR4AHHHFFAIGGIAAJBBBBBNBBNJBBBBBBCCCCCCNCCAA.....AvRTTMTTMTH..........',
        '.....AkutHTAit2LAFFAFAFHAHBBBBBBNBBCJBBBBBBBBJJJCCCCAA....AtSMMTMTMMTTAA........',
        '.....AAvkHTmHtkwAEFAAAAHJCBBBBBBHBBCJBBBBBBBBBBBCCCCAA....AtLMTTMMMMTMAA........',
        '.....AASAHMTmiv4AFFAFNNCBBBBBBJBJCBNCBBBBBBBBBBBBBCCCAH...AkTMMMMTMMMT..........',
        '......FHSHHiwmLAFFFACBBBBBBBBBBCCFCNNCBBBBCBBBBBBJCCCAA...A2MRRHHvSMMS..........',
        '........ALLRAAAFFFANBBBBBBBBCCNNNNFNHCCCCCBBBBBBBBCCCAAA...ASAAKGA4LSH..........',
        '.........SSLAAHFFFACBBBBBBBBCJNNNNAAAFNCCCBBBBBBBBCCCCAA...AuiHGGApSuH..........',
        '.........AAA...FFAABBBBBBBBBBBBCCCFAAACBBBBBBBBBBBBCCCAA....HHHGGAHHA...........',
        '................FAABBBBBBBBBBBCCCCAFFACCCBBBBBBBBBBCCCAA......AAHAKqA...........',
        '................HANBBBBBBBBBBBCCCAAF..ACCCBBBBBBBBBCCCCAA...AHHKrI7WH...........',
        '................AHCBBBBBBBBBJCCCCAA...ANCCBBBBBBBBBJCCCAA...AAFHrK7YAA..........',
        '................ABBBBBBBBBBBJCCCCA....AACCBBBBBBBBBBCCCAA.....APPPPOX5H.........',
        '...............FABBBBBBBBBBBCCCCCA.....AACBBBBBBBBBBCCCAA.....FAWWWWWyAA........',
        '...............AABBBBBBBBBBCCCCCA......AACCBBBBBBBBBJCCFAA.....HYWPWWXAA........',
        '...............AABBBBBBBBBBCCCCNA......AACCBBBBBBBBBBCCCAA.....AYY7WWXXA........',
        '...............ABBBBBBBBBBBCCCCAA.......AACBBBBBBBBBBJCCAA......AYWWWWWyA.......',
        '...............ABBBBBBBBBBBCCCFAH........AJCCBBBBBBBBBCCCA......A5YnWWWyH.......',
        '..............HABBBBBBBBBBCCCCAA.........AJCJBBBBBBBBCCCCA......HHWPWWXXyA......',
        '.............AAABBBBBBBBBBCCCCA...........ACCBBBBBBBBBCCJHA.....AAOOOWWXKA......',
        '.............AACBBBBBBBBBBCCCCA...........AJCBBBBBBBBBBCCCA.....FAOYnWWWy.......',
        '.............AABBBBBBBBBBBCCCHA...........ANCCBBBBBBBBBCCCA.......AWPWWWXyH.....',
        '.............AABBBBBBBBBBBCCCAA...........AACCBBBBBBBBBCCCA.......AYW7PWXyH.....',
        '.............AABBBBBBBBBBCCCAA............FANCBBBBBBBBBCCCAH......AHWnn7YyA.....',
        '............FAABBBBBBBBBCCCCAA.............AACCBBBBBBBBJCCAA.......AW7n3WXA.....',
        '............AACBBBBBBBBBCCCCA..............AACCBBBBBBBBBCCHA.......AH7nnWXAH....',
        '............AACBBBBBBBBBCCCCAA.............AACCBBBBBBBBBCCCAA.......HWWnnWXH....',
        '............AABBBBBBBBBBCCCA...............FAACBBBBBBBBBCCCHA.......AFO3n3XHA...',
        '............ANBBBBBBBBBCCCCA.................ACCBBBBBBBBBCCHAA......FF7nn3XKA...',
        '............AABBBBBBBBBCCCCA................AACCBBBBBBBBBBCCAA.......AA7nnOXAA..',
        '...........AABBBBBBBBBJCCCNA................AANCCJBBBBBBBJCCAA.........A3n3X....',
        '...........ACBBBBBBBBJCCCNA...................ACCCBBBBBBBBJCAA..........H3nsPWF.',
        '...........ABBBBBBBBBJCCCCA...................ACCCBBBBBBBBBCHAA.........HAssPXA.',
        '...........ABBBBBBBBBJCCCCA...................ANCBBBBBBBBBBCCFA...........Aw7PA.',
        '...........ABBBBBBBBCCCCCNA....................ACCCBBBBBBBBCCHA............Ai3WA',
        '..........AABBBBBBBBCCCCNAA....................ACCCBBBBBBBBCCAA.............HAAA',
        '..........AFBBBBBBBBCCCCNA.....................ACCCBBBBBBBBJCNAA.............HH.',
        '..........ACBBBBBBBBCCCCAA.....................ACCCBBBCBBBBBCCFA................',
        '..........ACBBBBBBBBCCCCAA......................ACCBBBBCBBBBCCNA................',
        '..........ABBBBBBBBBBJCCAA......................AFCCBBDBCCCBCCCA................',
        '.........AHBBBBBBBBBBBCCAA......................AACCCBJBBBJBCCCA................',
        '.........ACBBBBBBBBBBBCCA.......................AACCCCCBBBBBBCCAA...............',
        '........FACCBBBCCCNNCCCAH........................FACCCCCJBBBJCCCA...............',
        '........AHBBCNNNNCCDBCCA..........................ACCCCCNNNNCBBBCA..............',
        '........ABBBBBNNNNBBCCCA..........................ACCCCCBNBCBBBJCA..............',
        '........ABBBBBBBBBBBCCCA..........................ACCCBBBBBBBBBCCA..............',
        '.......FACCBBBBBCCNNNNNA..........................AHCNCCBBBBBCCFFA..............',
        '.......ACBBBBBBBBBBCCCCA...........................ACCCBBBBBBBBBJCA.............',
        '.......ACJJBBBBBBBBCCCNA...........................ACCBBBBBBBBBBCCA.............',
        '.......AFFAAHFNJBBBBCCCA...........................ACBBBBBBCCNCCCNA.............',
        '........AHHFHAAAAAFCCCCA...........................ACCCCNCAAAAAAAAA.............',
        '.......AAEIIIGGHFEAAAHAA...........................AANAAAAAHGGIIFA..............',
        '.......AHFEIEEIHFFAAAAA............................AAAAAAAAEIEEEGAA.............',
        '.......AEIIIEFHIFFFFFAA............................FAAFFFFEFIIIGGGAF............',
        '..FAAAAHHAHHHFIIFFFEEAA.............................AAFFFEIFFAAAAAAAA...........',
        '..AAGKKKKKKEEFFFFFFEEHA.............................AAFFFFFIHFEIGGGGIAA.........',
        '..AEIIKKEEGEEFFFFFFFEAA.............................AAFFFFFEIFEGGGGGEFAA........',
        '..AEEIEEEEEEEFFFFFFFFAA.............................AAFFFFFFEEIKKKGKGGIA........',
        '.AAEEEEEEEEFFFFFHHHHHHA.............................AAHHFFHEEEIIEEEEEEEA........',
        '.AFFHHHHHHHHHHHFEEEIIIA.............................AIIEFHHFFFEEEEEFEFFAH.......',
        'AAEGGGGGGGKIEEEEEAEIIIA.............................AIEIFEEFFHHHGHHHHGHEA.......',
        'AAIIGGGGGGGIEEEAAAAAAAH.............................AAEEAAEEEEGGGGGGGGGGA.......',
        '..AAAAAAAAAAAAAA.....................................AAAAAAEEEGGGGGGGIEEA.......',
        '..........................................................AAAAAAAAAAAAAAA.......'
    ];
    const COP_PAL = [
        0x010000, 0x1b1f30, 0x11131e, 0x1e2436, 0x131212, 0x0d0c0c, 0x1d1c1c, 0x060505,
        0x181717, 0x151825, 0x222121, 0x805330, 0xae764b, 0x0c0e15, 0x706f6f, 0x696463,
        0x9c7f3e, 0x764c2c, 0x96633b, 0xa77147, 0x272f44, 0x21283b, 0x7a7a7e, 0x9c9da0,
        0x8a8a8c, 0x634b1f, 0x957737, 0x896b32, 0xb69750, 0xc8aa62, 0xa88a46, 0xcfb269,
        0x795d27, 0xc0a157, 0x150c06, 0x6c5122, 0x5f3b20, 0x524637, 0x24180e, 0x650b13,
        0x301e12, 0x482f1b, 0x353433, 0x272625, 0x5e2328, 0x674024, 0x9e6a43, 0x8a5b38,
        0x6f4428, 0x372e22, 0xbeb9b1, 0xc48f64, 0x957859, 0xa8896c, 0x54351e, 0x6f141b,
        0x3f2714, 0x434142, 0x3e3b3a, 0x695350
    ];
    fitSprite('cop', COP_MAP, COP_PAL);

    // El periodista sin nombre en su escritorio (según el diseño del autor del juego): una silueta negra con
    // lentes, traje y corbata, las manos cruzadas sobre el escritorio, un micrófono y la bandera de Ecuador.
    // Es una escena completa (128x128 píxeles); 'reporter' es el recorte de su cabeza para los diálogos.
    const NEWSDESK = pixelGrid(128, 128, P => {
        const BG = 0x1d1917, RIM = 0x4e423b, SIL = 0x060505, DK = 0x161211;
        P.rect(0, 0, 128, 128, BG);
        for (let i = 0; i < 6; i++) { P.rect(0, i, 128, 1, DK); P.rect(i, 0, 1, 128, DK); P.rect(127 - i, 0, 1, 128, DK); }
        // Silueta: primero el borde tenue, luego el negro un píxel más adentro
        const body = (c, g) => {
            P.ellipse(68, 37, 14 + g, 14 + g, c);                                   // pelo
            [[56, 26], [62, 22], [70, 21], [78, 25], [82, 31], [54, 33]].forEach(([x, y]) => P.ellipse(x, y, 4 + g, 4 + g, c));
            P.ellipse(68, 46, 11 + g, 13 + g, c);                                   // cara
            P.rect(62 - g, 55, 12 + 2 * g, 8, c);                                   // cuello
            P.poly([[44 - g, 61 - g], [92 + g, 61 - g], [99 + g, 70], [100 + g, 88], [36 - g, 88], [37 - g, 70]], c);   // hombros y torso
        };
        body(RIM, 1); body(SIL, 0);
        // Corbata, solapas y brazos cruzados (líneas apenas visibles)
        P.line(68, 60, 68, 80, 0x1c1817); P.line(66, 62, 70, 62, 0x1c1817);
        P.line(60, 61, 66, 72, 0x1a1615); P.line(76, 61, 70, 72, 0x1a1615);
        P.line(48, 80, 66, 84, RIM); P.line(88, 80, 70, 84, RIM); P.line(62, 84, 74, 84, RIM);
        // Lentes rectangulares
        const G = 0xd8d0c8;
        [[57, 42], [70, 42]].forEach(([x, y]) => { P.rect(x, y, 9, 1, G); P.rect(x, y + 5, 9, 1, G); P.rect(x, y, 1, 6, G); P.rect(x + 8, y, 1, 6, G); });
        P.rect(66, 43, 4, 1, G); P.rect(54, 43, 3, 1, G); P.rect(79, 43, 3, 1, G);
        // Escritorio de madera con paneles
        P.rect(4, 86, 120, 3, 0x6e4e36); P.rect(4, 89, 120, 8, 0x553a26); P.rect(4, 96, 120, 1, 0x2a1a10);
        P.rect(8, 97, 112, 31, 0x3a2618);
        [[12, 101, 26, 24], [44, 101, 40, 24], [90, 101, 26, 24]].forEach(([x, y, w, h]) => {
            P.rect(x, y, w, 1, 0x2a1a10); P.rect(x, y + h - 1, w, 1, 0x2a1a10); P.rect(x, y, 1, h, 0x2a1a10); P.rect(x + w - 1, y, 1, h, 0x2a1a10);
            P.rect(x + 1, y + 1, w - 2, 1, 0x4a3220);
        });
        // Papel sobre el escritorio
        P.poly([[50, 87], [74, 87], [72, 93], [48, 93]], 0xd8c8a8);
        [88, 90].forEach(y => P.rect(53, y, 17, 1, 0x8a7a68)); P.rect(52, 92, 12, 1, 0x8a7a68);
        // Micrófono de mesa
        P.ellipse(33, 88, 6, 1.6, 0x141210); P.rect(33, 74, 1, 14, 0x141210);
        P.line(30, 75, 38, 66, 0x2e2a28, 3); P.px(39, 65, 0x3e3a38);
        P.line(33, 78, 29, 82, 0x141210); P.line(29, 82, 30, 87, 0x141210);
        // Bandera de Ecuador en su asta de bronce
        P.rect(108, 50, 1, 38, 0x8a6a3a); P.ellipse(108, 49, 1.5, 1.5, 0xb8904a); P.ellipse(108, 89, 5, 1.6, 0x8a6a3a); P.rect(106, 87, 5, 1, 0xb8904a);
        for (let t = 0; t <= 14; t++) {
            const x = 109 + t, top = Math.round(54 + t * 0.45 + Math.sin(t / 3) * 1.2);
            P.rect(x, top, 1, 9, 0xf2c81a); P.rect(x, top + 9, 1, 5, 0x1f3f9a); P.rect(x, top + 14, 1, 5, 0xc8102e);
        }
        P.ellipse(116, 64, 2.5, 3, 0x3a5a2a); P.px(116, 62, 0x6ab0d8); P.px(115, 65, 0x8a6a3a); P.px(117, 65, 0xc8a040); P.px(116, 60, 0x2a2a2a);
    });
    const drawGrid = (key, grid, x0, y0, w, h, s) => mk(key, w * s, h * s, g => {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const ch = grid.rows[y0 + y][x0 + x];
            if (ch === '.') continue;
            g.fillStyle(grid.pal[PAL_KEYS.indexOf(ch)]); g.fillRect(x * s, y * s, s, s);
        }
    });
    drawGrid('newsDesk', NEWSDESK, 0, 0, 128, 128, 2);
    drawGrid('reporter', NEWSDESK, 46, 16, 44, 50, 2);

    // Utilería de la presentación: la pila de carpetas archivadas y el sello "NO PUBLICAR"
    {
        const t = scene.textures.createCanvas('csFolders', 96, 80), c = t.getContext();
        c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(48, 74, 44, 6, 0, 0, 7); c.fill();
        for (let i = 0; i < 6; i++) {
            const y = 66 - i * 10, x = 8 + ((i * 7) % 9);
            c.fillStyle = i % 2 ? '#d8b86a' : '#c8a85a'; c.fillRect(x, y, 76, 9);
            c.strokeStyle = '#140a0c'; c.lineWidth = 1.5; c.strokeRect(x, y, 76, 9);
            c.fillStyle = '#f4f0e4'; c.fillRect(x + 4, y - 2, 30, 2);
        }
        c.save(); c.translate(52, 22); c.rotate(-0.12);
        c.strokeStyle = '#c8102e'; c.lineWidth = 2; c.strokeRect(-30, -9, 60, 18);
        c.fillStyle = '#c8102e'; c.font = 'bold 11px Impact, sans-serif'; c.textAlign = 'center'; c.fillText('NO PUBLICAR', 0, 4);
        c.restore(); t.refresh();
    }
    {
        const t = scene.textures.createCanvas('csStamp', 260, 90), c = t.getContext();
        c.translate(130, 45); c.rotate(-0.1);
        c.strokeStyle = '#c8102e'; c.lineWidth = 6; c.strokeRect(-118, -34, 236, 68);
        c.lineWidth = 2; c.strokeRect(-110, -27, 220, 54);
        c.fillStyle = '#c8102e'; c.font = 'bold 40px Impact, sans-serif'; c.textAlign = 'center'; c.fillText('NO PUBLICAR', 0, 15);
        t.refresh();
    }
    // Asesino del caso 2: Don Efraín, el hombre del río. Sprite original del autor del juego, convertido a su cuadrícula
    // de píxeles nativa (79x143) y dibujado a la misma altura que el resto de personajes (texturas de 170 px).
    const EFRAIN_MAP = [
        '............................A.AAA..A.....K.A...................................',
        '...........................AKAAAAAAA....AKAAA..................................',
        '..........................APHGdHHHHPAAAAPGHHGA.................................',
        '..........................AKGTHGTTHHPPGHGPHHHTA................................',
        '..........................AKGTGOdTHHPPPHHGHHHTA................................',
        '.........................AA.GTHdddHHHHHHHHHHHTA................................',
        '.........................AGGGTHdddHHHHHHHHHHHTAA...............................',
        '.........................AGGTTHdddHHHHHHHHHHHHHA...............................',
        '.........................AGHTTGdddHHHHHHHHHHHHHA...............................',
        '........................AAGHHHGvddHHHHHHHHHHHHTA...............................',
        '........................AGGMcMMMMMMMMMMMMMMMMMHHA..............................',
        '........................AccMcMGGGGGMMGMGPPGGMMccA..............................',
        '...................AAAAAAPPPOOGGGGGGGGGGGGGGGGGGAAAAAAA........................',
        '.................AAKPPPPGOGGGGGGGGGGGGGGGGGGGGGHGOOGHHHAA......................',
        '................AKPPGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOGGPA.....................',
        '................AGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOGA.....................',
        '...............AKMGGOPPPAAKMMPPPGGGGGGGGGGGPPPPPPPPPPGAAA......................',
        '................cAAAAAKAYYmMPKGGPPPPPPPPPPPOGGGOKAAAAA.........................',
        '......................AAOOhQlhPYOYYHTTTdTOGO..OOQKcc...........................',
        '......................AAOOQQQYoEYYYA.Omvd.....EESAB............................',
        '.....................AhQ.P3QQdFAnooonHlllFonnooYcmA............................',
        '....................AGGT3TQQQlMKKKKcAP1NNKKMKKKA13A............................',
        '...................AKQvHhQQQQl3pqrsAh34NNTUxqrKm13A............................',
        '...................AK3ThT3QQQNhqrrKKQ44mlUqqrrKxuQA............................',
        '....................AAmv1QQ3NNNQ33QlNN4vQU13l33xxK.............................',
        '.....................AGddQQQlNN4NNNNNN4mvUZNN44uxA.............................',
        '......................AhTQ33NNNNNNNNNN1mmUUUUUUuxA.............................',
        '......................cAmQQQ344NNNN4NlmhhUUUUUUxxA.............................',
        '........................KQQ33QNNZZNZeonGKeUUUUUxK..............................',
        '.........................A3QQQNZEynnneeeeezno0U1A..............................',
        '.........................AQQQQ4NnenWne0nenneoDUAK..............................',
        '..........................Kv333044NAAc33K01UUUK................................',
        '...........................KK33l4N4v3NZ44A04UK.................................',
        '..........................AKKAAQZNW44ZQ111Z0AAA................................',
        '......................AAAKAAAKA3Q11444h3Z4Z4AAA................................',
        '..................AAAAKcMFFLDM7AAAQ4N00Z1.KADLMAAAAAAAA........................',
        '................AAKOFFFOMDLLWIfhmhKKKAKKAAWLLLMWLLLLWLLAA......................',
        '...............AFFFDDFIDIPWLWDRMZZ3hTHffWWLLLFcIFFFIDDDLWA.....................',
        '...............AFFFDFFDDIcLWWWPMNZ1hHHRfWWLLLIMFFFFFIDDWWA.....................',
        '..............AFFFDFFDDIIPFWLWFRvmZdM7WWLLWLIMDDDDDDDFDDWyA....................',
        '..............AFFIFFDDIIDDPLLLFVMllRV7OWLLDOcDDDDDDDDDFDLWA....................',
        '..............AFFLFFDDDDDDF.LLP77fGV7HLWWFFPDDDDDDDDDDIDDDLA...................',
        '..............AFFDFIIIDLDIIPWLPRXRfV7WLLWIcMDDDDDDDDDDIDDDLA...................',
        '.............KAFFDFDIDDWDDDMFLOXVfXVOIWLLMDDDDDDDDDDDDDODDWA...................',
        '.............AFFDFODDDLWDDDDcLOXVfXTILWW.IDDDDDDDDDDDDDFDDWA...................',
        '.............AFFLFMODDWWDDDDOFFVRf7TLLWFODDDDDDDDDDDDDDDFDWcc..................',
        '.............AFFDIAODDWWDDDDDPFVRR7fLWLMFDDDDDDDDDDDDDDDFDWLA..................',
        '.............AFLFFAcDDWWDDDDDMFVM7XRDLLMDDDDDDDDDDDDDDDDFDDWA..................',
        '.............AFLFFADDDLWDDDDDcI7RXXRLFMDDDDDDDDDDIDDDDDDDFDWA..................',
        '............AOFLFFA.IDLDDDDDDMRRRRffGPRDDDDDDDDDDOODDDDDDFDLLA.................',
        '............AFFLIFAIDDWDDDDDDMRRfRRVVfRDDDDDDDDDDOKDDDDDDDFLWK.................',
        '............AFFWIOAIDLLDDDDDPfVRVVRXV77DDDDDDDDDDOKDDDDDDDFLLA.................',
        '............KFFLIOA.DDDDDDDDDfXfXVRXV7RDDDDDDDDDDOAOFDDDDDFDLWA................',
        '...........AAFLIIOA.IWWDDDDDffVRXXRXXMfDDDDDDDDDDOAOIDDDDDDIDWA................',
        '..........AAAFLIIOA.DWLIDDDDDRXRXVRRXVfDDDDDDDDDDOKFFDDDDDDFDWK................',
        '..........KAFFLIIOA.DWDIIDDDIfRRRfRRRffDDDDDDDDDDOOAKFDDDDDFDLI................',
        '..........KKFFIIOOA.IWIIDDDDM7RXXXfXXVfDDDDDDDDDDFFKAODDDDDFFDLA...............',
        '..........AAFFDIOFA.IWDDDDDDP7fXXVRXVffDDDDDDDDDDOOOPFFDDDDDIDWA...............',
        '..........AAFFLIOOK.IWDDIDDDM7fXXXRXV7fDDDDDDDDDDOFFAAODDDDDIDWK...............',
        '.........AKPFFLIOOADDWDDIIDDM7RXXXRXV7IDDDDDDDDDDFFFAAODDDDDFDWLA..............',
        '.........AAFFLIIOAFIDWIIIDDFMRRRRfffRffDDDDDDDDDDFFOAKFDDDDDIFDWAA.............',
        '.........AAFFLIFOAIIIWHHDDDFVVf7VRVX7fIDDDDDDDDDDFFFAAPDDDDDDIDLAA.............',
        '.........AKFIDIOFAIIILH7DDDFfVfXXRXXVffDDDDDDDDDDFFFAAMIDDDDDDDWKA.............',
        '........AccFLIIOFAIIDWDDIIIGfVfXVRXXVffDDDDDDDDDDFFFAAAODDDDDDFDWW.............',
        '........AFFFDIIFKIFDWDDIIIDRfVRXVRXX7RfD7DDDDDDDDDFFAKAFFDDDDDFDLWA............',
        '........AOFFLIIFAOIIWIIIIIIRfVRVfRRRR7PD7TDDDDDDDDFFA.AFFDDDDDFDLAA............',
        '........AIFDLIIOAFIIWIIIIIIffRRfRRRRfPDDD7DDDDDDDDFFA.AFFDDDDDFDLAA............',
        '........AOIIIIIOAFILWIIIIII77XRVXRXVfDDDDDDDDDDDDDFFFAAOIDDDDDIFWWAK...........',
        '.......AFFLDIIFFAFIDDIIIIIP77RfVXRRRfGDDDDDDDDDDDDFFFAAOFFDDDIDFDLWA...........',
        '.......AIFFDIIOFAOILLIIIIDP777fVXRRRfGDDDDDDDDDDDDFFFAAOFFDDDDDFDDWA...........',
        '.......AFFLIIIOFKcDIIIIIIDMVVXRXVfXVfGDDDDDDDDDDDDFFFKKAFFDDDDDFDDIA...........',
        '......cAFLIIIIOOFFAKPIIIIIPfRKAKAAKRfPDDDDDDDDDDDFOKA..AOFDDDDDDFDWA...........',
        '......AOFLIIIIOOOFAKPDIDFIMRRAAAAAARfPDDFDDDDIIDDOAAA..AMFDDDDDDFDWKA..........',
        '......AFFLIIIOOOOOAAMMMcMMMMPKgggggAMMMMMMMMMMcMMMMAA..AMFFDDDDDFFDWA..........',
        '......AFIFIIIOOOOOAKMMMMPMPMAKgJgJJAMPMMMMMPMMMMMMPAA..AOFFDDDDDFFDDA..........',
        '......APMMMPDOOOOAAKKAAAAAAAAKAAKAAKAAAAAAAAAAAAAAAA....AFFDDDDDIIPMA..........',
        '......KMcMKPDOOOOAAKccAAAcAAcAAKAAABAAcAAAAAcAAAAAcAA...A.ODDIDDDDMKA..........',
        '.......AAKKAcMPOOAAKEEbbEEEEESEYEEYEEEEEEEEEEEEEEEESA...AFOPPPPPMMAAAA.........',
        '......Kl113AAAKAK.AKECCCCCCCCCCYCCSCCCCCCCCCCCCCEEEEA....AAAKKAAKKQAccA........',
        '....AAmZZZZ1lQAA.ASCCCCCCCCCCCCYCCSCCCCCCCCCCCCCCEEEA.....A1lhQU4NZlKKA........',
        '....KAvZ1ZZZA3KA.KYECCCCCCCCCCCYCCSCCCCCCCCCCCCCCEEEA.....KQhhQ4NNNlAAA........',
        '....KKN1h1lKAAAA.AbCCCCCCCCCCCCYCCSCCCCCCCCCCCCCCEEEEA....AlQNNNNNNNAA.........',
        '....AA1mAZmAmdhKKKCCCCCCCCCCCCCYCCSCCCCCCCCCCCCCCCEEEA...AhQNNNNNNNN4NA........',
        '.....A1AK4NAMlTKAKCCCCCCCCCCCCEYSSSEbCCCCCCCCCCCCCEEEA...Ah1NNNNNNNNNAA........',
        '.....KZAAUZTMlGAAcCCCCCCCCCCCCEYEESSbCCCCCCCCCCCCCEEEA...AmZNN4NNNN4NNA........',
        '.....cKlKKAmK3K.AbCCCCCCCCCCCCEEBBYSEECCCCCCCCCCCCEEEKK..AhZ13KKP1NNHd.........',
        '.......KhZlGAK..AbCCCCCCCCCCCCEEEAKAEEECCCCCCCCCCCEEEEA...KZHKFFPKllKA.........',
        '.......vAAAA....KCCCCCCCCCCCEEEESA..AKEbCCCCCCCCCCCEEEA...KKKOGFAK.............',
        '.......3AAA....AACCCCCCCCCCCEEEESAA.AKEECCCCCCCCCCCEEEA...AKAAFFAA.K...........',
        '.......KK3A....AbCCCCCCCCCCCEEEbAK..AcBECCCCCCCCCCCEEEA....AAAKAbaajK..........',
        '.......TKK.....AECCCCCCCCCCEEEEcAA...AAEbCCCCCCCCCCEEEEAA....AJaaaJiAA.........',
        '.......TA.....KAbCCCCCCCCCCEEEEA.....AAbECCCCCCCCCCCbEEA.....AaaaaJJggA........',
        '......AQAK....KAbCCCCCCCCCCEEEEA.....AAEECCCCCCCCCCCEEEAA....KaaaaJJjsK........',
        '......vK......AbCCCCCCCCCCEEEEYA......AAECCCCCCCCCCCEEEAA....AaaaJJJjgA........',
        '......AG......AbCCCCCCCCCCEEEEA........A.ECCCCCCCCCCEEEEKA...AbJJJJJjsK........',
        '......AT......AECCCCCCCCCCEEESA........A.ECCCCCCCCCCbSEEAA...KAJJJJJjsAA.......',
        '.....KpK......KCCCCCCCCCCCSESSA.........AEbCCCCCCCCCCSEEKA....AaJJJJggjA.......',
        '...A6twO.A...ACCCCCCCCCCCEEEKA..........AbEbCCCCCCCCCEEEAA....AJJJJJJgjK.......',
        '....6wwAtA...AbFCCCCCCCCCEEEKA..........KAbCCCCCCCCCCbEEAA....AJJJJJJJyA.......',
        '....AKtKA...KKbFGGGGGCCCCEEEAA..........cAEECCCFGGGFFCEEbA....AJJJJJJJjA.......',
        '....AAtK....AAbGGGGGFCCCCEESAA...........AbECCCGGGGGGCEEEAA...AAJJJJJJijA......',
        '.....KtK....AACGGGGGGCCCEEEKA............AESECCGGGGGGGCEEEA....KgJaJJJJjA......',
        '......A.....AcbGGGGGGCCCEEEKA............AASECCGGGGGGGCEEEA....AJJaJJJJiA......',
        '............KAbGGGGGGCCCEEEAA............cA.ECCGGGGGGGCEEEA....AaJaaaJJjA......',
        '...........AAEGGGGGGGCCEEEBKA.............AAEbCGGGGGGGHbEEA....AKJaaJJJjA......',
        '...........AAEGGGGGGGCCEEEAA..............AKEECoGGGGGGGCEEEA...AAJaJJJJJjK.....',
        '...........AAEGGGGGGGCCEEEAA..............AAEECCGGGGGGGCEESA....KJaJJJJJjK.....',
        '...........AAECGGGGGCCCEEEAA...............AAECCGGGGGGCCEEEA...KnaJJJJJJjK.....',
        '...........AAECCCCCCCCEEEEAA................KEECCCCCCCCCEEEA...AAKJJJJJJjK.....',
        '..........AAEECCCCCCCCbEEEAA................ASECCCCCCCCCEEEA.....KJJ25JJiK.....',
        '..........AAEECCCCCCCCCEEEA.................ASECCCCCCCCCEEEA.....AJJkaJJiKB....',
        '..........AAECCCCCCCCbEEEKK..................AECCCCCCCCCCEEEA....AJJ5kJJJiA....',
        '..........AYECCCCCCCCEEEEA...................AEECCCCCCCCCEbEK....AJJJJJJJjK....',
        '..........AAECCCCCCCCCEEEA...................AEECCCCCCCCCEEbA....AaJaaJJJjeA...',
        '..........KEbCCCCCCCCbEEEA...................AEEbCCCCCCCCEEEA....AaJ2kJJJiAA...',
        '.........AKEECCCCCCCCEEEEA...................AEEECCCCCCCCCEEEA...A6JaJkJJaAK...',
        '.........AcSBBYYcbCCCEEEYA....................AEECCCCCCCCCEEEA.....gJJkkJJjAA..',
        '.........AKSBBBBBSSCCEEEBA....................AEECCCCCCCECbbbA....AgJJkkJgiAA..',
        '........AcBBBBBBBccBSEEEK.....................AEECbcccccccccbA....AgJJkkXgiAA..',
        '........ABBBBBBBBBcYBcccA.....................AEEYcBBBBBBBBBcKA...AJJJakkJgAA..',
        '........AcBBBBBBBBBSBcBBA......................AYBBBBBBBBBBBBBAK..AaJg5kkX2iAA.',
        '........ABBBBBBBBBBBBBBBA......................AccBBBBBBBBBBSYAK..A6agkkkX2iAA.',
        '........ABBBBBBBBBSBBBBA.......................AccBBBBBBBBBBBSAA...ASJ6kkk6jKA.',
        '.......AKBBBBBBBBBEBBBBA.......................AcBBBBBBBBBBBBSAA...KEJakkkgJAA.',
        '.......ABBBBBBBBBSSBBBKA.......................AABBBBBBBBBBBBSAA....AAakkkJJJjA',
        '.......ABBBBBBBBBEBBBBcA.......................cAcBBBBBBBBBBBYAA....KAa6kkkJajK',
        '.......ABBBBBBBBBEBBBBKA.......................KAccBBBBBBBBBBBcAA....AAJ2kk26jA',
        '.......ABBBBBBBBBEBBBBBA........................BccBBBBBBBBBBBYAA....AAg5kk66EA',
        '.......ABBBBBBBBBEBBBKA..........................AcBBBBBBBBBBBSAA.......a25aggA',
        '.......ABBBBBBBBBEBBBAA..........................AcBBBBBBBBBBBSAc......ADJa5kaA',
        '.......ABBBBBBBBBEBBBKA..........................AccBBBBBGGBBBBAA.......AWJ6ykA',
        '......KABcBBBBBBBEBBBBA...........................AcBBBBGGGGPBBBA.......AAA26kA',
        '......ABBOGGGGBBBEBBBAA...........................AccBBBGGGGOBBBAA.......AA2kkA',
        '......ABPGGGGGBBSBBBBAA...........................ABcBBBGGGGBBBBAcB........AAAA',
        '...cAKBBGGGGGBBBBBBBBBBA..........................ABBcBBYGGGGBBBBAA............',
        '..AABBBBBBBOOBBBBBBBBBBA..........................ABccBYBBBBBBBBBBAA...........',
        '..AABBBBBBBBBYBBBBBBBBBA..........................AcccBBBBBBBBBBBBBA...........',
        '.ABBBBBBBBBBBBBBBBBBBBBA..........................AccBBBBBBBBBBBBBBBA..........',
        '.ABBBBBBBBBBBBBBBYHHHHMA..........................AcBBBBBBBBBBBBBBBBAA.........',
        '.ABBYHBGHYYYHYBBYGHHHTcA..........................AOYOBGYYYHHBHYGYYBAA.........',
        'KAGGHHHHHHHHHHGHGAAAAAAA..........................AGOOHHHHHHHHHHHHHOA..........',
        '.AAAAAAAAAAAAAAAAA................................AAAAAAAAAAAAAAAAAAAA.........',
        '..KKAK.KKKAKK..AK..................................KAA.K.KKKAKAAAKK.K..........'
    ];
    const EFRAIN_PAL = [
        0x010000, 0x0f0f10, 0x2c333b, 0x3b3524, 0x1f2327, 0x2b271a, 0x302013, 0x3a2718,
        0x353020, 0x777b80, 0x050403, 0x443e2b, 0x190f09, 0x90613d, 0x262015, 0x20160d,
        0x70492b, 0x310b07, 0x1a1c1f, 0x432c1b, 0x9b6c47, 0x581810, 0x4a432f, 0x641b13,
        0x151515, 0x885b38, 0x707174, 0x24282e, 0x0d0b0a, 0x4b3321, 0x3d3a38, 0x260a06,
        0x858888, 0x654126, 0xa9acaf, 0xb4b6b8, 0x660d16, 0x7b502f, 0x5e3c22, 0x363432,
        0x2e2c2b, 0xbfac84, 0xc2b69f, 0xc5bca7, 0xcfcdc8, 0xa49168, 0xa37450, 0x54361f,
        0x8a7b57, 0xad7c57, 0x544c46, 0x424141, 0x70523a, 0x815736, 0x6b3c41, 0x6a462a,
        0x946540, 0x6a2930, 0x685957, 0x43120c
    ];
    {
        const s = 166 / EFRAIN_MAP.length, w = Math.ceil(EFRAIN_MAP[0].length * s), top = 166 - EFRAIN_MAP.length * s;
        mk('efrain', w, 170, g => {
            g.fillStyle(0x000000, 0.35); g.fillEllipse(w / 2 + 1, 166, 80, 10);
            EFRAIN_MAP.forEach((row, y) => [...row].forEach((ch, x) => {
                if (ch === '.') return;
                const x0 = Math.round(x * s), y0 = Math.round(top + y * s);
                g.fillStyle(EFRAIN_PAL[PAL_KEYS.indexOf(ch)]);
                g.fillRect(x0, y0, Math.round((x + 1) * s) - x0, Math.round(top + (y + 1) * s) - y0);
            }));
        });
    }

    // Cabeza de Aurelio, el hermano de Don Efraín: un ojo cosido, el otro lechoso, la misma cara y el mismo bigote.
    // Aparece en el altar y cuando Don Efraín le pide consejo (habilidad del caso 2).
    const AURELIO = pixelGrid(40, 40, P => {
        const SK = 0x8a8f6a, SKd = 0x5e6248, SKl = 0xa3a882, HAIR = 0x2a2620;
        P.ellipse(7, 20, 2, 3, SKd); P.ellipse(33, 20, 2, 3, SKd);
        for (let x = 13; x < 28; x++) P.rect(x, 34, 1, 2 + (x * 7) % 3, x % 3 ? 0x6a0f14 : 0x8f0a1e);
        P.rect(19, 34, 3, 2, 0xd8d0b8);
        P.ellipse(20, 19, 13, 15, SK); P.ellipse(25, 23, 6, 7, SKl);
        P.ellipse(20, 7, 13, 5, HAIR); P.rect(7, 7, 3, 10, HAIR); P.rect(30, 7, 3, 9, HAIR);
        P.px(12, 12, HAIR); P.px(27, 11, HAIR); P.rect(18, 11, 2, 3, HAIR);
        P.line(11, 14, 25, 11, 0x3a2a24); [13, 17, 21].forEach(x => P.rect(x, Math.round(14 - (x - 11) * 3 / 14) - 1, 1, 3, 0x3a2a24));
        P.rect(11, 18, 7, 1, 0x2a1a14); [12, 14, 16].forEach(x => P.rect(x, 17, 1, 3, 0x2a1a14));
        P.ellipse(26, 18, 4, 3, SKd); P.ellipse(26, 18, 3, 2, 0xd8d8c0); P.px(27, 18, 0x6a6a5a);
        P.rect(19, 20, 3, 5, SKd);
        P.rect(14, 26, 13, 2, 0x3a3632); P.px(15, 26, 0x6a6460); P.px(24, 26, 0x6a6460);
        P.ellipse(20, 30, 3, 1.6, 0x140808); P.px(19, 29, 0xd8d0a0); P.px(21, 29, 0xd8d0a0);
        [[10, 26], [29, 25], [13, 30], [27, 31]].forEach(([x, y]) => P.px(x, y, 0x4a4e38));
    });
    mk('brotherHead', 80, 80, g => AURELIO.rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch === '.') return;
        g.fillStyle(AURELIO.pal[PAL_KEYS.indexOf(ch)]); g.fillRect(x * 2, y * 2, 2, 2);
    })));

    // Víctimas en pixel art, convertidas de la imagen de referencia
    // Chica gótica
    pixelMap('victimA', [
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '.................AAAA......................................',
        '................AAAHAH...............A..AA.................',
        '...............AAEEHAAAAA..AAAAAA..AAAAAEGA................',
        '..............AAAABAAAALAAAAAAAAGAAAFAAABEGA...............',
        '..............AAAAAAAALLLAAAAAAAAAAABLAAAAHA...............',
        '...............AAAAAALLLAAAAAAAAAAAAABLAAAAA...............',
        '...............AAAAAHFLAAAAACAAAAAAAADAFAAAAA..............',
        '................AAAAFFAAAAAHCBHAEAGABDHBAAA................',
        '................A..AFAGABIHHHAHHGABIIHHGA.A................',
        '...................AACHIDHIDAAABAJADAAIIA..A...............',
        '....................AHHIGHHABBAABKAAAABEH..................',
        '....................ACGAIAAAAMCCCQIABBAACA.................',
        '....................AABAGAACOOPQQQQQQQAAAA.................',
        '....................AAAAAAABMNBBOQQOABBAAA.................',
        '....................AAAAAAADBCIOQQQCPMIAA..................',
        '....................AAOOAAABAAACQQQBBBAAA..................',
        '.....................AQGAAADRIFRQQQBEQAAA..................',
        '.....................AQOBAANJFEPQQQCDJAAA..................',
        '......................AQHBBPPPQQQQQQQPAA...................',
        '.......................DCAAQQQQQQQPPQQAA...................',
        '........................BABPQQQQQQQQQDA....................',
        '.......................ARA.BQQQQKDGQNAA....................',
        '........................K..JKFQQQPQCA......................',
        '...........................COKAABAB........................',
        '.........................AKHCKNABAA........................',
        '.......................AAQQNKEJKKBPA.......................',
        '......................AGGCPQQPDDPPCHG......................',
        '.....................AGGGGECDPPPPBGGGC.....................',
        '.....................DGGGGGGGGBBBGGGBHA....................',
        '....................ACGGGGGGGGGGIGGGGDA....................',
        '....................ACGGGECGGGGGLLHGGAGA...................',
        '....................CGGGGADGGGILHHLFGADA...................',
        '...................AABEGGADGGGGGFFFGEAPA...................',
        '....................APOGCADGGGGGLHLECAPA...................',
        '....................HQQOGBDDGGGLHGGGGCQA...................',
        '...................AOQQQAADDGGGGGGGGHAQG...................',
        '...................AOQQQACBDGGGGEEGGGEOI...................',
        '...................AQQQQBBDDCCEMOQQPMABQB..................',
        '...................AQQQPCDAPOQQQQQQQQPNQB..................',
        '...................AQQQMDCOPQQQQQQPQQQAQPA.................',
        '...................AQQQAEBABKQQQQQQQQBBGQA.................',
        '...................AQQQACDEHHCBCCCDCEHHAQB.................',
        '..................AOQQPAADEDEEHHHHHHEEHCPH.................',
        '..................AQQQPBCDHHHEHHHHHHHHHHAMA................',
        '..................BQQQOAEEHHHEHHHHHHHGHHAK.................',
        '..................AQQQOAEHHHHHHHHHHHHEHHCA.................',
        '..................BQQQOCEHHHGHHHHHHHHEHHHA.................',
        '.................AQQQQODEHHHEHHHHHHHHHHHHA.................',
        '.................AQQQQMDGHHHGHHHHHHHHHHHHA.................',
        '.................AOOOQBEEHHHHHHHHHHHHHGHH..................',
        '..................ANHHAAHGEADHHGGGGHEAHIB..................',
        '...................A..AMJIKJKJJ..JJIJJNJA..................',
        '......................AJMJKMJKB..JJJMNKMA..................',
        '......................BKMMKKMJ...IKMNJNE...................',
        '......................ANJNNKKA...JJNKKMB...................',
        '......................IKNJMMK...ANMJNNJA...................',
        '.....................AMNKNKMB....JJNKKNA...................',
        '.....................AMJNKNJA....JNNJMMA...................',
        '.....................AJJNNJK.....KJKNMK....................',
        '.....................EJKMJJB.....KNKKKB....................',
        '....................AMKJJKMA....ANNJKNA....................',
        '....................AKKMJKH.....AMJNKKA....................',
        '....................IJMJMMA.....IJNKKMA....................',
        '...................AKNKNNIA.....GMKNKMA....................',
        '...................AMIMKKD......IJNJMJ.....................',
        '...................AJNMJMA......HKIMJK.....................',
        '...................EKMKMJA......BIMIMI.....................',
        '..................AHJIKKC.......AIJKHHA....................',
        '..................AAGEDBA.......ABCBEEA....................',
        '.................AAEGGGBA......AAAAEGGGA...................',
        '.................AAEDDEGAA.....AEEAEEHCA...................',
        '.................ADHHHHGD......AEEGFKRRH...................',
        '.................AEQLNPGA......AEFEGHLRRD..................',
        '................AEHHGHHEC......AELFGGGIEGCA................',
        '................AGGEEEEGEA.....AEGGEGHHGPQQA...............',
        '................BHQRRRRRHAAAAAAAOGECEEEOQQPH...............',
        '...............ANNNNMNNNNA.....AOOOOPRRRRRRQA..............',
        '................KOPRRRRQOA......AAAAAAAAAAAA...............'
    ], [
        0x000000, 0x060302, 0x080707, 0x0c0a0a, 0x100f0f, 0x53241d, 0x151414, 0x191919,
        0x2d2722, 0x3b352f, 0x4a4139, 0x813629, 0x605246, 0x726357, 0x8f7d6d, 0xae947c,
        0xccb9a4, 0xcfcdcd
    ]);

    // Chico con gorro
    pixelMap('victimB', [
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '.....................AAAAAA................................',
        '...................AKKKKKKKKKEA............................',
        '..................AJKIKKKKKKKKKBA..........................',
        '.................AJIKKKKKKKKKKKKKD.........................',
        '.................AGIKKKKKKKKKKKKKKA........................',
        '.................DGKKIKKKKKGAABBAAAA.......................',
        '................AGIKKIKKKBCIJJIIGGGKGA.....................',
        '................AGIKKGIDIKDACCFFHFDABIE....................',
        '................AGIKKDJKAAFFLQPFPQQLAABE...................',
        '................DGGJEJGBHQPBFQQQDPQQLBBA...................',
        '................GGGGKAFPLQDVTCQQFFFQPQA....................',
        '...............AGGGJCHQPHFQWWVHPAABHPAP....................',
        '...............AGDGCFQQHCBBBPWCHHVTCLBF....................',
        '...............ACGDELQHCDPVVVWDDBBADFP.....................',
        '................EEBFFPHCPAABQWWBAVDAFD.....................',
        '................EAFCDFLAABVVCWWTCWCAD......................',
        '................AECWTEFACCEWVWWWTVVBB......................',
        '...............ADFHBABFBVCAVWWWWVWWA.......................',
        '................DFLVCTABWWWWWWVVVWWA.......................',
        '................DDDVVWWWWWWWWWWWWWP........................',
        '................ADEBPTBWWWWWWWDCEWA........................',
        '..................AEBEBBVWWWHHWVWC.........................',
        '..................AMBAAEAHVWWWWWE..........................',
        '................AMOSSJCAFVEABAAAB..........................',
        '................JMMOSSUSDCVVVBBMSB.........................',
        '...............AJMSMKOSUUUJVVAJJURA........................',
        '...............AMOMAABAMRSUSLVJUMA.........................',
        '...............AMCMRUSSOGAGOSCOGORA........................',
        '...............ADMOURSUUSROORURMSSRA.......................',
        '................AMSSSRUSSUURSSSUSUOC.......................',
        '................BOSSSSRSSSSRSSUURSDJ.......................',
        '................JMSSSSSRSSSSSUUSMUGMA......................',
        '...............AMSSSSSRISSSSUUSSSSSJA......................',
        '...............AMSSSSSOGSSSSUSSSSSUIJ......................',
        '...............GOSSSSUBMUSSSSSSSSUUCRB.....................',
        '...............MSSSSSUBOUUSSSSSSSSSIRO.....................',
        '...............OSSSSSSBMSSUUSSSSUSOMIRA....................',
        '..............AMSSSMMCAMMUSSSSSSOOUSAOJ....................',
        '..............AMUUOMSRAOMOURMSUUSUUOISUA...................',
        '..............AMSSSSUOBBMMGURSSUSSSSOEMI...................',
        '..............AMSSSSMDRMAMSUUUSSSSSSUCSSA..................',
        '..............AOOSSUISSSOAMJRUUSSSSSUMOSA..................',
        '...............MOUSMSUURMMGMMMRSSUUSMJAOSA.................',
        '...............BOMSSSSSMSSBSRRMMMMMMMSAURA.................',
        '................JMOMSOJRURAAOSUUUSSUSCBOSA.................',
        '................AOMOJISSUDNHHBBDDCCBBHFFG..................',
        '.................AAIMMOSOLNLNNHFEFFHNNNHA..................',
        '..................IOMMMBBNHNNNNNFNNHNNNLA..................',
        '...................AABAFPHNNNNNNFNNHNNNL...................',
        '....................EFFLLNNNNNNNHNNHNNNN...................',
        '....................DFFFNNNNNNHHFNNFHNNN...................',
        '....................DFHNNNNNNNNFFFAENNNN...................',
        '....................FFHNNNNNNNLFBAHNNNNNA..................',
        '....................FFNNNNNNNNNNBFHNNNNNA..................',
        '....................HFLNNNNNNNNNBHNNNNNNA..................',
        '...................AHFFNNNNNNNNNAFNNNNNNNNA................',
        '..................AAABBBBNNNNNNNAFNNNNNNFNA................',
        '.................AHNNNNNNDNNNNNNAFNNNNNNENA................',
        '.................AFNNNNNNCNNNNNNAFNNNNNNEA.................',
        '.................AHFHHNNPCNNNNNHDFNNNNNNNA.................',
        '..................BBCCEEAHNNNNNEFFNNNNNNNH.................',
        '..................DEFFEHNHNNNNNBFFNNNNNNNNA................',
        '.................AFFHHNNNFNNNNNAFFNNNNNNNNA................',
        '.................AFFNHNNNFNNNNNAFFNNNNNNNNA................',
        '.................AFFHFNNNFNNNNNAFFNNNNNFEA.................',
        '.................AAAFFFFFFNNNNLAFFNNNLBFA..................',
        '..................ADDCDDDNNNNNEEEHNNNFFHA..................',
        '..................AFFFFFHNNNNNAFEHNNFFHHA..................',
        '..................AFFFFHNNNNNNAFEFNNNLFDA..................',
        '.................AFFFLNNNNNNFLCEEFHLNPPNNA.................',
        '.................EFFNLFFEFFFFFHAFFFFFFFEFA.................',
        '................AFFFEEFLLNEEFFFAFFDBHLLHCA.................',
        '.................EEFENNNNNNLBEBCFBFNNNNNNA.................',
        '.................ABHNNNLLNNNNDBCCELHCBCFNA.................',
        '.................AEFFFABCBBFHNECEFFARVVCEA.................',
        '................AEEFACVWWWCADHHAFAAEGVTWOA.................',
        '................ADFACEECCCAGBDDBATKIGEWGEEB................',
        '.................ACDGGWWWWWGEAAABBVEGEGGWWWB...............',
        '.................AAEEWWWWWWWEBAVVVVECDETVVVO...............',
        '..................AVCTTTTTTTTA.AAVVVVWWWWWWWA..............',
        '...................OVWWWWWWWTA...AAAAAAAAAAA...............'
    ], [
        0x000000, 0x060504, 0x0b0908, 0x120e0c, 0x181511, 0x221c15, 0x1b1b1c, 0x2b231b,
        0x212225, 0x262a30, 0x323131, 0x3b3026, 0x303643, 0x42382d, 0x383f4d, 0x4f3d2c,
        0x5f452f, 0x454e60, 0x4d576d, 0x6a6159, 0x515b71, 0xa29181, 0xd5c9bc
    ]);

    // Chico de la calavera
    pixelMap('victimC', [
        '...........................................................',
        '...........................................................',
        '............................A....AAA.......................',
        '.......................AA..AA.A.AEEAA......................',
        '........................AAAAAAAAAAAA.AAA...................',
        '.....................AAAAAAAAAAAAAAAAA.....................',
        '......................AAAAAAAAAAAAAAAAAAA..................',
        '...................AAAACHAAAHACADAAAAAAAAA.................',
        '...................AAACFAJAJHHJJFHACAAAA...................',
        '....................AABBIAHIBBFAHIHDHHEAA..................',
        '..................AAAACJBBIAABAAAHHJHJIJA..................',
        '..................AAAAAAAFCBCQAOACBIAAIFJA.................',
        '...................AAAAAAHADQQOAOBBHBABDADA................',
        '...................AAAAAAJBPECABQBAHCOAFAAA................',
        '.................AAAAERBACNPQQRPALAFQQBFB..................',
        '.................AAAARBDADAAAAAPQQAAAAACB..................',
        '...................ABROAAAACBQOBRLAAPQBAAA.................',
        '...................AAROPBAPCEISORPBADBAA.A.................',
        '...................AAARQQBQRNPRRRRAERFAA...................',
        '..................A.AABBRRRRRRRRRRMCPAA.A..................',
        '....................AAAAPRRRRRRRRRRQPAA....................',
        '.....................AAAARRRNRRRQPPRRA.....................',
        '....................A.AAAKRRRKRRRRRRC......................',
        '......................AAAPNRRRRDCHRQA......................',
        '........................APPMRRRPQRMA.......................',
        '......................AADQPPACRRPA.........................',
        '...................AABDDBPRQPMAAA..........................',
        '.................AAEFFFDFKCQPPBLAA.........................',
        '................ACGFEFFFECSDDBCOEFA........................',
        '................CFFFFFFFFECDCFCEFFFC.......................',
        '...............ACGFFFFFFFFFDEDCFFFFFA......................',
        '...............ACEFFFFFFFFFFFFFFFFFFD......................',
        '..............AAACCFFEDFFFGFFFGGFFFBFA.....................',
        '..............AFFFABGCBFFFFHSSSSHFGBGA.....................',
        '.............AEFFFGEBBAFFFFSSSSSSHGECEA....................',
        '.............AAABFGFFACFFFKSSSSSSSFFCFE....................',
        '..............APPMGAFECFFFLSEGSSFQIGAAA....................',
        '..............BPQPPPBACFFFJSFFSSFQIFAM.....................',
        '..............ASSSQPBACFFFFSSSRSSSFFBPB....................',
        '..............ASSSSRBDCFFFFGSSSSSFFFCSB....................',
        '..............BSSSSSCCCFFFFFESPGQGFFASD....................',
        '..............GSSSSPBCCDFFFFFSOFRFFFCPPA...................',
        '.............ASSSPOEBDCCFFFFFFFGFFFFAPSC...................',
        '.............ASSQRSSPACDDDFFFFFFFFFCBSSOA..................',
        '.............BSSSSSSPADFECCFFFFFFFEFHCRPA..................',
        '.............ASSSSSSSRBCCFGHCDFFFFFFFBSSB..................',
        '.............AOSSSSSSSCABBCCFFFFFFFECANSJ..................',
        '..............BSSSSSSSSHEFFECBDDFFFCDGCSSB.................',
        '..............APSSSSSSSQBAEFGGGFFFFFFFDOPA.................',
        '...............DSSSSSSSSAJFCCGFFFFFGEACHPB.................',
        '...............BPSSSSSSQBKPJOAAABAAADJHDOB.................',
        '...............APQSSSSKAMJMMPKLLILHHLLLKA..................',
        '................APSSSOPLKMLPKLLLHLLHLLLKA..................',
        '................BPPPIOILKLSNLLLLJMLHLLLLA..................',
        '.................APBBKLILKONLLLLJLLILLLLA..................',
        '..................AGLKJLLLOOKLLLJLLGKLLLA..................',
        '..................BHIJLLLSMLLLLHHIBILLLLA..................',
        '..................AHLLLLLMQKLLJKGCGHLLLLA..................',
        '..................AHLLLLPMNKLLLLBHHLLLLLA..................',
        '..................MHLLLPMPKLLLLLAHHLLLLLA..................',
        '..................IRNONLRLLLLLLLAHHLLLLLA..................',
        '..................LJLLLOKKLLLLLLAHKLLLLLA..................',
        '..................HOJPMLLLLLLLLJAHKLLLLLA..................',
        '.................AHHKLKJLLLLLLLFGHKLLLLLA..................',
        '.................AHKLJILLLLLLLLBIHKLLLLLA..................',
        '.................AIKHHILLLLLLLLAHHKLLLLLK..................',
        '.................FHIHHLLLLLLLLIAHHLLLLLLK..................',
        '.................HHHHLLLLLLLLLHAHHLLLLLLL..................',
        '................AHHHILLLLLLLLHIAHHLLLLLLLA.................',
        '................AHHHLLLLLLLLKHHFHHLLLLLLLC.................',
        '................AHHLLLLLLLLLHHFHHHLLLLLLKHA................',
        '................HHLLLLLLLLLHHHAHHHHLLLLLLHA................',
        '...............AILLLLLLLLLKHHHAFHHHILKLLHHA................',
        '...............FHHJLLLLLLIILIHDHHHHHJLLHHHA................',
        '..............AHHHHHHHHHILJHHBHGHHLLKHHHHIA................',
        '..............AHHHHHILKJHHHLJHAHIIIHGLLLHB.................',
        '..............AGHHHLLLLLLHHIIIAHHHHILLLLLLA................',
        '...............AHLLLLLLLLMLHHIBHHJLLLLKKLLKA...............',
        '..............AHLLLKKKKKLLLMIGBGILLLJBCCBIIA...............',
        '..............AHKHACPSSPCELMLAGHLHEADQOQQCA................',
        '..............AHICFFFFJNEBCHIJBGGDAHEGQDGEEA...............',
        '..............AFAFFSSSSSRGDGGFFFBEHEFGFNSSSSA..............',
        '...............AAEQSSSSSSQDADAACPPNCEDFPPPPOF..............',
        '...............APPOOOOOOOOPPA...APPPPSSSSSSSRA.............',
        '...............ANPPSSSSSSPOA.....AAAAAAAAAAAA..............'
    ], [
        0x000000, 0x060505, 0x0a0909, 0x0e0e0d, 0x131212, 0x161616, 0x1b1b1b, 0x1f1e1e,
        0x252423, 0x292828, 0x302f2e, 0x333232, 0x3e3a38, 0x504943, 0x726c66, 0x948980,
        0xb6a798, 0xd4c4b1, 0xdedddd
    ]);

    // Chica rubia (víctima final)
    pixelMap('finalGirl', [
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................AAAA............................',
        '.........................BALMMMFBA.........................',
        '.......................ADMMMMMMMMHFCA......................',
        '......................AMMMMMMMMLLHHHHA.....................',
        '.....................ALMMMMMLMMMMMMHHLB....................',
        '.....................CTTTTNHMMMMMMMMHLMA...................',
        '....................AMTTMTLTRMMLMMMMHLNMA..................',
        '....................AMTLMLTTTMRTLLFNCLNRB..................',
        '....................EMMMNHTMLMMLWWWWVCMMA..................',
        '...................AMMHHHMMMHLTWWWWWWTFRNA.................',
        '...................AMMBBFMMMDBBBLWWWWWDTNA.................',
        '...................BMDVWBMMENVTNBLWWWWHNTA.................',
        '...................BMCWHFMMBBABMMRWWWVTHTA.................',
        '...................CMCWCMMNAABBBNWWWEBAENA.................',
        '..................AMMHCBMMRADBSUBWWCADDFNA.................',
        '..................AMMLHBRMTMBFSXVWVBEBAENA.................',
        '..................BMLLHDMMTRTRNVWWHBFXBDNA.................',
        '..................CNLHHMMMNVWWWWWWWBCBBHNA.................',
        '.................AMMNHHMMMMWWWWWWWTWTBAMMA.................',
        '.................BNHMHHEMMBWWFVWWVVWTEHMB..................',
        '................AMHMMHHBMMBCWWVCCDWVBHLMB..................',
        '...............AMMMMHHHCMMLBBWWVSWEBHHLMB..................',
        '...............ELMMHBBDABMNCRBBABBHFHHMNA..................',
        '..............AMCNHEDOBDBMMBNNEABFHFHFMMA..................',
        '..............FBMLEEPPBQABMLWWNNBDBFFLFMA..................',
        '...............AMHBPPPESBHLNSWWWBOPDFLHD...................',
        '...............BLBPPPKKQDOCMBWWTOOPPCHMA...................',
        '...............ABFPPKFBBBBDEPCCKPPPPOANB...................',
        '................BPPKBBWVRLECPPWWPPPFPBHAA..................',
        '...............BPOHBPCWWVBAPPPPPPPPCPBHAA..................',
        '..............BOKBOPPDWWMDKPPPPPPPPPBKFA...................',
        '..............FEKPPPPBWWVFPPPPPPPPPPBOA....................',
        '.............AKPPPPOPCBBBBPPPPPPPPPKAPB....................',
        '.............APPPPPKKKBQBKPPOPPPKKKBOPA....................',
        '.............APPPOKKBBUBKKKPPPPPPPKBPPD....................',
        '.............AKKKKABSBSFAKPPPPPPPPPBPPPA...................',
        '..............AAABSUADBBFHPPPPPPPPPBPPPA...................',
        '................EUXXCBDBKPPPPPPPPPPBKHOB...................',
        '...............BXXXBDDDBKPPPPPPPPPPOFPPPB..................',
        '...............BXXXCDDBKKHOPPPPPPPPOBPPPA..................',
        '..............AXXXBDDDBKPPOKKPPPPPPOBKPPA..................',
        '..............BXXXCDDABHPPPPPKKKPPKKFFPPPB.................',
        '.............AQXXBDDDBGGBFKPPPPPPPPPHAPPPF.................',
        '.............BXXXCDDCCGJGJGBBBAABBBBAAKPPPA................',
        '.............BXXEEDDAGIJGIGIJJIIGGIGGAKPKKB................',
        '..............EXBDDCBGJJIIGIIIIIIIJJGEFHKPPA...............',
        '...............BBCDBGGJGIJGJIIJIIGJIGGBOPPOA...............',
        '.................ABBGIJGJJIIIIJIJGIIIICKPFA................',
        '...................AGIGJJGJJIJJJJGIIIGGBBTB................',
        '....................ABCIJGJIJJJJJGIIJDCBBVA................',
        '....................ARFCBAGIIIIJIEABBFALAA.................',
        '....................ARRRRNNNBAAMNRRRNRBA...................',
        '....................BRWWRRNRB.BRRRWWWWC....................',
        '....................ARWWWWWRB..CRWWWWWE....................',
        '....................AHWWWWWVB..BVWWWWWE....................',
        '.....................EWWWWWVB..AMWWWWWE....................',
        '.....................EWWWWWTA...BWWWWWWA...................',
        '.....................DWWWWWSA...AVWWWWWB...................',
        '.....................CWWWWWSA...AHWWWWWD...................',
        '.....................ATWWWWSA....AWWWWWNA..................',
        '.....................ARWWVRSA....BMNTWNVA..................',
        '.....................AWRRRVTB.....AVNRRWB..................',
        '.....................AWWVWWVB.....BWWWWWTB.................',
        '.....................BNWWWWCB.....AKWWWWTBB................',
        '....................BXUCBBBXSA....BCBBBCCXB................',
        '....................BQXXXXXXQA....AQUXXXXUB................',
        '....................BSSSXXQQA.....AQQQXXQJB................',
        '.....................AXXQEGSD......BXXSJIUSA...............',
        '.....................BQXXXXSJA.....AQUXXXXQXA..............',
        '....................BXXQSWSQXA.....BQQXXXJQSB..............',
        '....................AQUSGQQXXG.....BUUUQQJQQA..............',
        '....................DXXXXXSQSE.....BSQSXXXXXJA.............',
        '....................DSDBBBUSQB.....BGQXIBBBSSA.............',
        '....................ABOPOPDDQA.....AHQCOXUQEA..............',
        '....................AKQQXPOKC.......ADOOUSQKF..............',
        '...................AOOOPOOOSD.......AKQOQPPPPF.............',
        '...................COUXXUPOKC.......AQKPPSXXSKA............',
        '..................AIQOPOOKSQBAAAAAAAAQQUKOOOOSA............',
        '...................AQXXXXUQA.........AAQXXXXXQA............'
    ], [
        0x000000, 0x050403, 0x120e0c, 0x1e1917, 0x2f2722, 0x4e3a31, 0x353b45, 0x65503c,
        0x4e5769, 0x545d6e, 0x734f53, 0x816b4b, 0x9a7f58, 0xaa8c67, 0x93676c, 0xa8747b,
        0x827f80, 0xb49573, 0x9d9896, 0xc8ae87, 0xb8b6b5, 0xcfb8a0, 0xd7c6b1, 0xdcdbdb
    ]);

    // Chico de la gorra
    pixelMap('victimD', [
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '.............................AAA...........................',
        '..........................AAHQQQGA.........................',
        '........................AAOSSQQQQSCA.......................',
        '.......................ASISSSQQQQQSSA......................',
        '......................AQSSSSSSSSSQSSSA.....................',
        '......................GSQSSSSSSBAAAGSE.....................',
        '.....................AQSQSSSSSEAAABAHSA....................',
        '.....................ASSSQSSSSHPOIHGAQA....................',
        '.....................BSSSISSSQQHAAAABAA....................',
        '.....................BOSSISSOBBGWWBAGAAAA..................',
        '.....................COSSSIATVWWWWWBAVAA...................',
        '.....................BIOSQAAWUBEWWWWHWUA...................',
        '.....................AOICBCJUAAABWWWWBAAA..................',
        '.....................AOBAAAWVTTUGAWWATUB...................',
        '....................AOAVBAAUAAABAWWWAABA...................',
        '...................ASGUBVAAKABCYOWWBCXA....................',
        '..................ASIHUUAAABUBCYVWWBDYA....................',
        '.................AQHHHCVCWBVWWVVWWWWUUA....................',
        '.................AOHHHARWWWWWWWWWWWWVWA....................',
        '..................AHHA.ABAVWWWWWWWUUWVA....................',
        '.........................AAVWWVCTVVWWA.....................',
        '.....................AA.ABBTVWWWWWVWG......................',
        '...................AFAAADABVTDWWWWWC.......................',
        '..................DLLLLDABWWUUAABBBA.......................',
        '.................AFFKMMLMBBWWVUAABFKA......................',
        '................AFKFAAAAJMLFCWWDAFLMA......................',
        '................AJJDMMLFBDFLMDTUDKJAA......................',
        '................AFDMLMMMLMFCFKEBKFFKK......................',
        '.................AKMMKMMLTYYVTTTTYVLMD.....................',
        '.................FMMMMKLNYYYYYYYYYYUMJA....................',
        '.................FMMMMFLYYYYYYYYYYYYMFA....................',
        '................AMMMMMFJYYYNKLYYMKLVVFK....................',
        '................BMMMMMFXYYLLLLLYLKLLYDLA...................',
        '................JMMMMMAYYYKKYLKYKYLKYDKA...................',
        '...............AKMMMMMCYYYLLYYYYYYKKYDMF...................',
        '...............AMMMKMLRUYYLKKLXYYYLNYCLLA..................',
        '...............FLMMJFLUUYYLKNLLYYUKYYDJLA..................',
        '...............FMMMFFFTUXYKKYKKYYLLYYAFFF..................',
        '..............AKMLFFJDCUUYLLULLYYLXYYCFKMA.................',
        '..............ALMMMMMFAOUXYLKKNYTLYYXYBKMD.................',
        '..............AJMMMLJFFAUUXYYYYYYYYYYTAFKLA................',
        '..............AFMLLLLLJBRBAUXYYYYYYYUIAJKDA................',
        '...............FJLLLLMMMBUXTCOVXXXUTEXHFLLK................',
        '...............AFMMLMMLLKAIOYYTUUUXYYUVBFLLA...............',
        '...............AFJLMMMLLFDEXRTXYYYYYUXXEFFLA...............',
        '................AFLMMMFFLMBVYYTUUVXVYYYGLFFA...............',
        '.................FFLLFJMMLAAUYYYYYYYYYOAFKF................',
        '.................AFMFFMMDAPHGBUYYYYYABIOAJA................',
        '.................AFFJMLCTPOSOIGABABBHQSOCFA................',
        '..................AFFJCUQIQQQQPQGSSHQQQQHA.................',
        '...................AFANPOQQQQQQQOSQHQQQQOA.................',
        '....................AHOOQQQQQQOQOSQHOQQQIA.................',
        '....................HGQSQQQQQQQIHHBEOQQQQA.................',
        '....................IIQQQQQQQQOHHAGIQQQQQA.................',
        '....................IIQQSQQQQQQQAHIIQQQQQA.................',
        '...................AHIOOQSQQQQQQAGIQQQQQQA.................',
        '...................AHHQTSISQQQQQAHIQQQQQQA.................',
        '...................AISPVSHQQQQSSAGIQQQQQQA.................',
        '...................AIIQQQQQQSQQPCHIQQQQQPA.................',
        '...................AHISQHSQQQSSHHHIQQQQQOA.................',
        '...................AIIQIIQQQQSSAGHIQQQQQIA.................',
        '...................AIIHIQQQQQSPAHHOQQQQQI..................',
        '...................GIIIOQQQQQQIAHHIQQQQQG..................',
        '..................AOOIHQQQQQQQIAHHPQQQQOC..................',
        '..................AIGISSQQQQSIGGHIPQQQQIIA.................',
        '..................AIISQQQQQQIHAHHHOQQQOIQB.................',
        '..................AHPQQQQQQOHHBHHHIQQOHQPA.................',
        '..................CISQSQQPIIIIAHHHIPHHQSG..................',
        '.................AISQQSQIIIIIHCHHHHHHPQHA..................',
        '.................GHHOQSSSSIIICEHHIOPOPPPHA.................',
        '.................HHHIHHIIIQQIIAHHHHHHHHHPE.................',
        '.................CHHIPQQOEHOSPBHHIGCHPPHEA.................',
        '.................AAISQQSQQOEIHAIGAEQPPPPQA.................',
        '.................AOSIOOOPQSOEABCGPPPHCCCIH.................',
        '................AHIIGBCBBIHOOAGGHHHDAIHGBC.................',
        '.................HHBFVYYYFAHOHGGGBDFFKXKKDA................',
        '.................AARJFFJFFLAHBGGAOVFRRJKYXYA...............',
        '..............A..AFJUYYYYKJFABAAFFUFFKKXYYYRA..............',
        '..............A...FFVYYYYXJFAAAUUUUTTRRTTRRTB..............',
        '.................AURTTTTRTTVA..ARRUUUUYYYXYVA..............',
        '.................AOUYYYYYVTI....AAAAAAAAAAAA...............'
    ], [
        0x010101, 0x090706, 0x100d0d, 0x290f0b, 0x1b1c1f, 0x4d1d17, 0x2a2c31, 0x323842,
        0x383f49, 0x5f251d, 0x702e25, 0x7c3429, 0x84382c, 0x7d463d, 0x414854, 0x495262,
        0x505a6c, 0x645f5e, 0x545e71, 0x7d6e68, 0x92857b, 0xb29e8f, 0xd1bea8, 0xc4c2c1,
        0xdad9d9
    ]);

    // Chico de los audífonos
    pixelMap('victimE', [
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '..........................AAA.AA...........................',
        '....................AAA.ADOOMAHAA..........................',
        '....................ADCIOOOEALAAAAA...A....................',
        '....................AAPPOEAAEHHHGGCAAAA....................',
        '..................ADGPPPCAEEGGHHHHHHHCA....................',
        '..................ADOPPDAGHHDHHLGHHEAAAA...................',
        '..................EEPPPAHLLLHLLHLELELGGBA..................',
        '...............AABGMPOAGLMLEHLCMMLBNGLCA...................',
        '................AAAPPOAGGELAHHAGNNAGLHGGDA.................',
        '.................AAIKKDEGHLAHLDDHLACHGHAA..................',
        '.................ECADAAEGGDQBHNAHGGADGEGA..................',
        '................AGCPRBFAGDABAABBDHDACEEHCA.................',
        '...............AEAPPPRCJBDRRLBARGGBAAAEDEA.................',
        '.................AQPQPBJAAAAARQRERAQQAEAA..................',
        '.................ASPSPBIABAAAAOERSAAAADC.A.................',
        '................AAPSPPBIBRQLDQPSSMAAAADCA..................',
        '................A.EPPPCFAARLBRSSSOHRCDA.A..................',
        '..................AOOBEBQOSSSSSSSSRRACA....................',
        '...................AAAAASSSSSSSSRRSSAAA....................',
        '....................AADAASSSQSSSSSSEA......................',
        '....................AAAAAMSSSSRRNSQA.......................',
        '...................BJEACBRBRSSSSSAA........................',
        '..................AJJJJIAORRAABAAA.........................',
        '..................AEJJJJJJCRRRAADCA........................',
        '.................AFKEAEIJJJCRRAEIJA........................',
        '.................AEAEJFDADIICRCJJEA........................',
        '.................ACEIJJJJDAFIJBEDCA........................',
        '..................AJJJJJJJIEEEEEEEEA.......................',
        '.................AIJJJJJJJJJEJJIIEEEA......................',
        '.................AJJJJJJJJJJEJKJFJCEA......................',
        '.................AJJJJJJDJJJEJPKEFAEA......................',
        '................AJJJJJJJAJJJIPKPKEAEE......................',
        '................AJJJJJFEAJJPPJKJPKAFFA.....................',
        '................BJJJJJJA.JJJJPMMKICAFA.....................',
        '...............AJJJFEEJA.JJJJPKPKIEAFJA....................',
        '...............AJJEFFFAA.IJJJJJJMJFBEEC....................',
        '...............BJJJJJJJAC.JJJJJJJJFAEFIA...................',
        '...............CJJJIEDEBA.FJJJJJJJFAEEEA...................',
        '...............AFJJJEKJJJAEEDJJJFEAAFJFA...................',
        '...............AEEJJJJJJJDAJJFCCEJJKAIJA...................',
        '................AEJJJJJJIJIJEJJJJJJJBCJI...................',
        '.................AFFJJJFEJAJJJJJJJJJJAEF...................',
        '..................AFFJEEJJAJJJJJJJJJJIAA...................',
        '..................AAEFEEEAJJJJJJJJJJJFA....................',
        '....................AAAAAEFJJJFEEFFFEAA....................',
        '....................AEEEBFFJFFBCCBEEAEA....................',
        '....................AECAAAADAAEEEDABAEA....................',
        '....................AAAGGFAEAAEAECIJJA.....................',
        '.....................AJJMFNNNMMAKINNJA.....................',
        '.....................AKEEONNNNNANNNNNA.....................',
        '.....................AOKOONNNNMAIENNNA.....................',
        '.....................IOONONNNNJADMNNNJ.....................',
        '.....................IMNNOONNNNAINNNNGA....................',
        '....................ADAAAAAONONAKNNNOAA....................',
        '....................KOONNNJNNOEBMONNOBNA...................',
        '...................AGJOONNAONOABNNNNOAMA...................',
        '...................KOOJMOMAONOACNOONNKAA...................',
        '...................AJNOONBDOOOABNNONNMIA...................',
        '...................AICCEBNMOOCBBNNNNNNIA...................',
        '..................AMJOIOOIOOOAIBJNNNNNAE...................',
        '..................ANMONOODOOMAIAJONNNNAO...................',
        '..................AIJKMOOAOONAIFJNNNNNAA...................',
        '..................ABAADMBCOMNAIIIJNNNNGA...................',
        '..................KGGJGEIONMMAIDJJONNNMA...................',
        '.................ANGNMNNNNOOAAIDKNJNNNOA...................',
        '................AGNJONNNNMNOAGIDMNNJNNNMA..................',
        '................DNKNOONNMOONMBIDNNNNNNNNA..................',
        '...............AMMIOONNNKONJCAIDKNNNNNNKA..................',
        '...............AFIEONKNNNOMMBDEDJIMNNKIA...................',
        '................AIEIIINNNNNDAGIENONNIIAA...................',
        '................AIDEONNNNJKNAGGEONNNOKJA...................',
        '................AEINNGGGIIIIBAIIIIKJFEFIA..................',
        '...............AMJJKNMNNKAJIAAGCDEMNNNNJA..................',
        '...............AMENNMMNNNOEEAEEAJNNCAABKA..................',
        '...............AMKIAAAAADOOAAAFJJEAQQSOAA..................',
        '..............AJIFADPSSSBAMKAGGEAAEEPRPAAA.................',
        '..............AGECIIAACAFBEDAFFARPREFCQSSRA................',
        '..............AAAIFQSSSSSFBABAAAEEFFFPSSSSA................',
        '...............ABEEQPPQQPEBACAORRRBCCOPPOPPA...............',
        '..............AARRSSSSSSSSEAAANRRRRRSSSSSSRA...............',
        '.............AAAABIIEEBAADAAAAAAAAAAAAAAAAAAA..............'
    ], [
        0x000000, 0x060404, 0x090808, 0x100d0c, 0x131111, 0x181718, 0x1d1715, 0x241b17,
        0x1e1b1b, 0x201f1f, 0x272323, 0x2b201b, 0x2e2827, 0x342e2c, 0x373230, 0x444043,
        0x665957, 0x9a857a, 0xd5c6ba
    ]);

    // Chica gótica de pelo largo
    pixelMap('victimF', [
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '.......................AAFEEAAAA...........................',
        '.....................AAHHHHEDDGGBAA........................',
        '....................AGHGHGHHHFEEGGGA.......................',
        '....................CKJHGHHGFGGGGGHHA......................',
        '...................AJJJGPLIGIGGGGEHHHA.....................',
        '...................GJIMOOOEJJBHIKAIJIGA....................',
        '..................AGIGGONOFJJBKHHAAHGGA....................',
        '..................AGGGGPKOFHGMGGGBEGGFA....................',
        '..................AGGFBHGDGHBOGGGANHGDGA...................',
        '.................AEGGDFGGDFABEEFGHMACAGA...................',
        '.................AGGGDGGGBMNOMBGDJFNBBEA...................',
        '.................AGGGAGHBAAAAMPPPNBAAFB....................',
        '.................AHHBJFGDAGBBAPPPAAAAGF....................',
        '.................AHHCMBGHMPHIPPPPEFOBFF....................',
        '.................AHHBOFGGONHJPPPPLGDACGA...................',
        '.................AHHCAFGDCPPPPPPPNPOBEFA...................',
        '.................AHGFCAHBLPPPPPPOPPBFFAF...................',
        '.................AHFHCAHFAPPPPNNOPHAGFAB...................',
        '.................AHFHDAFGBLLPPPPPAADGCA.A..................',
        '.................AHGGCCDGANNAAAAAACDGCA.A..................',
        '................AHEHFDCBCAACAAAACACBFFA.A..................',
        '................AHEHCDBAAFDEFOAAAADDCDA.A..................',
        '...............AHCHGDBBBEEPONGOMBBADDAF....................',
        '...............CEAIECMPPLFOPOHMPDENADDGA...................',
        '..............AHAHHEBPPPPBBPPPPNAABBDEAGA..................',
        '..............DDAIFDBPPPOIECDABBEEBAAEEAA..................',
        '.............AGCIIFBBMPCBGGFCGGNEGGBGDEAD..................',
        '.............AAAICGAEFGFFCBFGGFFGGGGACFACA.................',
        '..............GGGFFABFCBBGGGGGGGFGGDABEBCA.................',
        '..............AICGFBLLKMKAEGGFEEDDEEACBEAA.................',
        '...............JAFFABLMFFAEDEEDEFFEAAADFB..................',
        '...............EBAFDCGGGBADFFFFFFFFAKBDB...................',
        '................ABFCFMMMABAEFFFFFEEBAABAAA.................',
        '...............A.AEEFMMLADADEFFFFFEFFAA....................',
        '..................ACBGGGBDADFFFABBLAAGA....................',
        '.................A..BLLMLAAAAGMNPPPPGAKB...................',
        '....................BMMJBABBNPPPPPNDBDBGA..................',
        '....................AGGGGBAFGFAAABCJJGAJA..................',
        '....................AGGMMAAGIIIIIJJGEEIBLA.................',
        '....................AMMMIAGGGJJGGJIIJGJJAA.................',
        '....................AIGGGFIJFJJJGJJGJJFJFA.................',
        '....................AGGGMMAIJJJJIJJGJJJIJA.................',
        '....................AMMMMHBFJJJJIJJJIJJFJJA................',
        '....................AGGFFGIFJJGJIJJJFJJJIIA................',
        '....................ACEGLLAIJJGJJJJJGJJJAA.................',
        '.....................ALMFDBJJJGJJJJJFFBAA..................',
        '......................ACBKBBAAABBABBBBNB...................',
        '........................ABNNNNNNACNNNNNA...................',
        '.........................BPPPNNNANNNOOK....................',
        '.........................BPPPPPBBNNPPPB....................',
        '.........................DPPPPPBAJOPPOB....................',
        '.........................CNPPPPABFEFGFA....................',
        '........................AGFDBBB.AJGFFB.....................',
        '........................AKGGGGA.BKKKKA.....................',
        '........................AKKKKK..AGGGFA.....................',
        '.......................AGGGGGA..AKJJKA.....................',
        '.......................FKKGGGA..AIJKGA.....................',
        '......................AKGGKKA...AGGGGA.....................',
        '.....................AGKKKIB....AKGIJA.....................',
        '.....................AGGJKKA....FKKKKA.....................',
        '.....................GKGGGF....AFGFFGA.....................',
        '.....................IKKKGA....AIIGGJA.....................',
        '....................AGGGGGA....AKKKKJA.....................',
        '....................AKKGGB.....AFGGJD......................',
        '....................AKKKKA.....AKKKJA......................',
        '...................AGGGJGA......BGGIA......................',
        '...................AKGGGA.......AKIIA......................',
        '...................AJKKKA.......AJKJA......................',
        '...................AFBABA.......AFGBAA.....................',
        '..................AFAIIGA......AALAHIGA....................',
        '.................AGACFFGAA....AGGABFFEA....................',
        '.................AGGEKPOFA.....EFGGCOPPA...................',
        '.................AGEIJNPLA.....FGFFGFKPPAA.................',
        '.................AMNGFDBAF....AFFLNFGEGIPMA................',
        '.................FGIGPPPPJA...ADGFGGGFPPPPHA...............',
        '................AMFGLLLLLLAA..ANMEAGDBLKKKKA...............',
        '...............AANOPPPPPPPPAAAAMOONNPPPPPPOBA..............',
        '.............AAAAABDIJKKKJAAAAAAAAAAAAAAAAAAAA.............'
    ], [
        0x000000, 0x040303, 0x0a0807, 0x0e0b0a, 0x110f0e, 0x151211, 0x181717, 0x201b19,
        0x22201f, 0x282726, 0x343232, 0x4c4745, 0x6a625e, 0x98796c, 0xb09c95, 0xd2bfb0
    ]);

    // Chico de la chamarra universitaria
    pixelMap('victimG', [
        '...........................................................',
        '...........................................................',
        '...........................AA..............................',
        '......................AA.AIDAAEEAA.AA......................',
        '......................AGACIAIIGAEIIA.......................',
        '....................AAAAEGGIGGIIIGBAA......................',
        '..................AGGIIIIGEEEGGIIGIIIAAAA..................',
        '...................AAIGEGIIEGIIIEIGIIIIIA..................',
        '...................IOOIIIGIIGGIIIEIIIGCA...................',
        '..................AIOGOIOIIEECGOIIGIGIIDA..................',
        '...............AAAIIIIIGGICBECAIOOBGIEIGGA.................',
        '................AAAIIGIGIGABBAAGIOBBGGGBAAA................',
        '.................AIIIGEDIIGTCTUBGGGAEIGIA..................',
        '.................DIIEEIBGGUWWWWEGGUOEGEGG..................',
        '...............ADIDIGDIIDGDDDIWOEGTEAEECEA.................',
        '................AAGGDAIGACBTUTEWGDBTDDEABA.................',
        '.................AGEAACIBBAAABVWDUBAADDC.A.................',
        '.................EBDSDCGACUBDGWWWBAAABCE...................',
        '.................AADVTAAGVOOIXWWWDEVADAAA..................',
        '..................ACCWIWDTWWWWWWWWUUAEA....................',
        '..................AADCWVWWWWWWWWWTWWAA.....................',
        '...................CADCBUWWWOWWWWWWB.......................',
        '....................AACCAVWWWOOMOWUA.......................',
        '.....................AACATCWWWWWWBA........................',
        '......................AVFOUCBCCAA..........................',
        '......................AVWIMUTAEIB..........................',
        '....................AAMBTTJBUADFTA.........................',
        '...................AMMMMDTWFGTACUDA........................',
        '..................AUJMMMMMFVBVVCFJMA.......................',
        '.................AVXXWJMMMMMDWXAJMMMA......................',
        '.................BWXXXJMMMMMMBXDMMMJA......................',
        '................AVUXXXXMMMMMMAXVMMMFWA.....................',
        '...............AOVUXXXXJFMMMMAXXJWOVUB.....................',
        '...............AUUXXXXXFFMMMMBXXJMMVDVA....................',
        '..............ATVWXWXXXDFMMMMAXXFMWJBVA....................',
        '..............AVUXXXWXVBJMMMMAXXFMXMBVUA...................',
        '..............EWWXXXVXVAJMMMMBXXDJXMCVVA...................',
        '..............DUXXUOUVTFJMMMMBXXUJMMBUWVA..................',
        '.............AVXXUUWICAFJJMMMAXXVAMMCBUVA..................',
        '.............AVXXXXXXWAFFJTMMJWXWBMMFBUUBA.................',
        '.............AUXXXXVUVXBFJXMMTVXXUFMMBWWUA.................',
        '..............BVXXXXXXXXBVMMMMCXWUBMMMAVWA.................',
        '..............BVVXXXXXXXWBMMMMAWWXBMMMMCVA.................',
        '...............AVVXXXXXWUAFJMMAXXXVBMMJCCA.................',
        '................BVVXXXVTFOBFJUAXXUABFFBIB..................',
        '................AAVXXVUFVVATJFBAAAHAFUBIA..................',
        '..................CVVVEVWFBJTAKKKKKEBMCA...................',
        '...................AABIJFEVBFCPPHQPKACTB...................',
        '....................BTAAIVGNKPQQHQPPLLAA...................',
        '....................ADAATOQQQQPQKQPQPLA....................',
        '......................CKDPPQQQQQKRPPPPA....................',
        '......................KQHQQQQQKNKKHPPPB....................',
        '.....................GNQQQQQQQQLBBKPPPE....................',
        '.....................EQPRQQRQQNPAKLPPPG....................',
        '.....................GRLRRRRQQQQAKPPPPPA...................',
        '.....................IRLRRRRQQQQDKPPPPPA...................',
        '.....................KRKQRRRQQQRKKPPPPQA...................',
        '.....................EPLRPRQRRQHKKPPPPPA...................',
        '.....................KQKLSRQQRRDKKPPPPPA...................',
        '.....................KPKSSQRRRQAKKPPPPPA...................',
        '.....................KKRSRQQRRRAKKPPPPPA...................',
        '....................CHNRSQQRRRNAKKPPPPPA...................',
        '...................EQSRRRQRRRRCCKKPPPPPA...................',
        '...................IRLQQRRRRRRAHKKPPPQPA...................',
        '...................DQKQRRRRRRRAKKKPPPPQA...................',
        '...................ANKLRRRRRRLAKKKPPPPNA...................',
        '...................ALLLRRRRRNKAKLLPPPND....................',
        '...................ANLRRRRRLKKEKLLPPPKA....................',
        '..................ANNRSRRRKKKAKHLQPPKKLA...................',
        '..................ARNRRRQKKKKAKKLPPKKLLA...................',
        '..................AQQQRNKKKKKAKKPQKKKNLE...................',
        '..................HPQQQNRKKKEALKNPPKLPQPA..................',
        '.................APKQQQRRRKKAALKPPPQQPLA...................',
        '.................LPPPPKNQRRQCAKHKNNQKHDA...................',
        '................ANKQRRRRRNNRPBKKPQPPPPNA...................',
        '................ANKPNKDHKKLPRAKKLLKHKKLKA..................',
        '................ALKKQQQQQEHKLAKKKDKPPPPNA..................',
        '................ADLRQQQPQQNCABKHHPQLHABPA..................',
        '................APPLHAABCKPPBBEKKNDBOVUAA..................',
        '...............ANQHAJUXWMBKNAAKKKAFJITXIEAA................',
        '...............AKKBMMJJJFMAKDBHKBOJSMMMXXXBA...............',
        '................ABMMXXXXXMJCACKAJUJJMMXXXXWA...............',
        '................ACJSUVWVUTJAAAETSIFFJJSSSSTOA..............',
        '..............AAAWXXXXXXXXWBAASUUUUUVXXXXXXUA..............',
        '............AAAAAAUXXXXXXVSAAAAAAAAAAAAAAAAAAA.............'
    ], [
        0x000000, 0x060404, 0x0b0807, 0x160f0e, 0x261b17, 0x3d1113, 0x392820, 0x212830,
        0x463027, 0x55181c, 0x29323e, 0x2e3846, 0x6c1f24, 0x333f4f, 0x63443a, 0x3b4a5d,
        0x3f4f63, 0x445468, 0x62636b, 0x87645a, 0x99877c, 0xb2a295, 0xd0bdad, 0xd5cec6
    ]);

    // Chica de coleta morada
    pixelMap('victimH', [
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '...........................................................',
        '..................AAA..A...................................',
        '...................BKLA.D..................................',
        '................ALLK..LAIA.................................',
        '...............AL.LLK..BIAAA.AAAA..........................',
        '..............AAAKK...BAAKKKKK....AA.......................',
        '...............BLLK..BBA.KKK......K.AA.....................',
        '..............ALAMA..A.KKLK.LK..KK.KKAA....................',
        '.............AL.LLL..AL.KKLLKAKIKKL.KLK....................',
        '.............AAAK.L.A.LLLAMMAMKCKLLBLMMA...................',
        '.............KAKK...A..KKLLLAMLCBLMLAMALA..................',
        '.............AAKKL..A.K..LL.LKGOMKLKAA.KA..................',
        '..............AKKL....K..LK.LLJPPFKKNAL..A.................',
        '...............FL...A...LLL.AAPPPHLDOA...A.................',
        '...............CL.K.A...KLKDMNOAAHLEIMA..A.................',
        '..............AK....A.AALLBAAACNOIKLEDB.AA.................',
        '............AAL..K.A.BNNKLKABAAAOPPAAAA.AA.................',
        '.............AAA.....AOBKLLJPDGJPPPBFB.....................',
        '...............AKK...APNA.AOMGCOPPPEJB.A...................',
        '...............KL.....BPBKANPPPPPPPOPB.A...................',
        '...............KA.K....BBKBBPPNPPPOPPA.....................',
        '..............A.ABK...BFA.AOPPPMMJPPA...A..................',
        '..............AA.AK...ANAALJBPPPPPBBA.A....................',
        '...................B.A.A..AMOBABAA....A....................',
        '.................KA......AADBBAA.....A.....................',
        '........................AAGEDCODA..........................',
        '.......................AGFAOPOCMOBAA.......................',
        '......................AFFFFDBMMOBEEE.......................',
        '......................EFFFFFFEFFEEEDA......................',
        '.....................AFFFFFFFFEEEEFAC......................',
        '.....................AFFFFDFFFMNEMNEAA.....................',
        '....................AAAFGFAFFFNNMMNMFA.....................',
        '.....................ABBEEAEFFNNMKNGEA.....................',
        '.....................ANOOBBDFFENMMLDDA.....................',
        '.....................AOPPBBDDEDDLKDDA......................',
        '.....................AOPPBAEDEDEFFEED......................',
        '.....................AOPPB.BDFFEEFFEB......................',
        '.....................AOPPA.ADFFEFFEEAA.....................',
        '.....................APPPA.CEEABBAJCAA.....................',
        '.....................APOPA.ABMPPPPPPBA.....................',
        '.....................BPPPA.BOPPPPPPPBE.....................',
        '.....................BPPOABBOPPPPPPPNAA....................',
        '.....................BPPBAADBCCCAABAABA....................',
        '.....................BPPBADDFFHGAOCPBOA....................',
        '.....................BPPAAFGGDFIBJIPANBA...................',
        '....................AABABDAABBEBBONMBAAB...................',
        '....................AEHFAGJLDDBBAABCEGCJA..................',
        '....................BFEIBHLGJICJHFGGGGGBA..................',
        '....................AEEAAIEJGHMIHFIIHGGBA..................',
        '...................APJJBCGIIIOJIHGHIGGFAA..................',
        '...................BPPPPDFJIIJOIHEAEGGGA...................',
        '...................BOPBNHFIHNJGGFAEGGGGA...................',
        '....................JPBAFIIHJNHGDDFGGGGB...................',
        '.....................AABGGMJPHHHAEFGGGGA...................',
        '......................ENNNKNIHHHAFGGGGGAA..................',
        '.....................BMNIMOHGHHHAFGGGGGAB..................',
        '.....................AGFFEDIHHHHCFGGGGGAF..................',
        '....................AIIIIIDHHHHAEGGGGGGGB..................',
        '....................AGIJIFFHHHHAFGGGGGGGA..................',
        '....................AEABDEHIIIIAFGGGGGGGA..................',
        '...................AHHIHIFIIIIFAFGGGGGGGA..................',
        '...................AHEIIEIIIIIECFGGGGGGGA..................',
        '...................AEHIIEIIIIEBFFGGGGGGGA..................',
        '..................AEFEEEIIIIIFAGEGGGGGGGA..................',
        '..................AIFIHIIIIIGFAFEGGGGGGEA..................',
        '.................AIIIIHHIIIIFEAFFGGGGGEA...................',
        '................AFIFIIGHIIIFFBCFGGGGHGEA...................',
        '................AFGEHFFIIIFFFBFFGGGGGEEEA..................',
        '.................CFEFFHIIFIFFFBEGGHGDDDFA..................',
        '.................AFCFIIIFFFDFFAEFGGGGGGCA..................',
        '.................AEHIIIIHIHFCADFFFEFGGGGEA.................',
        '................AHIIIIIIIHHHHADEFFGGGGGGGEA................',
        '...............AIIIIIGFFFFHHHFAEGHGGFDCEGEA................',
        '...............AIFIGEEHHHEEFHGAFHGFBFFFFFA.................',
        '...............AGFEEIIGGHHHEFHAEEEFFGGBADA.................',
        '................AEGHBABAAAEHFABEDFFFAFAAAA.................',
        '...............AGGGBEBILJICCHAEDFFBADCHJJHA................',
        '...............AGGBFDHJGGGHAEAADFBBEEGGGGGA................',
        '...............AFAADEEDDEEEABADCAADEDEEEDCBA...............',
        '...............AAEEEGGHIIIHGAAABEEEEEGGIIIGA...............',
        '...............AAFAFHIIHIHHEAAAEEAEEEGIIGFFA...............',
        '............AAAAAFAEGHHHHHGFAAAEEAEEEGHHGFDAAA.............'
    ], [
        0x000000, 0x040303, 0x0b090a, 0x100f0f, 0x141313, 0x181818, 0x1e1c1d, 0x242222,
        0x272526, 0x332c2a, 0x352839, 0x3c2e40, 0x55414c, 0x705d64, 0xa48a80, 0xd3bba9
    ]);

    // Chico de lentes
    pixelMap('victimI', [
        '...........................................................',
        '...........................................................',
        '.........................AA...A............................',
        '........................AB..AAA............................',
        '....................A..AFAAEEAAAA..........................',
        '....................ACBAEAEEECEEEAA........................',
        '..................ABEACCDECEEEFFDFFAAAA....................',
        '.................ABAAFFDCCDEEEEEFDEEEEA....................',
        '..................AHHFEEEEEEEEFEDEDECA.....................',
        '..................FGGFGDGFEFEAHFGDGFEEBA...................',
        '.................AEEEGEHGGAEFAFHHBEGFBCC...................',
        '...............ABECEEEEEBFBEEAAEECADBEAAA..................',
        '................AAEEEDEEDELBFCBDEDADADDA...................',
        '.................AEEEDEECARQASNCFSRACDDA...................',
        '................AEDDDCECAHABAATBCAAAADADA..................',
        '...............AAACDCAEDLBSLRLTBSBOQADAAA..................',
        '................AADCAAABABAABSATBBAABAA....................',
        '.................ACASCCAHSUBETBBALBBABA....................',
        '.................AABTOABBSSLITBTBLRBAAA....................',
        '.................A.ATRGDGBETLBTTTBPBA......................',
        '..................A.ATTTTTTTTTTTSTTB.......................',
        '....................AAABTTTTTTTTTTTA.......................',
        '....................A.CAATTTTOQMTTA........................',
        '......................A.AGSTTTTTTA.........................',
        '.......................ACQOABABAA..........................',
        '.......................AUBQQGAA............................',
        '.....................AABUUTBQAKBA..........................',
        '....................AGGFBUUUCRPSAA.........................',
        '...................AAEBGFAUUSACJBHA........................',
        '...................CKKJAGGHBIBHEGHHA.......................',
        '..................AKIKKKFGEIIJKIKJHD.......................',
        '..................BKKKKKFGFBKKJJJJGHA......................',
        '..................HKKKJKKAGGJKJJKKDHA......................',
        '.................AKKKKKHKIEGBKKJKKHAB......................',
        '.................AKKJKKAKKABABKKKKJAIA.....................',
        '................AJKKKIKBKJBTTSBKKKJAIA.....................',
        '................AJKJHHIBHATTTRAKKKKAIA.....................',
        '................CJJHIBAAHBTTTQBKKKKAIIA....................',
        '................BKKJBKKHKKTTTQAKKKKCHIA....................',
        '...............AKKKHKKKGIKBTTTBKKKKGCHF....................',
        '...............AKKJKKKKKJIEQAAJKKKKICHIA...................',
        '...............AJKKKKKKKIHHAEIKKKKJIBHHA...................',
        '...............ABHKKKJIIHBBEFKKKKKJIAGGA...................',
        '................AHHHHHHBADBFBKKKJHHJKBHGA..................',
        '.................AAABAABGEFCHIKKKKKKJAIHA..................',
        '..................CDDAHHIFGBKKKKKKKJHAHHA..................',
        '.................AGEDBCHBFAHHHIIHGHIBIIBA..................',
        '.................AGFEDAAFAHJHJHHJIJIAAHA...................',
        '.................AGFEEAEABHHHJIGGABBBRAA...................',
        '.................AGFGCEBMPHGBBABAMNOBSA....................',
        '.................AGGGFBPNORQQRONBPQQMBA....................',
        '.................AGGGFARLRRRRQQQCQQQNA.....................',
        '.................AAGEECRPRRRRROMBNQQPA.....................',
        '..................AADACRRRRRRQNANQQQQA.....................',
        '.....................ANRRRRRRRRANQQQQA.....................',
        '.....................ARORRRRRRQENQQQQA.....................',
        '.....................ARORRRRRRPMNQQQQA.....................',
        '.....................BRORRRRRRLMNQQQQA.....................',
        '.....................BRRRRRRRRLNNQQQQA.....................',
        '.....................CRRRRRRRRGNNQQQQA.....................',
        '....................ARPRRRRRRRBNOQQQQA.....................',
        '....................BRORRRRRRRANNQQQQA.....................',
        '....................ARORRRRRROANNQQQPA.....................',
        '....................HRRRRRRRRNENNQQQNA.....................',
        '...................AORRRRRRROLNNNOQPOA.....................',
        '...................ANRRRRRRRNMNNNNQOOA.....................',
        '...................AQRRORRROOHNNNOOOOA.....................',
        '...................AQNORRRPOOBNNNNOOOA.....................',
        '...................AOMRRRROONANONNOOOG.....................',
        '...................ANQRRROOONBNNNOOOONA....................',
        '..................ANPRRRQQQONBNNNNOPOOA....................',
        '..................ARRRRRRRRONAMNNNPOOOA....................',
        '.................ARRRRRRQRRROAMNMOOOOLA....................',
        '.................BRQRRNNNNRROBNNOONLLA.....................',
        '.................AQORRPMNNNPPAMNNOOONA.....................',
        '.................AMONOOPNLNNBLMOOOONNNA....................',
        '..................APMOQRROMONAMONMMONNNA...................',
        '..................ANQQQQQQQMOAMMLOONNONA...................',
        '.................APQRPBBAMQQEBLNNNBBPAAA...................',
        '.................APOABQUSDANPALNMBDNSKCAA..................',
        '.................ANBHHEFFCHBMAMLAIHGDTUUPA.................',
        '.................BLGGMUUUUHBBAABPIGGKUUUUB.................',
        '.................AAGGPQSRRPEAAPRNEEFNPMNMNA................',
        '...............AAAPSUUUUUUUUBBRRRRTUUUUUUSB................',
        '.............AAAAAAPSUUUUUSCAAAAAAAAAAAAAAAA...............'
    ], [
        0x000000, 0x040403, 0x0e0c0a, 0x141210, 0x1a1715, 0x1d1b19, 0x242320, 0x2c3128,
        0x333c31, 0x3e4a3d, 0x435041, 0x4f4136, 0x605144, 0x6e5c4d, 0x756251, 0x7a6c5e,
        0x8d7865, 0x97836e, 0xa7988e, 0xcfb8a6, 0xd9d8d7
    ]);

    // Contorno de los accesorios dibujados sobre los personajes (equipo de filmación)
    const HAT_K = 0x140a0c;


    // Equipo de filmación del caso 2: copias de las víctimas con accesorios de rodaje dibujados encima.
    // Cada accesorio recibe el centro de la cabeza (x) y el borde superior de la cabeza (y), con HAT_PAD arriba.
    const CREW_PROPS = {
        // Caña de sonido con el micrófono peludo
        boom: (g, x, y) => {
            g.lineStyle(5, HAT_K); g.lineBetween(x + 24, y + 74, x + 44, y - 22);
            g.lineStyle(3, 0x5a5f66); g.lineBetween(x + 24, y + 74, x + 44, y - 22);
            g.fillStyle(0x8a8f96); g.fillEllipse(x + 44, y - 28, 24, 12); g.lineStyle(2, HAT_K); g.strokeEllipse(x + 44, y - 28, 24, 12);
            g.lineStyle(1, 0x5a5f66); for (let i = -9; i <= 9; i += 4) g.lineBetween(x + 44 + i, y - 33, x + 45 + i, y - 23);
        },
        // Cámara de video al hombro con la luz de grabación
        cam: (g, x, y) => {
            g.fillStyle(0x2a2d33); g.fillRoundedRect(x + 4, y + 30, 34, 18, 3); g.lineStyle(2, HAT_K); g.strokeRoundedRect(x + 4, y + 30, 34, 18, 3);
            g.fillStyle(0x16181c); g.fillRect(x + 38, y + 32, 12, 14); g.lineStyle(2, HAT_K); g.strokeRect(x + 38, y + 32, 12, 14);
            g.fillStyle(0x3a6ad8, 0.8); g.fillRect(x + 48, y + 34, 2, 10);
            g.fillStyle(0x16181c); g.fillRect(x + 10, y + 24, 14, 7); g.lineStyle(1.5, HAT_K); g.strokeRect(x + 10, y + 24, 14, 7);
            g.fillStyle(0xff1f3d); g.fillCircle(x + 32, y + 35, 2.5);
        },
        // Boina de director
        beret: (g, x, y) => {
            g.fillStyle(0x2a1418); g.fillEllipse(x + 3, y + 4, 44, 16); g.lineStyle(2, HAT_K); g.strokeEllipse(x + 3, y + 4, 44, 16);
            g.fillStyle(0x4a2228); g.fillEllipse(x - 4, y + 1, 18, 6);
            g.lineStyle(2, HAT_K); g.lineBetween(x + 3, y - 4, x + 5, y - 9);
        },
        megaphone: (g, x, y) => {
            const pts = [{ x: x - 26, y: y + 60 }, { x: x - 50, y: y + 50 }, { x: x - 50, y: y + 78 }, { x: x - 26, y: y + 68 }];
            g.fillStyle(0xefe3c8); g.fillPoints(pts, true); g.lineStyle(2, HAT_K); g.strokePoints(pts, true);
            g.fillStyle(0xc2172f); g.fillRect(x - 44, y + 53, 4, 22);
            g.fillStyle(0x2a2d33); g.fillRect(x - 26, y + 60, 8, 8); g.lineStyle(1.5, HAT_K); g.strokeRect(x - 26, y + 60, 8, 8);
        },
        // Claqueta abierta
        clapper: (g, x, y) => {
            g.fillStyle(0x16181c); g.fillRect(x + 4, y + 60, 32, 22); g.lineStyle(2, HAT_K); g.strokeRect(x + 4, y + 60, 32, 22);
            g.fillStyle(0xefe3c8); [0, 1, 2].forEach(i => g.fillRect(x + 8, y + 66 + i * 5, 24, 1.5));
            const bar = [{ x: x + 4, y: y + 60 }, { x: x + 36, y: y + 50 }, { x: x + 37, y: y + 56 }, { x: x + 5, y: y + 66 }];
            g.fillStyle(0xefe3c8); g.fillPoints(bar, true); g.lineStyle(2, HAT_K); g.strokePoints(bar, true);
            g.fillStyle(0x16181c);
            [0, 1, 2].forEach(i => g.fillPoints([{ x: x + 10 + i * 9, y: y + 58 - i * 3 }, { x: x + 15 + i * 9, y: y + 56.5 - i * 3 }, { x: x + 13 + i * 9, y: y + 62.5 - i * 3 }, { x: x + 8 + i * 9, y: y + 64 - i * 3 }], true));
        },
        // Reflector dorado
        reflector: (g, x, y) => {
            g.fillStyle(0xd8a83a); g.fillCircle(x + 34, y + 66, 15); g.lineStyle(3, 0xd8dce0); g.strokeCircle(x + 34, y + 66, 15);
            g.lineStyle(1.5, HAT_K); g.strokeCircle(x + 34, y + 66, 17);
            g.fillStyle(0xfff2a0, 0.7); g.fillEllipse(x + 29, y + 60, 10, 6);
        },
        // Tabla con el plan de rodaje
        clipboard: (g, x, y) => {
            g.fillStyle(0x8a5a30); g.fillRect(x + 14, y + 56, 20, 26); g.lineStyle(2, HAT_K); g.strokeRect(x + 14, y + 56, 20, 26);
            g.fillStyle(0xf4f0e4); g.fillRect(x + 17, y + 60, 14, 19);
            g.fillStyle(0x6a6a72); [0, 1, 2, 3].forEach(i => g.fillRect(x + 19, y + 64 + i * 4, 10 - (i % 2) * 3, 1.5));
            g.fillStyle(0x9aa2aa); g.fillRect(x + 20, y + 54, 8, 4); g.lineStyle(1, HAT_K); g.strokeRect(x + 20, y + 54, 8, 4);
        },
        // Cámara de fotos colgada del cuello (scouting de locaciones)
        photo: (g, x, y) => {
            g.lineStyle(2, 0x16181c); g.lineBetween(x - 11, y + 40, x - 6, y + 58); g.lineBetween(x + 11, y + 40, x + 6, y + 58);
            g.fillStyle(0x2a2d33); g.fillRoundedRect(x - 12, y + 56, 24, 15, 3); g.lineStyle(2, HAT_K); g.strokeRoundedRect(x - 12, y + 56, 24, 15, 3);
            g.fillStyle(0x16181c); g.fillCircle(x, y + 64, 5.5); g.lineStyle(1.5, 0x9aa2aa); g.strokeCircle(x, y + 64, 5.5);
            g.fillStyle(0xefe3c8); g.fillRect(x + 6, y + 58, 4, 2);
        },
        walkie: (g, x, y) => {
            g.lineStyle(2, HAT_K); g.lineBetween(x + 32, y + 58, x + 32, y + 44);
            g.fillStyle(0x16181c); g.fillRoundedRect(x + 26, y + 56, 12, 22, 2); g.lineStyle(2, HAT_K); g.strokeRoundedRect(x + 26, y + 56, 12, 22, 2);
            g.fillStyle(0x7dff4a); g.fillRect(x + 29, y + 59, 3, 2); g.fillStyle(0x3a3d44); g.fillRect(x + 28, y + 64, 8, 9);
        },
        // Paleta de maquillaje y brocha
        palette: (g, x, y) => {
            g.fillStyle(0x2a2d33); g.fillRoundedRect(x + 12, y + 62, 26, 14, 3); g.lineStyle(2, HAT_K); g.strokeRoundedRect(x + 12, y + 62, 26, 14, 3);
            [[17, 0xd8a080], [23, 0xc2172f], [29, 0x8a5a3a], [34, 0xf4d0c0]].forEach(([dx, c]) => { g.fillStyle(c); g.fillCircle(x + dx, y + 69, 2.5); });
            g.lineStyle(3, HAT_K); g.lineBetween(x + 38, y + 58, x + 46, y + 46); g.lineStyle(1.5, 0xd8c8a0); g.lineBetween(x + 38, y + 58, x + 46, y + 46);
            g.fillStyle(0x16181c); g.fillEllipse(x + 47, y + 44, 4, 6);
        },
        // Credencial del rodaje
        badge: (g, x, y) => {
            g.lineStyle(1.5, 0xc2172f); g.lineBetween(x - 9, y + 40, x - 2, y + 56); g.lineBetween(x + 9, y + 40, x + 2, y + 56);
            g.fillStyle(0xf4f0e4); g.fillRect(x - 6, y + 56, 12, 15); g.lineStyle(1.5, HAT_K); g.strokeRect(x - 6, y + 56, 12, 15);
            g.fillStyle(0xc2172f); g.fillRect(x - 5, y + 57, 10, 4);
            g.fillStyle(0x6a6a72); g.fillRect(x - 4, y + 64, 8, 1.5); g.fillRect(x - 4, y + 67, 5, 1.5);
        },
        // Sangre falsa de maquillaje (el actor del corto)
        fakeBlood: (g, x, y) => {
            g.fillStyle(0xc2172f, 0.9);
            g.fillCircle(x - 9, y + 20, 3); g.fillRect(x - 10, y + 20, 2, 11); g.fillCircle(x - 9, y + 31, 1.6);
            g.fillRect(x + 7, y + 14, 2, 8); g.fillCircle(x + 8, y + 22, 1.4);
        }
    };
    const crew = (base, key, props) => {
        const { rows, pal } = CHAR_MAPS[base];
        const top = rows.findIndex(r => /[^.]/.test(r));
        let sx = 0, n = 0;
        for (let y = top; y < top + 8; y++) [...rows[y]].forEach((ch, x) => { if (ch !== '.') { sx += x; n++; } });
        pixelMap(key, rows, pal, g => props.forEach(p => CREW_PROPS[p](g, (sx / n + 0.5) * 2, HAT_PAD + top * 2)), HAT_PAD);
    };
    crew('victimE', 'crewSound', ['boom', 'badge']);        // sonidista (ya trae audífonos)
    crew('victimC', 'crewCamera', ['cam', 'badge']);        // camarógrafo
    crew('victimI', 'crewDirector', ['beret', 'megaphone']); // director
    crew('victimG', 'crewClapper', ['clapper']);            // claquetista
    crew('victimD', 'crewGaffer', ['reflector', 'badge']);  // luminotécnico
    crew('victimB', 'crewActor', ['fakeBlood']);            // actor con sangre falsa
    crew('victimF', 'crewScout', ['photo']);                // buscadora de locaciones
    crew('victimA', 'crewMakeup', ['palette', 'badge']);    // maquilladora
    crew('victimH', 'crewProducer', ['walkie', 'badge']);   // productora

    // ---------- Escenario: local de comida rápida con baño sucio ----------
    const OLF = 0x140a0c;
    // Piso de damero de diner, gastado
    // Cada casilla del tablero es UNA baldosa (con su junta), para que se lea bien la cuadrícula
    const tile = (g, base, grout) => {
        g.fillStyle(grout); g.fillRect(0, 0, T, T);
        g.fillStyle(base); g.fillRect(3, 3, T - 6, T - 6);
        g.fillStyle(0xffffff, 0.06); g.fillRect(3, 3, T - 6, 3);
        g.fillStyle(0x000000, 0.18); g.fillRect(3, T - 6, T - 6, 3);
    };
    // Piso de diner: damero de una baldosa por casilla, gastado
    const diner = (key, base, spots) => mk(key, T, T, g => {
        tile(g, base, 0x140a0c);
        g.fillStyle(0x2a1a10, 0.3); spots.forEach(([x, y, r]) => g.fillCircle(x, y, r));
    });
    diner('ffFloorA', 0x2a0a0e, [[44, 20, 7], [16, 48, 4]]);
    diner('ffFloorB', 0x37322a, [[20, 42, 6], [48, 16, 3], [42, 50, 3]]);
    // Piso de cocina: una plancha metálica por casilla
    mk('ffKitchen', T, T, g => {
        tile(g, 0x262a30, 0x0e1012);
        g.lineStyle(2, 0x363c44);
        for (let y = 10; y < T - 6; y += 12) for (let x = (y / 12) % 2 ? 8 : 14; x < T - 10; x += 12) g.lineBetween(x, y + 3, x + 5, y - 2);
        g.fillStyle(0x6a4a14, 0.25); g.fillEllipse(40, 44, 22, 12);
        g.fillStyle(0x9aa2aa); [[7, 7], [T - 7, 7], [7, T - 7], [T - 7, T - 7]].forEach(([x, y]) => g.fillCircle(x, y, 1.5));
    });
    // Piso de baño: una baldosa grande por casilla, con mugre y grietas
    const bath = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x14170f);
        g.fillStyle(0x4a3a12, 0.35); g.fillEllipse(22 + seed * 6, 40 - seed * 4, 24, 12); g.fillCircle(46 - seed * 4, 18 + seed * 5, 4);
        g.lineStyle(1, 0x1e221a, 0.8); g.lineBetween(30, 8 + seed * 3, 38, 22); g.lineBetween(38, 22, 34, 32);
    });
    bath('bathFloorA', 0x343b2e, 0); bath('bathFloorB', 0x2a3025, 3);

    // Pared de baño: azulejos manchados, grieta y grafiti
    const bathWall = (g) => {
        g.fillStyle(0x2a2d26); g.fillRect(0, 0, T, T);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
            g.fillStyle((i + j) % 3 ? 0xb4baa9 : 0xa6ad9a); g.fillRect(i * 16 + 1, j * 16 + 1, 14, 14);
        }
        g.fillStyle(0x5a4a1a, 0.18); g.fillRect(0, 44, T, 20);
        g.fillStyle(0x5a4a1a, 0.25); g.fillRect(6, 24, 6, 20); g.fillRect(44, 30, 4, 14);
        g.lineStyle(2, 0x1a1c16); g.lineBetween(8, 0, 16, 14); g.lineBetween(16, 14, 12, 26); g.lineBetween(12, 26, 22, 38);
        g.fillStyle(0x000000, 0.35); g.fillRect(0, T - 6, T, 6);
        g.lineStyle(2, OLF); g.strokeRect(1, 1, T - 2, T - 2);
    };
    mk('bathWall', T, T, g => bathWall(g));
    // Inodoro sucio contra la pared inferior
    mk('bathToilet', T, T, g => {
        g.fillStyle(0x000000, 0.3); g.fillEllipse(32, 34, 46, 44);
        g.fillStyle(0xd2d2c2); g.fillRoundedRect(12, 46, 40, 16, 4); g.lineStyle(3, OLF); g.strokeRoundedRect(12, 46, 40, 16, 4);
        g.fillStyle(0xd2d2c2); g.fillEllipse(32, 28, 34, 40); g.lineStyle(3, OLF); g.strokeEllipse(32, 28, 34, 40);
        g.fillStyle(0xb8b8a6); g.fillEllipse(32, 28, 26, 32);
        g.fillStyle(0x6a6a34); g.fillEllipse(32, 26, 18, 22);
        g.fillStyle(0x4a3a12, 0.6); g.fillEllipse(30, 30, 10, 8); g.fillCircle(42, 16, 3); g.fillCircle(20, 40, 2.5);
        g.fillStyle(0x8a8a5a, 0.6); g.fillRect(16, 50, 32, 3);
        g.fillStyle(0xffffff, 0.6); g.fillRect(16, 48, 10, 2);
    });
    // Lavamanos roto con grifo goteando
    mk('bathSink', T, T, g => {
        g.fillStyle(0x4a4d44); g.fillRect(4, 20, 56, 42); g.lineStyle(3, OLF); g.strokeRect(4, 20, 56, 42);
        g.fillStyle(0xcfd2c4); g.fillEllipse(32, 38, 38, 24); g.lineStyle(3, OLF); g.strokeEllipse(32, 38, 38, 24);
        g.fillStyle(0x7a8070); g.fillEllipse(32, 40, 26, 14);
        g.fillStyle(0x4a3a12, 0.6); g.fillCircle(32, 40, 3); g.fillEllipse(24, 36, 8, 4);
        g.fillStyle(0x9aa2aa); g.fillRect(29, 50, 6, 10); g.fillCircle(32, 50, 4); g.lineStyle(2, OLF); g.strokeRect(29, 50, 6, 10);
        g.fillStyle(0x7fc8ff, 0.8); g.fillCircle(32, 45, 2);
        g.lineStyle(2, 0x1a1c16); g.lineBetween(46, 22, 52, 34); g.lineBetween(52, 34, 48, 44);
        g.fillStyle(0x0d0d0d); g.fillEllipse(12, 28, 5, 3);
    });
    // Máquina de refrescos contra la pared superior
    mk('ffSoda', T, T, g => {
        g.fillStyle(0x000000, 0.3); g.fillRect(8, 8, 52, 54);
        g.fillStyle(0x23262e); g.fillRect(6, 2, 52, 52); g.lineStyle(3, OLF); g.strokeRect(6, 2, 52, 52);
        g.fillStyle(0xb3123a); g.fillRect(10, 6, 44, 18);
        g.lineStyle(3, 0xf0e6e6); g.beginPath(); g.moveTo(14, 18); g.lineTo(22, 12); g.lineTo(32, 18); g.lineTo(42, 12); g.lineTo(50, 18); g.strokePath();
        g.fillStyle(0x9aa2aa); [18, 32, 46].forEach(x => g.fillRect(x - 3, 28, 6, 8));
        g.fillStyle(0x121418); g.fillRect(10, 40, 44, 10);
        g.lineStyle(1, 0x5a626c); for (let x = 12; x < 54; x += 5) g.lineBetween(x, 41, x, 49);
        g.fillStyle(0x3a1a08, 0.7); g.fillEllipse(30, 58, 22, 7);
    });
    // Freidora con aceite viejo
    mk('ffFryer', T, T, g => {
        g.fillStyle(0xff2a1a, 0.35); g.fillRoundedRect(0, 0, T, T, 8);
        g.fillStyle(0x000000, 0.4); g.fillRect(7, 9, 54, 54);
        g.fillStyle(0xb8c2cc); g.fillRect(4, 4, 56, 56);
        g.fillStyle(0xe6edf2); g.fillRect(4, 4, 56, 5);
        g.lineStyle(3, OLF); g.strokeRect(4, 4, 56, 56);
        [[9, 11], [34, 11]].forEach(([x, y]) => {
            g.fillStyle(0x1a1c20); g.fillRect(x, y, 21, 30);
            g.fillStyle(0xc2410c); g.fillRect(x + 2, y + 2, 17, 26);
            g.fillStyle(0xff6a1a); g.fillRect(x + 4, y + 5, 13, 18);
            g.fillStyle(0xffb38a); [[6, 8], [12, 15], [8, 21], [14, 6]].forEach(([dx, dy]) => g.fillCircle(x + dx, y + dy, 1.8));
            g.lineStyle(2, OLF); g.strokeRect(x, y, 21, 30);
        });
        for (let i = 0; i < 7; i++) { g.fillStyle(i % 2 ? 0x0d0d0d : 0xff1f3d); g.fillRect(6 + i * 7.7, 45, 7.7, 7); }
        g.lineStyle(2, OLF); g.strokeRect(6, 45, 52, 7);
        g.fillStyle(0x1a1a1a); g.fillRect(16, 53, 8, 6); g.fillRect(41, 53, 8, 6);
        g.fillStyle(0xffffff, 0.5); g.fillCircle(18, 6, 4); g.fillCircle(24, 3, 3); g.fillCircle(44, 5, 4); g.fillCircle(50, 2, 2.5);
    });
    // Mostrador del local (con o sin caja registradora)
    const counter = (g) => {
        g.fillStyle(0x000000, 0.3); g.fillRect(6, 8, 56, 56);
        g.fillStyle(0x9aa2aa); g.fillRect(2, 2, 60, 60);
        g.fillStyle(0x7a141c); g.fillRect(6, 6, 52, 52);
        g.fillStyle(0xffffff, 0.08); g.fillRect(6, 6, 52, 6);
        g.lineStyle(3, OLF); g.strokeRect(2, 2, 60, 60);
    };
    mk('ffCounter', T, T, g => {
        counter(g);
        g.fillStyle(0x5a3a22); g.fillRect(12, 14, 26, 20); g.lineStyle(2, OLF); g.strokeRect(12, 14, 26, 20);
        g.fillStyle(0xd8d0c0); g.fillRect(16, 18, 12, 8);
        g.fillStyle(0x9aa2aa); g.fillRect(42, 14, 10, 14); g.lineStyle(2, OLF); g.strokeRect(42, 14, 10, 14);
        g.fillStyle(0xc2172f); g.fillRoundedRect(42, 36, 8, 16, 3); g.fillStyle(0xf0f0f0); g.fillRect(44, 33, 4, 4);
        g.fillStyle(0x2a1208, 0.5); g.fillEllipse(24, 46, 16, 6);
    });
    mk('ffRegister', T, T, g => {
        counter(g);
        g.fillStyle(0x3a3f46); g.fillRect(14, 12, 36, 30); g.lineStyle(2, OLF); g.strokeRect(14, 12, 36, 30);
        g.fillStyle(0x2f7a44); g.fillRect(18, 15, 28, 9);
        g.fillStyle(0x9aa2aa); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.fillRect(19 + i * 7, 28 + j * 6, 5, 4);
        g.fillStyle(0xe8e2d4); g.fillRect(40, 42, 8, 14);
    });
    // Mesa con sillas, bandeja y comida abandonada
    mk('ffTable', T, T, g => {
        g.fillStyle(0x7a141c); g.fillRoundedRect(18, 0, 28, 12, 4); g.fillRoundedRect(18, 52, 28, 12, 4);
        g.lineStyle(2, OLF); g.strokeRoundedRect(18, 0, 28, 12, 4); g.strokeRoundedRect(18, 52, 28, 12, 4);
        g.fillStyle(0x000000, 0.35); g.fillCircle(34, 35, 21);
        g.fillStyle(0xcfc8b8); g.fillCircle(32, 32, 21); g.lineStyle(3, OLF); g.strokeCircle(32, 32, 21);
        g.fillStyle(0x8a2a1a); g.fillRect(20, 22, 24, 18);
        g.fillStyle(0xa8682a); g.fillCircle(27, 30, 6); g.fillStyle(0x4a2410); g.fillRect(21, 30, 12, 2);
        g.fillStyle(0xb3123a); g.fillRect(35, 26, 8, 10);
        g.fillStyle(0xd8b46a); [36, 38, 40, 42].forEach(x => g.fillRect(x, 22, 1.5, 5));
        g.fillStyle(0x2a1208, 0.4); g.fillEllipse(40, 44, 10, 4);
    });
    // Basurero desbordado con moscas
    mk('ffTrash', T, T, g => {
        g.fillStyle(0x3a2a10, 0.45); g.fillEllipse(34, 56, 50, 14);
        g.fillStyle(0x30353c); g.fillRoundedRect(12, 10, 40, 46, 5); g.lineStyle(3, OLF); g.strokeRoundedRect(12, 10, 40, 46, 5);
        g.fillStyle(0x23262e); g.fillRect(16, 14, 32, 10); g.fillStyle(0x0a0a0a); g.fillRect(20, 18, 24, 3);
        g.fillStyle(0xe8e2d4); g.fillRect(14, 4, 9, 11); g.fillStyle(0xb3123a); g.fillRect(14, 7, 9, 3);
        g.fillStyle(0x8a5a2a); g.fillRect(36, 2, 12, 9);
        g.fillStyle(0xd8d0c0); g.fillTriangle(24, 8, 34, 2, 32, 12);
        g.fillStyle(0xb3123a); g.fillRect(50, 46, 8, 10); g.fillStyle(0xe8e2d4); g.fillRect(50, 44, 8, 3);
        g.fillStyle(0x000000); [[8, 10], [56, 20], [30, 0], [4, 30]].forEach(([x, y]) => g.fillCircle(x, y, 1.6));
    });
    // Sillón de reservado con el tapiz rasgado
    mk('ffBooth', T, T, g => {
        g.fillStyle(0x000000, 0.3); g.fillRect(10, 2, 54, 62);
        g.fillStyle(0x4a0a12); g.fillRect(44, 0, 18, T); g.lineStyle(3, OLF); g.strokeRect(44, 0, 18, T);
        g.fillStyle(0x8e1622); g.fillRect(8, 2, 38, 60); g.lineStyle(3, OLF); g.strokeRect(8, 2, 38, 60);
        g.lineStyle(2, 0x5a0a12); g.lineBetween(10, 22, 44, 22); g.lineBetween(10, 42, 44, 42);
        g.fillStyle(0xd8cfae); g.fillEllipse(24, 32, 14, 8); g.lineStyle(2, OLF); g.strokeEllipse(24, 32, 14, 8);
        g.fillStyle(0x8a8a8a, 0.9); g.fillRect(30, 48, 12, 5);
        g.fillStyle(0xffffff, 0.08); g.fillRect(10, 4, 34, 4);
    });
    // Balde con trapeador y letrero rojo de piso mojado
    mk('ffMop', T, T, g => {
        g.fillStyle(0x000000, 0.35); g.fillEllipse(30, 50, 44, 18);
        g.fillStyle(0x2f5a8a); g.fillRoundedRect(8, 28, 34, 28, 5); g.lineStyle(3, OLF); g.strokeRoundedRect(8, 28, 34, 28, 5);
        g.fillStyle(0x3a4a34); g.fillEllipse(25, 32, 28, 9);
        g.fillStyle(0x5a6a72); g.fillRect(12, 22, 26, 7); g.lineStyle(2, OLF); g.strokeRect(12, 22, 26, 7);
        g.fillStyle(0xd8cfae); g.fillEllipse(27, 34, 14, 7);
        g.lineStyle(4, 0x7a5232); g.lineBetween(27, 34, 18, 4);
        g.fillStyle(0xc2172f); g.fillTriangle(40, 58, 60, 58, 50, 20); g.lineStyle(3, OLF); g.strokeTriangle(40, 58, 60, 58, 50, 20);
        g.fillStyle(0xf0f0f0); g.fillCircle(50, 36, 2.5); g.fillRect(49, 39, 2, 8); g.lineStyle(2, 0xf0f0f0); g.lineBetween(50, 47, 46, 53);
        g.fillRect(44, 52, 12, 2);
    });
    // Estación de aderezos: servilletas, popotes y bombas de salsa
    mk('ffCondiments', T, T, g => {
        g.fillStyle(0x000000, 0.35); g.fillRect(6, 10, 56, 54);
        g.fillStyle(0x9aa2aa); g.fillRect(3, 4, 58, 56); g.fillStyle(0x7a141c); g.fillRect(7, 8, 50, 48);
        g.lineStyle(3, OLF); g.strokeRect(3, 4, 58, 56);
        g.fillStyle(0xd8d0c0); g.fillRect(11, 12, 14, 18); g.lineStyle(2, OLF); g.strokeRect(11, 12, 14, 18);
        g.fillStyle(0xf0f0f0); g.fillRect(13, 14, 10, 4);
        g.fillStyle(0xb8c2cc); g.fillRect(30, 12, 10, 18); g.lineStyle(2, OLF); g.strokeRect(30, 12, 10, 18);
        g.lineStyle(2, 0xc2172f); [32, 35, 38].forEach(x => g.lineBetween(x, 12, x - 1, 4));
        [[47, 0xc2172f], [47, 0xf0f0f0]].forEach(([x, c], i) => {
            const y = 14 + i * 20;
            g.fillStyle(c); g.fillRoundedRect(x - 6, y, 12, 16, 3); g.lineStyle(2, OLF); g.strokeRoundedRect(x - 6, y, 12, 16, 3);
            g.fillStyle(0x23262e); g.fillRect(x - 2, y - 4, 4, 5);
        });
        g.fillStyle(0x0d0d0d); g.fillRect(12, 40, 22, 10); g.fillStyle(0x2a1208, 0.6); g.fillEllipse(24, 52, 14, 4);
    });
    // ---------- Escenario: Parque El Arbolito de noche, con el carrito de salchipapas ----------
    // Pasto oscuro, una mata por casilla
    const grass = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x0a1008);
        g.lineStyle(2, 0x2c4224);
        for (let i = 0; i < 9; i++) {
            const x = 8 + ((i * 23 + seed * 11) % 48), y = 10 + ((i * 37 + seed * 7) % 44);
            g.lineBetween(x, y, x - 2, y - 5); g.lineBetween(x + 3, y, x + 4, y - 4);
        }
    });
    grass('parkGrassA', 0x182414, 0); grass('parkGrassB', 0x1d2b18, 5);
    // Losa de concreto donde se estaciona el food truck
    const slab = (key, base) => mk(key, T, T, g => {
        tile(g, base, 0x0c0c0e);
        g.lineStyle(1, 0x0c0c0e, 0.8); g.lineBetween(14, 50, 26, 40); g.lineBetween(26, 40, 24, 30);
        g.fillStyle(0x000000, 0.25); g.fillEllipse(44, 18, 14, 8);
    });
    slab('parkSlabA', 0x2a2a2e); slab('parkSlabB', 0x242428);

    // Carrito de salchipapas (food truck convertido de la imagen de referencia, ocupa 2 casillas)
    const TRUCK_MAP = [
        '.............................................................................BBA............................................',
        '...................................................................B..BJMMJAGYYMF...........................................',
        '.............................................................BC...CMICBYWYYIGZYYDA..........................................',
        '.........................................CCCCC.......BBBB...CMYGBAGYYSJSZWWYJZWYF...........................................',
        '...........ADGIGIGFDDDDDDDDDDDDDDDDDDGGGGGGGGGFFFFFCIYYYYMFDSYWYJCSWYYSGZZZWYWZYFCGCAAAAAA..................................',
        '..........BGIGFEHKLPPPPPPPPPPPPPPPPPOLKKKKKKKEDDDDDMZYYWYYYIIYZZYSYZZYJGZWZWZWWYFCGGGGGGGIGDDDDDDDDDC.......................',
        '.........CIIFHLPRVVVVVVVVVVWWWWWWWVPPPPPRKKKKJGKNHIZWWZZWZYMGGYZWWWWWLGIZZZZZZZYDBEEEEEEEEFFFFFFFFGGGGFFFGFBBB..............',
        '........AGIGHOOOOOOOOOOOOOOQRRRRRLKJMMMJHFYZWWJHPCYZZZYIYZZWJIFMZZZZWCIFSZZMMZYYFKRRRRRRPNKKKKKKKKHCDCDDDGGGGGDDCA..........',
        '.......ACIGENQQQQQQQQOOOOOOOOOOOKIYYYYYYSISZZYMENCYZWZJGGZZWJIIGMWWWJGIGSZZMFWYSFKRVVVVVVVRRVVVVVRPNLLLLLHEEEFFGGGBB........',
        '.......AIGDLWWWWWWWWWVVVVVVVVRRLGYYZZZZZMGIZZWSFLCYZZZSGJZZWJIIIFJZYGIIIJMJGBDDDCKOOOOOOOOOOQQQQPPQQQQQQQQPONKKECGIGC.......',
        '......AGIFHWWWWWWWWWWWWWWWWWWWVFSZZZSGISFIGZZZWIHDGZZZYYWZZYGIIIIFGFJMMMJMIBKHHHKNOOOQQQQQOOOOOOOOOOOOOOOOOOOOONLHDGGD......',
        '......AGGENQQQQQQQQQQRRRRRRRRQNCSZZZFGGFIIIMZZYYYSMIYZZZWZZJGIIIMYGFYYYWWYMEPPPPRVVVVVVVVVRPPPPRRVVVRRRRRRRRRRQOONKCGGC.....',
        '......GIFKOOOOOOOOOOOOOOOOOOOONCSZYZJIIIJIIJZZZYYYYGFJYYYMGIJMYWYYMFYWZYLLIEPVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVLEGGA....',
        '.....CIGDPVVVVVVVVRQQQQQQQQQQQNCMZZZYMJSYSJGYZZZZZYGIGGIMIIGZYWZWMGCYZWYYMDKOQQQQQQQQQQQQQQQQQQQPPOPVVVVVVVVVVVVVVVVLEGF....',
        '....ADIFKWWWWWWWWWWWWWWWWWWWWWVHFMZZZWWYZYYFJMJGBCFGISZWYYJFMZZWMMSDYWZWYYDKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOQOHGGA...',
        '....BIGCNRRRRRRRRRRRRWWWWWWWWWVNEFMYZZZZWSGMYYYYYJIIGSZWZWYIGWZWYYWJYZZMGGDKVVVVVVRRRRRRRRRRRRRRRRPPOOPPQQOOOOOOOOOOOLBGFA..',
        '....CIFHOOOOOOOOOOOOOOOOOOOOOOOOLEDFJJJJGDMWWZZZYIIIJWZZYZYMDMZWZYJCYZWYYYIKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVPBGGA..',
        '...AIGDLRRVQQQQQQQQQQQQQQQQOOOOOONKECCCDCJZZZYIMJGIIJZWZJYZYMDYZWSFDYWZZZWIKOOOOOOOOPRRRRRRRRRRRRRRRRRRRRRRRVVVVVVVVVVLCGD..',
        '...BIFHPWWWWWWWWWWWWWWWWWWVVVVVVVRRPLLLLCMZZZIGGGIIIMZZZWWZZYMIYZWGFFFGFFFCKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOPPPPPPPPPPNCGF..',
        '..AGIFLRRRRRRVWWWWWWWWWWWWWWWWWWWWWWVVWVCMZYZJIIMMIFZZZYHDJWWSIMJGBKHHHHHHKNRVVVVRPPPPPPPPPPPPPPPQOOOOOOOOOOOOOOOOOOOONEFFA.',
        '..BGGDLOOOOOOOQQQQQQQQQQQQQQORRRRRRRRRRPDGYZZYYYYYSGZWZMDEDMGDEDDHLPPPPPPPPVVVVVVVVVVVVVVVVVVVVVVVRRRRRRRRRRRRRRRRRRRPPLDGC.',
        '..FIGHOQRRQOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKFIYZZWWZWMGMMMFELECEKLKLNOOOQQQQPPPPPPPPPPPPPVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVLDGC.',
        '.AFGFKVVVVVVVVVVVVVVVVVVVRQQQQQQQQQQQQQQPKFFJYYYSICECDDENONNNOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOPPPPPPPPPPPPPPPPPPPLEGC.',
        '.CIGDLVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVRLDDCBCCEKPLKLNRVVVVVVVRRRRRRRRRRRRRRRQQQQOQPQPQQQOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKDGB',
        '.DIGEOOOOOOOOOPRRRRRRRRRRRRRRRRRRRVVVVVVVVVRNLLHHKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLPVVVVVVVVVVRRRRRRRRRRRRRRRRPPPPPPPKDGB',
        'AFIGEOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOCGFFFFDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCLVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVLDGB',
        'BIGDKVVVVVRQQQQQQQQQQQQQQQQLLLLLLLLLLLLLLLOOOOODFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBLOOOOOOPPPPPPPPRRRRRRPPPPPPPPRVVVVLDGB',
        'BIGCNVVWWVPVWVPPPPPPPPVVVPVISSSSSSSSSSSSSINRRRRDCDIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJDBBBLOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKDGB',
        'CLLEITUXTMDSUUSIDFDFISUXSCMGSMSSSSSSSSSMMJSYLLLCCISTTTTTTTSSSSSSSSSSSSSSSSSSSSSSSSGFCCNRRRRRRRRRRPPPPPPPPPPPPPPPPPPPPPPOKFGB',
        'EVQKSUTJFFFFGJUUTJJUUUJIDFDFSTXXXXXXXXXUSIMTTMICCISTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIDCGHIMTXXMJHHHHHHJSXXMJHHHHHHJSXXMJHDEHB',
        'ERQKSMDDFFFFFFDJXXXXJDDFFFDFSTXTUUUTUXXUSICDMSTFDISTTTTTTTTTTTTTTTTUUUTTTTTTTTTTTTIIDCDMTXXXXXUSFDCJSXXXXXUSGCDJSXXXXXUSBLQE',
        'EVQKMUXSJFFFJMXUTGGTUXMJFFDFSTXUUUUXXXXUSJCDJSUGCITTUUUUUUUUUUUUUUTTTTTTTTTTTTTTTTIICBSUXXXXXXXXTIMUXXXXXXXXTIMUXXXXXXXXJLQE',
        'EVQKBGMTXSMTUUMIDFDDIMTUSIMGSTXUUUUXXXUUSJJTXSIBDISTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIDCCIMXXXXXSJDDDGMUXXXXTMFCCIMUXXXXTJALQE',
        'ERQKCDFJSXXXSJDDFFFFFFGMXXXISTXXXUXXXUXUSISJDDDCDISTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIDCCDDFMTSFCDDDDDCDJTTGDDDDDDCDITTIDCBLQE',
        'ERQKDSUXSJDJUXTJDFDDJTXUMFJGMTXUXXXXXXXUSISTICDCDISTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIDCCDDCJSSCDDDDDDDDISSFDDDDDDDDGSSFCCBLQE',
        'ERQKSUSGFDDFFGTTUMMUTTIFFFDFSTXUUUUXXXXUSIGTUUJCDITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIGDCCIMXXXXXSJDCDGJUXXXXTJFDDGJUXXXXTJALQE',
        'ERQKJMDDDFDDDFDMXUXXMCDDFFDFSTXXXXXXXXUUSICDIMTGDITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIGCCSUXXXXXXXXTIMUXXXXXXXXTIMUXXXXXXXTENQE',
        'EQQKGUUSIDDDISUUSGGSTUMIDDDFMTXTTTUXXUXUSICIMUUFDISTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIGDCGMUXXXXXUTJFGMUXXXXXXTIFGMTXXXXXXSKQK.',
        'CLQOBFJSXTSTXSJDFFFDDMSXTMSGMTXXXXXXXXXUSIMXTMFCDITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIGDCCCCMTXUMGDDDDDCJTXXSICDDDCCJTXXSJBKQK.',
        '.KRQBDGJTXTUSJDDFFFFFDISXTXISTXXXXXXXXXUSISMGDDCDITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIGDCCCDCIMJCDDDDDDDDGMMDDDDDDDDCFMJFCBKQK.',
        '.KRQCIUXSIDITXSJDFFDJSXTMDIGSTXXXXXXXXXUMIMXTMCCFITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIGDCCCGSUXXSJCDDDCCSTXXSMCDDDDCSTXXTJBKQK.',
        '.HPQNIMFDDDDFGSTUMMUTSIFFFDDSMSSSSSSSSSSSICGMTTDCCIMSSSSSSSSSSSSSSSSSSSSSSSSSSSSMMGDCBITXXXXXXXUMGISUXXXXXXUMGISUXXXXXXHNNC.',
        '..LQNBFFFFFFFFGSXXXXMDDFFFDCIIIIIIIIIIIIIDCDFMUFIMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMJGJTXXXXXXXXMGJTXXXXXXXXMGITXXXXXXXHOL..',
        '..LQOESSJDFFJTXTMGFMTUSJDDFFJSSJGCJMTJICCDIMUTJCJMSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMJBDITUXXTMFCDDDFSUXXTMGDDCDFSTXXTIKQL..',
        '..KQQLITXTMTXSMDFFFFDJSUSJSUUMIDDFDFMTUTMTUTJDDBDGGGGGGGGGGGFFGGGGGGGGGGGGGGGGGGGGGGGFBDDCIMJCDDDDDDDCIMMFCDDDDDDCGMMFBNOH..',
        '..ANQNEFGTTSFFFFFFFFFFFFMTTIFDFFFFFFFFFTTSFFDDDCBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCCCOOA..',
        '...LQQKCDDDDFFFFFFFFFFFFFDDFFFFFFFFFFFFDDDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCHQNA..',
        '...BRQKCDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDDDDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCNQH...',
        '...ALQOHDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCOQH...',
        '....EQQKCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKQLC...',
        '....BKQQEDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDDDCEHHHHHHHHHHHHHHHHHDCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDANQK....',
        '.....ENQLCDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFCELOQQQQQQQQQQQQQQQQQNKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCKONH....',
        '......KRQHCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDDDLOQNNEEEEEEEEEEEEEEHLOQLDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCBNOKA....',
        '......ENQOEDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDENQNHAABBBBBBBBBBBBBBBAENQNCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCHOOA.....',
        '.......EOQPBFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCHPQLABBBAAAAAAAAAAAAABBBBENQKCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDLOK......',
        '.......AHQQLEDFFFFFFFFFDCCCCCCCCCCCCCCCCCCCKOQLBBBAABCCCCCCCBCCCBABCBAKQOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKONE......',
        '........AKOQNHCCCCCCCCCHLLLLLLLLLLLLLLLLLLLOQLCBBACCCCCCCCCCCCCCCCBBCCANQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQOOQQQQQOOH.......',
        '........AAHNQQQQQQQQQQOQQQQQQQQQQQQQQQQQQQQQNEBBBCCCCCCCCCCCCCCCCCCBBBAKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLHB.......',
        '........ACACKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKEAABCCCCCCCCCCCCCCCCCCCCBBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAA........',
        '........AFBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBBBBCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAADDCCCA........',
        '..............G.............................................................................................................',
        '..............IGG...........................................................................................................'
    ];
    const TRUCK_PAL = [
        0x050405, 0x0b080b, 0x0f0d0f, 0x141314, 0x2c180f, 0x1a1919, 0x262422, 0x402214,
        0x34322e, 0x49453b, 0x612f1b, 0x87462a, 0x5f5a4d, 0xa9522f, 0xcb5c36, 0xc66b41,
        0xd36b3c, 0xd07848, 0x747065, 0x91908a, 0xaaa598, 0xd28653, 0xd49856, 0xc6c1b1,
        0xad9053, 0xdab663
    ];
    mk('foodTruck', 128, 64, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(64, 60, 124, 10);
        TRUCK_MAP.forEach((row, y) => [...row].forEach((ch, x) => {
            if (ch === '.') return;
            g.fillStyle(TRUCK_PAL[PAL_KEYS.indexOf(ch)]); g.fillRect(x + 2, y + 1, 1, 1);
        }));
    });

    // Columpios: viga vertical que cruza 2 casillas, con un asiento en cada una
    const swing = (key, top) => mk(key, T, T, g => {
        g.fillStyle(0x000000, 0.35); g.fillRect(28, 0, 12, T);
        if (top) { g.fillStyle(0x2f5a8a); g.fillTriangle(12, 14, 52, 14, 32, 2); g.lineStyle(3, OLF); g.strokeTriangle(12, 14, 52, 14, 32, 2); }
        else { g.fillStyle(0x2f5a8a); g.fillTriangle(12, 50, 52, 50, 32, 62); g.lineStyle(3, OLF); g.strokeTriangle(12, 50, 52, 50, 32, 62); }
        g.fillStyle(0xc2172f); g.fillRect(28, top ? 6 : 0, 8, top ? T - 6 : T - 6); g.lineStyle(2, OLF); g.strokeRect(28, top ? 6 : 0, 8, top ? T - 6 : T - 6);
        const sy = top ? 38 : 22;
        g.lineStyle(2, 0x9aa2aa); g.lineBetween(36, sy - 8, 46, sy - 2); g.lineBetween(36, sy + 8, 46, sy + 2);
        g.fillStyle(0x1a1a1a); g.fillRoundedRect(44, sy - 7, 8, 14, 2); g.lineStyle(2, OLF); g.strokeRoundedRect(44, sy - 7, 8, 14, 2);
    });
    swing('parkSwingTop', true); swing('parkSwingBot', false);
    // Banca de madera
    mk('parkBench', T, T, g => {
        g.fillStyle(0x000000, 0.35); g.fillRect(8, 22, 52, 30);
        g.fillStyle(0x23262e); g.fillRect(10, 18, 5, 30); g.fillRect(49, 18, 5, 30);
        [18, 28, 38].forEach(y => { g.fillStyle(0x8a5a2a); g.fillRect(4, y, 56, 7); g.lineStyle(2, OLF); g.strokeRect(4, y, 56, 7); });
        g.fillStyle(0xffffff, 0.12); g.fillRect(6, 19, 52, 2);
    });
    // Caballito de resorte
    mk('parkSpring', T, T, g => {
        g.fillStyle(0x000000, 0.35); g.fillEllipse(32, 56, 40, 10);
        g.fillStyle(0x3a3f46); g.fillEllipse(32, 56, 30, 8);
        g.lineStyle(3, 0x9aa2aa); for (let y = 40; y < 56; y += 4) g.lineBetween(26, y, 38, y + 2);
        g.fillStyle(0xc2172f); g.fillEllipse(30, 32, 34, 16); g.lineStyle(3, OLF); g.strokeEllipse(30, 32, 34, 16);
        g.fillStyle(0xc2172f); g.fillRoundedRect(40, 12, 12, 22, 4); g.lineStyle(3, OLF); g.strokeRoundedRect(40, 12, 12, 22, 4);
        g.fillStyle(0xf0f0f0); g.fillCircle(48, 18, 2.5); g.fillStyle(0x0d0d0d); g.fillCircle(48.5, 18, 1.2);
        g.fillStyle(0x1a1a1a); g.fillRect(14, 24, 8, 4); g.fillRect(36, 20, 10, 3);
        g.fillStyle(0x2f5a8a); g.fillRect(24, 25, 10, 6);
    });
    // Árbol de copa redonda
    mk('parkTree', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(36, 40, 58, 48);
        g.fillStyle(0x2f5a2a); g.fillCircle(32, 30, 27); g.lineStyle(3, OLF); g.strokeCircle(32, 30, 27);
        g.fillStyle(0x4a8a3a); [[24, 22, 12], [40, 24, 11], [30, 36, 13]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
        g.fillStyle(0x6aa84a); [[22, 18, 5], [40, 20, 4], [30, 32, 4]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
        g.fillStyle(0x4a2e1a); g.fillRect(29, 52, 6, 10);
    });
    // Carrusel giratorio
    mk('parkMerry', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillCircle(34, 35, 28);
        for (let i = 0; i < 6; i++) {
            g.fillStyle(i % 2 ? 0xf0f0f0 : 0xc2172f);
            g.slice(32, 32, 27, i * Math.PI / 3, (i + 1) * Math.PI / 3); g.fillPath();
        }
        g.lineStyle(3, OLF); g.strokeCircle(32, 32, 27);
        g.lineStyle(3, 0x9aa2aa); for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3; g.lineBetween(32, 32, 32 + Math.cos(a) * 20, 32 + Math.sin(a) * 20); }
        g.fillStyle(0x2f5a8a); g.fillCircle(32, 32, 7); g.lineStyle(2, OLF); g.strokeCircle(32, 32, 7);
    });
    // Resbaladilla: escalera + plataforma + rampa
    mk('parkSlide', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(12, 6, 44, 56);
        g.fillStyle(0x9aa2aa); g.fillRect(8, 4, 4, 20); g.fillRect(24, 4, 4, 20);
        g.lineStyle(2, 0x9aa2aa); for (let y = 8; y < 24; y += 5) g.lineBetween(10, y, 26, y);
        g.fillStyle(0xc2172f); g.fillRect(6, 22, 24, 12); g.lineStyle(3, OLF); g.strokeRect(6, 22, 24, 12);
        g.fillStyle(0x2f7ab0); g.fillRect(10, 34, 16, 26); g.lineStyle(3, OLF); g.strokeRect(10, 34, 16, 26);
        g.fillStyle(0x5aa0d0); g.fillRect(13, 36, 4, 22);
        g.fillStyle(0x2f5a8a); g.fillRect(34, 22, 22, 22); g.lineStyle(3, OLF); g.strokeRect(34, 22, 22, 22);
        g.fillStyle(0xc2172f); g.fillTriangle(32, 22, 58, 22, 45, 8); g.lineStyle(3, OLF); g.strokeTriangle(32, 22, 58, 22, 45, 8);
    });
    // Bote de basura del parque
    mk('parkTrash', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 54, 40, 12);
        g.fillStyle(0x2a6a4a); g.fillRoundedRect(16, 14, 32, 42, 4); g.lineStyle(3, OLF); g.strokeRoundedRect(16, 14, 32, 42, 4);
        g.lineStyle(2, 0x1a4a32); [24, 32, 40].forEach(x => g.lineBetween(x, 20, x, 52));
        g.fillStyle(0x1a4a32); g.fillEllipse(32, 14, 36, 10); g.lineStyle(2, OLF); g.strokeEllipse(32, 14, 36, 10);
        g.fillStyle(0xe8e2d4); g.fillRect(22, 4, 8, 9); g.fillStyle(0xd0602a); g.fillRect(34, 6, 10, 6);
    });
    // Mesa de picnic junto al food truck
    mk('parkPicnic', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(8, 6, 52, 56);
        g.fillStyle(0x6a4422); g.fillRect(4, 4, 56, 9); g.fillRect(4, 51, 56, 9);
        g.lineStyle(2, OLF); g.strokeRect(4, 4, 56, 9); g.strokeRect(4, 51, 56, 9);
        g.fillStyle(0x8a5a2a); g.fillRect(6, 17, 52, 30); g.lineStyle(3, OLF); g.strokeRect(6, 17, 52, 30);
        g.lineStyle(1, 0x5a3a1a); [27, 37].forEach(y => g.lineBetween(8, y, 56, y));
        g.fillStyle(0xd0602a); g.fillRect(14, 24, 16, 12); g.fillStyle(0xf0e6d0); g.fillRect(16, 22, 12, 4);
        g.fillStyle(0xc2172f); g.fillRect(40, 22, 7, 14); g.fillStyle(0xf0f0f0); g.fillRect(41, 20, 5, 3);
    });
    // Sube y baja
    mk('parkSeesaw', T, T, g => {
        g.fillStyle(0x000000, 0.35); g.fillRect(6, 30, 56, 12);
        g.fillStyle(0x3a3f46); g.fillTriangle(22, 44, 42, 44, 32, 30); g.lineStyle(2, OLF); g.strokeTriangle(22, 44, 42, 44, 32, 30);
        g.fillStyle(0xc2172f); g.fillRect(4, 26, 56, 7); g.lineStyle(3, OLF); g.strokeRect(4, 26, 56, 7);
        g.fillStyle(0x2f5a8a); g.fillRect(8, 22, 8, 4); g.fillRect(48, 22, 8, 4);
        g.lineStyle(3, 0x9aa2aa); g.lineBetween(20, 26, 20, 16); g.lineBetween(44, 26, 44, 16);
    });
    // Arenero con cubeta y pala
    mk('parkSandbox', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(6, 8, 56, 56);
        g.fillStyle(0x6a4422); g.fillRect(2, 2, 60, 60); g.lineStyle(3, OLF); g.strokeRect(2, 2, 60, 60);
        g.fillStyle(0x9a8462); g.fillRect(9, 9, 46, 46);
        g.fillStyle(0x7a6648); g.fillCircle(22, 40, 6); g.fillCircle(42, 22, 5);
        g.fillStyle(0xc2172f); g.fillRoundedRect(30, 32, 14, 14, 3); g.lineStyle(2, OLF); g.strokeRoundedRect(30, 32, 14, 14, 3);
        g.lineStyle(3, 0x2f5a8a); g.lineBetween(14, 16, 26, 28); g.fillStyle(0x2f5a8a); g.fillEllipse(28, 30, 8, 6);
    });
    // Arbustos
    mk('parkBush', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 44, 58, 32);
        [[20, 36, 15], [42, 34, 16], [32, 24, 14]].forEach(([x, y, r]) => { g.fillStyle(0x2f5a2a); g.fillCircle(x, y, r); g.lineStyle(3, OLF); g.strokeCircle(x, y, r); });
        g.fillStyle(0x4a8a3a); [[18, 32, 8], [42, 30, 9], [32, 20, 7]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
        g.fillStyle(0xc2172f); [[26, 38], [46, 40], [36, 22], [14, 30]].forEach(([x, y]) => g.fillCircle(x, y, 2));
    });

    // ---------- Orilla del río Tahuando (caso 2): tierra, pinos, fogata, rocas y el arroyo ----------
    // Tierra del bosque con agujas de pino, una baldosa por casilla
    const campDirt = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x0a0806);
        g.lineStyle(1, 0x3a2e1a, 0.8);
        for (let i = 0; i < 10; i++) {
            const x = 8 + ((i * 29 + seed * 13) % 48), y = 8 + ((i * 41 + seed * 5) % 48), a = (i * 1.7 + seed) % Math.PI;
            g.lineBetween(x, y, x + Math.cos(a) * 6, y + Math.sin(a) * 6);
        }
        g.fillStyle(0x2e281e); g.fillCircle(14 + seed * 3, 44, 2); g.fillCircle(46, 18 + seed * 2, 1.5);
    });
    campDirt('cmDirtA', 0x1a1610, 0); campDirt('cmDirtB', 0x1f1a12, 4);
    // Pino de tres pisos
    mk('cmPine', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 58, 44, 10);
        g.fillStyle(0x3a2414); g.fillRect(29, 50, 6, 10);
        [[52, 25, 24], [40, 20, 12], [28, 14, 2]].forEach(([yb, hw, yt]) => {
            g.fillStyle(0x1f4a2c); g.fillTriangle(32 - hw, yb, 32 + hw, yb, 32, yt);
            g.fillStyle(0x2f6a3c); g.fillTriangle(32 - hw + 6, yb - 3, 32, yb - 3, 32, yt + 6);
            g.lineStyle(2, OLF); g.strokeTriangle(32 - hw, yb, 32 + hw, yb, 32, yt);
        });
    });
    // Letrina de madera con la luna en la puerta
    mk('cmOuthouse', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(14, 12, 44, 50);
        g.fillStyle(0x6a4a2a); g.fillRect(12, 14, 40, 46);
        g.lineStyle(1, 0x4a2e18); [22, 32, 42].forEach(x => g.lineBetween(x, 14, x, 60));
        g.lineStyle(2, OLF); g.strokeRect(12, 14, 40, 46);
        g.fillStyle(0x2a2420); g.fillTriangle(8, 15, 56, 15, 32, 2); g.lineStyle(2, OLF); g.strokeTriangle(8, 15, 56, 15, 32, 2);
        g.fillStyle(0x0c0a08); g.fillCircle(32, 26, 5); g.fillStyle(0x6a4a2a); g.fillCircle(34.5, 25, 4.5);
        g.fillStyle(0x9aa2aa); g.fillCircle(45, 40, 1.6);
    });
    // Arbusto
    mk('cmBush', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 50, 56, 20);
        [[20, 38, 14], [44, 38, 14], [32, 28, 16]].forEach(([x, y, r]) => {
            g.fillStyle(0x1f4a2c); g.fillCircle(x, y, r); g.lineStyle(2, OLF); g.strokeCircle(x, y, r);
        });
        g.fillStyle(0x2f6a3c); [[18, 34, 6], [30, 24, 7], [44, 34, 6]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
        g.fillStyle(0x3a8a4a); [[16, 31, 2], [28, 21, 3], [42, 31, 2]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
    });
    // Rocas con musgo
    mk('cmRock', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 52, 54, 14);
        g.fillStyle(0x4e4e56); g.fillEllipse(30, 38, 44, 32); g.lineStyle(2, OLF); g.strokeEllipse(30, 38, 44, 32);
        g.fillStyle(0x45454c); g.fillEllipse(48, 46, 20, 14); g.lineStyle(2, OLF); g.strokeEllipse(48, 46, 20, 14);
        g.fillStyle(0x6a6a74); g.fillEllipse(24, 30, 18, 8);
        g.fillStyle(0x2f5a2a, 0.8); g.fillEllipse(32, 50, 22, 5);
    });
    // Fogata con anillo de piedras
    mk('cmFire', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 48, 54, 18);
        g.lineStyle(6, 0x4a2e18); g.lineBetween(16, 48, 48, 38); g.lineBetween(16, 38, 48, 48);
        g.fillStyle(0xc2341a); g.fillTriangle(18, 44, 46, 44, 32, 8);
        g.fillStyle(0xff7a1a); g.fillTriangle(22, 44, 42, 44, 29, 16);
        g.fillStyle(0xffd24a); g.fillTriangle(26, 44, 38, 44, 33, 26);
        for (let i = 0; i < 9; i++) {
            const a = Math.PI * 0.05 + i * Math.PI * 0.9 / 8, x = 32 - Math.cos(a) * 24, y = 46 + Math.sin(a) * 9;
            g.fillStyle(0x5a5a62); g.fillCircle(x, y, 4.5); g.lineStyle(2, OLF); g.strokeCircle(x, y, 4.5);
        }
    });
    // Pila de leña
    mk('cmLogs', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 54, 56, 14);
        [[18, 46], [32, 46], [46, 46], [25, 33], [39, 33], [32, 20]].forEach(([x, y]) => {
            g.fillStyle(0x6a4424); g.fillCircle(x, y, 7.5); g.lineStyle(2, OLF); g.strokeCircle(x, y, 7.5);
            g.fillStyle(0xb88a5a); g.fillCircle(x, y, 5); g.lineStyle(1, 0x8a5a30); g.strokeCircle(x, y, 2.5);
        });
    });
    // Arroyo que baja al lago, con piedras en las orillas y el reflejo de la luna
    mk('cmWater', T, T, g => {
        g.fillStyle(0x0e2a36); g.fillRect(0, 0, T, T);
        g.fillStyle(0x163e50); g.fillRect(6, 0, 52, T);
        g.lineStyle(2, 0x3a6a7a, 0.8); [[14, 12, 20], [34, 26, 16], [18, 42, 18], [38, 54, 14]].forEach(([x, y, w]) => g.lineBetween(x, y, x + w, y));
        g.fillStyle(0xd8e4ea, 0.4); g.fillEllipse(40, 34, 10, 4);
        [[3, 10], [2, 30], [4, 50], [61, 18], [62, 40], [60, 58]].forEach(([x, y]) => {
            g.fillStyle(0x4a4a50); g.fillCircle(x, y, 4.5); g.lineStyle(1, OLF); g.strokeCircle(x, y, 4.5);
        });
    });
    // Tocón, con o sin hacha clavada
    const stump = (key, axe) => mk(key, T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 52, 48, 14);
        g.fillStyle(0x4a2e18); g.fillRect(14, 30, 36, 20); g.fillEllipse(32, 50, 36, 10);
        g.lineStyle(2, OLF); g.lineBetween(14, 30, 14, 50); g.lineBetween(50, 30, 50, 50);
        g.lineStyle(1, 0x2e1c0e); [22, 32, 42].forEach(x => g.lineBetween(x, 34, x, 52));
        g.fillStyle(0xb88a5a); g.fillEllipse(32, 30, 36, 14); g.lineStyle(2, OLF); g.strokeEllipse(32, 30, 36, 14);
        g.lineStyle(1, 0x8a5a30); g.strokeEllipse(32, 30, 22, 8); g.strokeEllipse(32, 30, 10, 4);
        if (!axe) return;
        g.lineStyle(5, OLF); g.lineBetween(32, 27, 52, 4);
        g.lineStyle(3, 0x8a6a3a); g.lineBetween(32, 27, 52, 4);
        g.fillStyle(0x9aa2aa); g.fillPoints([{ x: 22, y: 20 }, { x: 36, y: 24 }, { x: 33, y: 32 }, { x: 22, y: 31 }], true);
        g.lineStyle(2, OLF); g.strokePoints([{ x: 22, y: 20 }, { x: 36, y: 24 }, { x: 33, y: 32 }, { x: 22, y: 31 }], true);
        g.fillStyle(0x8f0a1e); g.fillRect(23, 26, 6, 4); g.fillCircle(20, 36, 2);
    });
    stump('cmStumpAxe', true); stump('cmStump', false);
    // Tienda de campaña rasgada
    mk('cmTent', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 56, 58, 12);
        g.fillStyle(0x4a5a2a); g.fillTriangle(4, 56, 60, 56, 32, 10);
        g.fillStyle(0x3a4a20); g.fillTriangle(32, 10, 60, 56, 40, 56);
        g.lineStyle(2, OLF); g.strokeTriangle(4, 56, 60, 56, 32, 10);
        g.fillStyle(0x0c0a08); g.fillTriangle(24, 56, 40, 56, 32, 30);
        g.lineStyle(2, 0x8f0a1e); g.lineBetween(12, 42, 22, 30); g.lineBetween(15, 46, 25, 34);
    });
    // Grabadora (boombox) que sigue sonando
    mk('cmBoombox', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 52, 56, 12);
        g.lineStyle(3, 0x5a5f66); g.beginPath(); g.arc(32, 22, 16, Math.PI, 0); g.strokePath();
        g.fillStyle(0x2a2d33); g.fillRoundedRect(6, 22, 52, 28, 4); g.lineStyle(2, OLF); g.strokeRoundedRect(6, 22, 52, 28, 4);
        [18, 46].forEach(x => {
            g.fillStyle(0x111214); g.fillCircle(x, 37, 9); g.lineStyle(2, 0x7a7f88); g.strokeCircle(x, 37, 9);
            g.fillStyle(0x3a3d44); g.fillCircle(x, 37, 4);
        });
        g.fillStyle(0x0c3a2a); g.fillRect(27, 27, 10, 6); g.fillStyle(0x7dff4a); g.fillRect(28, 28, 3, 4); g.fillRect(32, 29, 2, 3);
        g.fillStyle(0xff4fb8); g.fillRect(28, 40, 3, 3); g.fillStyle(0x9aa2aa); g.fillRect(33, 40, 3, 3);
    });
    // Gota de lluvia y vapor de la alcantarilla
    mk('rainDrop', 2, 14, g => { g.fillStyle(0xaec4e8, 0.55); g.fillRect(0, 0, 2, 14); });
    mk('steam', 96, 96, g => {
        for (let i = 0; i < 8; i++) { g.fillStyle(0xd8dce4, 0.05); g.fillCircle(48, 48, 48 - i * 6); }
    });
    // ---------- La casa de Don Efraín por dentro (caso 2), con el altar de su hermano ----------
    // Piso de tablones viejos (adentro)
    const planks = (key, base, seed) => mk(key, T, T, g => {
        g.fillStyle(0x140c08); g.fillRect(0, 0, T, T);
        for (let i = 0; i < 4; i++) {
            g.fillStyle(i % 2 ? base : base - 0x060402); g.fillRect(1, i * 16 + 1, T - 2, 14);
            g.fillStyle(0xffffff, 0.05); g.fillRect(1, i * 16 + 1, T - 2, 2);
            const j = 10 + ((i * 23 + seed * 17) % 40); g.fillStyle(0x140c08); g.fillRect(j, i * 16 + 1, 2, 14);
            g.fillStyle(0x2a1a10); g.fillCircle(j - 5, i * 16 + 8, 1.2); g.fillCircle(j + 6, i * 16 + 8, 1.2);
        }
        g.fillStyle(0x3a0a10, 0.5); g.fillEllipse(20 + seed * 18, 40 - seed * 12, 10, 5);
    });
    planks('shFloorA', 0x4a3220, 0); planks('shFloorB', 0x45301e, 1);
    // Paredes de adobe encalado: horizontal (fila de arriba), vertical (lado izquierdo), esquina con teja y la del marco de la puerta
    const adobeBlocks = (g, horiz) => {
        g.fillStyle(0xcfc4ac); g.fillRect(0, 0, T, T);
        g.lineStyle(1, 0xa89a80);
        for (let k = 0; k < 5; k++) {
            const p = 6 + k * 12;
            if (horiz) { g.lineBetween(0, p, T, p); for (let j = (k % 2) * 12; j < T; j += 24) g.lineBetween(j, p, j, p + 12); }
            else { g.lineBetween(p, 0, p, T); for (let j = (k % 2) * 12; j < T; j += 24) g.lineBetween(p, j, p + 12, j); }
        }
        g.fillStyle(0x8a6a4a, 0.55); g.fillRect(horiz ? 12 : 20, horiz ? 20 : 10, 12, 8); g.fillRect(horiz ? 40 : 30, horiz ? 36 : 40, 9, 6);
        g.fillStyle(0x6a1a14, 0.35); g.fillRect(horiz ? 50 : 14, horiz ? 14 : 50, 3, 7);
    };
    mk('shWallH', T, T, g => { adobeBlocks(g, true); g.fillStyle(0x000000, 0.35); g.fillRect(0, 56, T, 8); });
    mk('shWallV', T, T, g => { adobeBlocks(g, false); g.fillStyle(0x000000, 0.3); g.fillRect(56, 0, 8, T); });
    mk('shCorner', T, T, g => {
        adobeBlocks(g, true);
        g.fillStyle(0x9a3a1e); g.fillRect(6, 6, 52, 52);
        g.lineStyle(1, 0x6a2410); for (let x = 14; x < 58; x += 8) g.lineBetween(x, 6, x, 58);
        g.lineStyle(2, OLF); g.strokeRect(6, 6, 52, 52);
    });
    mk('shWallDoor', T, T, g => {
        adobeBlocks(g, false);
        g.fillStyle(0x3a2412); g.fillRect(40, 8, 24, 56); g.lineStyle(2, OLF); g.strokeRect(40, 8, 24, 56);
        g.lineStyle(1, 0x2a1a0c); [48, 56].forEach(x => g.lineBetween(x, 10, x, 62));
        g.fillStyle(0x9aa2aa); g.fillCircle(44, 38, 2);
    });
    // Altar de Aurelio: mesa con mantel blanco, velas, rosario y una foto de los dos hermanos de niños
    // (la cabeza se dibuja encima con 'brotherHead')
    mk('shAltar', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 58, 60, 10);
        g.lineStyle(4, 0x3a2412); g.lineBetween(8, 40, 8, 58); g.lineBetween(56, 40, 56, 58);
        g.fillStyle(0x4a2e18); g.fillRect(2, 34, 60, 8); g.lineStyle(2, OLF); g.strokeRect(2, 34, 60, 8);
        g.fillStyle(0xe8e0cc); g.fillPoints([{ x: 4, y: 34 }, { x: 60, y: 34 }, { x: 58, y: 52 }, { x: 6, y: 52 }], true);
        g.lineStyle(1, 0xb8ae98); [14, 24, 34, 44, 54].forEach(x => g.lineBetween(x, 36, x - 1, 52));
        g.fillStyle(0x8f0a1e, 0.7); g.fillEllipse(30, 44, 12, 5); g.fillRect(32, 46, 2, 7);
        g.fillStyle(0x6a4a2a); g.fillRect(44, 18, 14, 16); g.lineStyle(1.5, OLF); g.strokeRect(44, 18, 14, 16);
        g.fillStyle(0xd8c8a0); g.fillRect(46, 20, 10, 12);
        g.fillStyle(0x5a4a3a); g.fillCircle(49, 25, 2); g.fillCircle(53, 25, 2); g.fillRect(47, 27, 4, 5); g.fillRect(51, 27, 4, 5);
        [[6, 22], [10, 28]].forEach(([x, y]) => {
            g.fillStyle(0xe8dcc0); g.fillRect(x - 2, y, 4, 34 - y); g.lineStyle(1, OLF); g.strokeRect(x - 2, y, 4, 34 - y);
            g.fillStyle(0xffb020); g.fillEllipse(x, y - 4, 4, 7); g.fillStyle(0xfff2a0); g.fillEllipse(x, y - 3, 2, 3);
        });
        g.lineStyle(1.5, 0x5a3a24); g.beginPath(); g.arc(20, 36, 6, 0, Math.PI); g.strokePath();
        g.fillStyle(0xd8c8a0); g.fillRect(19, 42, 2, 6); g.fillRect(17, 44, 6, 1.5);
    });
    // Cama sucia con el colchón manchado
    mk('shBed', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 58, 62, 10);
        g.fillStyle(0x3a2412); g.fillRect(2, 22, 60, 30); g.lineStyle(2, OLF); g.strokeRect(2, 22, 60, 30);
        g.fillStyle(0x8a7a5a); g.fillRect(6, 24, 52, 22);
        g.fillStyle(0x6a5a3a); g.fillEllipse(30, 34, 22, 10); g.fillStyle(0x5a1a14, 0.8); g.fillEllipse(44, 38, 12, 7);
        g.fillStyle(0xb8a888); g.fillRoundedRect(8, 26, 14, 9, 3);
        g.fillStyle(0x3a2412); g.fillRect(2, 12, 6, 42); g.lineStyle(2, OLF); g.strokeRect(2, 12, 6, 42);
    });
    // Estufa de leña con el fuego encendido
    mk('shStove', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 58, 48, 10);
        g.fillStyle(0x2a2a30); g.fillRect(26, 0, 10, 20); g.lineStyle(2, OLF); g.strokeRect(26, 0, 10, 20);
        g.fillStyle(0x34343c); g.fillRoundedRect(10, 18, 44, 34, 4); g.lineStyle(2, OLF); g.strokeRoundedRect(10, 18, 44, 34, 4);
        g.fillStyle(0x0c0a08); g.fillRect(18, 28, 28, 16);
        g.fillStyle(0xc2341a); g.fillTriangle(20, 44, 44, 44, 32, 30); g.fillStyle(0xffb020); g.fillTriangle(25, 44, 39, 44, 32, 35);
        g.lineStyle(2, 0x5a5a62); [24, 32, 40].forEach(x => g.lineBetween(x, 28, x, 44));
        g.fillStyle(0x2a2a30); g.fillRect(12, 52, 6, 6); g.fillRect(46, 52, 6, 6);
    });
    // Mesa con un quinqué encendido
    mk('shTable', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 58, 54, 10);
        g.lineStyle(4, 0x3a2412); g.lineBetween(12, 36, 10, 58); g.lineBetween(52, 36, 54, 58);
        g.fillStyle(0x5a3a1e); g.fillRect(4, 30, 56, 9); g.lineStyle(2, OLF); g.strokeRect(4, 30, 56, 9);
        g.fillStyle(0x8a6a3a); g.fillRect(24, 26, 16, 5); g.fillStyle(0xd8a83a, 0.85); g.fillEllipse(32, 18, 12, 16);
        g.lineStyle(1.5, OLF); g.strokeEllipse(32, 18, 12, 16); g.fillStyle(0xfff2a0); g.fillEllipse(32, 19, 4, 7);
        g.fillStyle(0x2a2a30); g.fillRect(29, 6, 6, 4);
        g.fillStyle(0xd8d4c4); g.fillRect(44, 26, 10, 4); g.fillStyle(0x9aa2aa); g.fillRect(8, 27, 12, 3);
    });
    // Repisa con frascos
    mk('shShelf', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillRect(6, 54, 54, 8);
        g.fillStyle(0x3a2412); g.fillRect(4, 4, 56, 52); g.lineStyle(2, OLF); g.strokeRect(4, 4, 56, 52);
        g.fillStyle(0x1a120c); g.fillRect(8, 8, 48, 18); g.fillRect(8, 32, 48, 20);
        [[14, 12, 0x6a8a4a], [24, 14, 0x8a6a3a], [34, 10, 0x5a1a14], [46, 13, 0x9aa28a]].forEach(([x, y, c]) => {
            g.fillStyle(c); g.fillRect(x - 4, y, 8, 26 - y); g.lineStyle(1, OLF); g.strokeRect(x - 4, y, 8, 26 - y);
        });
        [[16, 38, 0xb8a888], [30, 36, 0x4a5a3a], [44, 40, 0x8a2a1a]].forEach(([x, y, c]) => {
            g.fillStyle(c); g.fillRect(x - 5, y, 10, 52 - y); g.lineStyle(1, OLF); g.strokeRect(x - 5, y, 10, 52 - y);
        });
    });
    // Baúl viejo con cerrojo
    mk('shTrunk', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 58, 58, 10);
        g.fillStyle(0x5a3a1e); g.fillRect(6, 28, 52, 26); g.lineStyle(2, OLF); g.strokeRect(6, 28, 52, 26);
        g.fillStyle(0x6a4424); g.fillRoundedRect(6, 18, 52, 14, 6); g.lineStyle(2, OLF); g.strokeRoundedRect(6, 18, 52, 14, 6);
        g.fillStyle(0x7a7f88); [14, 50].forEach(x => g.fillRect(x - 2, 18, 4, 36));
        g.fillStyle(0xb8a040); g.fillRect(28, 30, 8, 8); g.lineStyle(1, OLF); g.strokeRect(28, 30, 8, 8);
    });
    // Montón de huesos y un cráneo
    mk('shBones', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 54, 12);
        g.lineStyle(5, OLF);
        [[10, 48, 40, 40], [20, 36, 52, 50], [14, 54, 46, 54]].forEach(([a, b, c, d]) => g.lineBetween(a, b, c, d));
        g.lineStyle(3, 0xe0d4b8);
        [[10, 48, 40, 40], [20, 36, 52, 50], [14, 54, 46, 54]].forEach(([a, b, c, d]) => g.lineBetween(a, b, c, d));
        g.fillStyle(0xe0d4b8); g.fillCircle(32, 30, 11); g.fillRect(26, 36, 12, 8); g.lineStyle(2, OLF); g.strokeCircle(32, 30, 11);
        g.fillStyle(0x16100c); g.fillCircle(28, 30, 3); g.fillCircle(36, 30, 3); g.fillTriangle(31, 34, 33, 34, 32, 37);
        g.fillStyle(0x8f0a1e, 0.8); g.fillEllipse(46, 46, 10, 4);
    });
    // Velas sueltas en el piso
    mk('shCandles', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 48, 10);
        g.fillStyle(0xe8dcc0, 0.5); g.fillEllipse(32, 52, 40, 8);
        [[18, 30, 16], [32, 22, 24], [46, 32, 14], [26, 38, 10], [40, 40, 9]].forEach(([x, y, h]) => {
            g.fillStyle(0xe8dcc0); g.fillRect(x - 3, y, 6, h); g.lineStyle(1, OLF); g.strokeRect(x - 3, y, 6, h);
            g.fillStyle(0xffb020); g.fillEllipse(x, y - 4, 4, 7); g.fillStyle(0xfff2a0); g.fillEllipse(x, y - 3, 2, 3);
        });
    });
    // ---------- Caso 1 (Quito): la zona de la Universidad Central ----------
    // Trompo de shawarma girando frente a la plancha (reemplaza la freidora del local)
    mk('ffShawarma', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 50, 10);
        g.fillStyle(0x7a7f88); g.fillRect(8, 48, 48, 10); g.lineStyle(2, OLF); g.strokeRect(8, 48, 48, 10);
        g.fillStyle(0xc2341a); g.fillRect(44, 10, 10, 38); g.fillStyle(0xff7a1a, 0.8); g.fillRect(46, 14, 6, 30);
        g.lineStyle(2, OLF); g.strokeRect(44, 10, 10, 38);
        g.lineStyle(3, 0x9aa2aa); g.lineBetween(26, 4, 26, 50);
        g.fillStyle(0x8a4a20); g.fillPoints([{ x: 16, y: 10 }, { x: 36, y: 10 }, { x: 32, y: 46 }, { x: 20, y: 46 }], true);
        g.lineStyle(2, OLF); g.strokePoints([{ x: 16, y: 10 }, { x: 36, y: 10 }, { x: 32, y: 46 }, { x: 20, y: 46 }], true);
        g.lineStyle(1.5, 0xb8702a); [16, 22, 28, 34, 40].forEach(y => g.lineBetween(18 + (y - 10) * 0.05, y, 34 - (y - 10) * 0.1, y));
        g.fillStyle(0x5a2a10); g.fillRect(22, 18, 3, 6); g.fillRect(28, 30, 3, 5);
        g.fillStyle(0xd8dce0); g.fillRect(10, 40, 12, 3);
    });

    // Calle: asfalto mojado, vereda de baldosas y paso cebra
    const street = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x0a0a0c);
        g.lineStyle(1, 0x0c0c10, 0.9); g.lineBetween(8 + seed * 4, 20, 22 + seed * 3, 30); g.lineBetween(22 + seed * 3, 30, 20, 44);
        g.fillStyle(0x4a5a6a, 0.25); g.fillEllipse(42 - seed * 6, 46, 18, 6);
        g.fillStyle(0x2a2a2e); g.fillCircle(14 + seed * 6, 52, 1.5); g.fillCircle(50, 14 + seed * 4, 1.2);
    });
    street('stAsphaltA', 0x26262b, 0); street('stAsphaltB', 0x232327, 3);
    const sidewalk = (key, base) => mk(key, T, T, g => {
        g.fillStyle(0x141416); g.fillRect(0, 0, T, T);
        [[1, 1], [33, 1], [1, 33], [33, 33]].forEach(([x, y], i) => {
            g.fillStyle(i % 3 ? base : base - 0x050505); g.fillRect(x, y, 30, 30);
            g.fillStyle(0xffffff, 0.05); g.fillRect(x, y, 30, 2);
        });
        g.fillStyle(0x3a3a2a, 0.5); g.fillCircle(46, 18, 3);
    });
    sidewalk('stSidewalkA', 0x5a5a60); sidewalk('stSidewalkB', 0x55555a);
    mk('stCross', T, T, g => {
        tile(g, 0x26262b, 0x0a0a0c);
        g.fillStyle(0xd8d8d0, 0.85); for (let y = 6; y < T; y += 16) g.fillRect(6, y, 52, 8);
        g.fillStyle(0x26262b, 0.4); g.fillRect(30, 0, 6, T);
    });
    // Poste de luz con el foco amarillo
    mk('stLamp', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 26, 8);
        g.fillStyle(0x3a3d44); g.fillRect(29, 12, 6, 46); g.lineStyle(2, OLF); g.strokeRect(29, 12, 6, 46);
        g.fillStyle(0x3a3d44); g.fillRect(29, 8, 22, 5); g.lineStyle(2, OLF); g.strokeRect(29, 8, 22, 5);
        g.fillStyle(0xffd27a); g.fillEllipse(48, 15, 12, 6); g.fillStyle(0xfff2c0); g.fillEllipse(48, 15, 6, 3);
        g.fillStyle(0x2a2d33); g.fillRect(26, 54, 12, 5);
        g.fillStyle(0xefe3c8); g.fillRect(30, 30, 4, 8); g.fillStyle(0xc8102e); g.fillRect(30, 32, 4, 2);
    });
    // Autos estacionados (2 casillas): sedán y taxi amarillo
    const car = (key, body, roofSign) => mk(key, 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(64, 54, 120, 14);
        const shape = [{ x: 6, y: 46 }, { x: 8, y: 30 }, { x: 30, y: 26 }, { x: 44, y: 12 }, { x: 88, y: 12 }, { x: 102, y: 26 }, { x: 122, y: 30 }, { x: 122, y: 46 }];
        g.fillStyle(body); g.fillPoints(shape, true); g.lineStyle(2, OLF); g.strokePoints(shape, true);
        g.fillStyle(0x1a2430); g.fillPoints([{ x: 48, y: 16 }, { x: 64, y: 16 }, { x: 64, y: 27 }, { x: 36, y: 27 }], true);
        g.fillPoints([{ x: 68, y: 16 }, { x: 86, y: 16 }, { x: 96, y: 27 }, { x: 68, y: 27 }], true);
        g.fillStyle(0x000000, 0.25); g.fillRect(8, 38, 114, 8);
        [30, 98].forEach(x => { g.fillStyle(0x16181c); g.fillCircle(x, 48, 9); g.lineStyle(2, OLF); g.strokeCircle(x, 48, 9); g.fillStyle(0x7a7f88); g.fillCircle(x, 48, 4); });
        g.fillStyle(0xfff2a0); g.fillRect(118, 32, 4, 5); g.fillStyle(0xc8102e); g.fillRect(6, 32, 3, 5);
        if (roofSign) { g.fillStyle(0xf4f0e4); g.fillRect(58, 6, 16, 6); g.lineStyle(1.5, OLF); g.strokeRect(58, 6, 16, 6); g.fillStyle(0x16181c); g.fillRect(61, 8, 10, 2); }
    });
    car('stCar', 0x6a1a24, false); car('stTaxi', 0xe8b818, true);
    // Basurero municipal verde, parada de bus, persiana metálica, pared con afiches, kiosco cerrado, cono y valla
    mk('stTrash', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 40, 9);
        g.fillStyle(0x2a6a3a); g.fillRoundedRect(16, 18, 32, 40, 4); g.lineStyle(2, OLF); g.strokeRoundedRect(16, 18, 32, 40, 4);
        g.fillStyle(0x1f5a2e); g.fillRoundedRect(13, 12, 38, 9, 3); g.lineStyle(2, OLF); g.strokeRoundedRect(13, 12, 38, 9, 3);
        g.fillStyle(0xd8d8d0); g.fillRect(22, 30, 20, 3);
        g.fillStyle(0x8a6a3a); g.fillRect(36, 8, 8, 6); g.fillStyle(0xd8d0b8); g.fillRect(20, 6, 9, 7);
    });
    mk('stBusStop', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(6, 54, 54, 8);
        g.fillStyle(0x3a3d44); g.fillRect(8, 10, 4, 46); g.fillRect(52, 10, 4, 46);
        g.fillStyle(0x2a5aa8); g.fillRect(4, 6, 56, 8); g.lineStyle(2, OLF); g.strokeRect(4, 6, 56, 8);
        g.fillStyle(0xbcd4e2, 0.35); g.fillRect(12, 16, 40, 26); g.lineStyle(1.5, 0x9aa2aa); g.strokeRect(12, 16, 40, 26);
        g.fillStyle(0x6a6f78); g.fillRect(14, 44, 36, 5); g.lineStyle(1.5, OLF); g.strokeRect(14, 44, 36, 5);
        g.fillStyle(0xf4f0e4); g.fillRect(20, 20, 14, 18); g.fillStyle(0xc8102e); g.fillRect(20, 20, 14, 4);
        g.fillStyle(0xefe3c8); g.fillRect(24, 8, 16, 3);
    });
    mk('stShutter', T, T, g => {
        g.fillStyle(0x8a8478); g.fillRect(0, 0, T, T);
        g.fillStyle(0x6a6f78); g.fillRect(4, 10, 56, 48); g.lineStyle(2, OLF); g.strokeRect(4, 10, 56, 48);
        g.lineStyle(1, 0x4a4e56); for (let y = 14; y < 58; y += 4) g.lineBetween(4, y, 60, y);
        g.fillStyle(0xc8102e); g.fillRect(4, 2, 56, 7); g.fillStyle(0xf4f0e4); g.fillRect(10, 4, 30, 3);
        g.lineStyle(2, 0x1a1a1a, 0.8); g.lineBetween(12, 30, 22, 26); g.lineBetween(22, 26, 30, 34); g.lineBetween(36, 28, 50, 36);
        g.fillStyle(0x000000, 0.35); g.fillRect(0, 56, T, 8);
    });
    mk('stPosters', T, T, g => {
        g.fillStyle(0x8a7a68); g.fillRect(0, 0, T, T);
        g.lineStyle(1, 0x6a5a48); for (let y = 8; y < T; y += 12) g.lineBetween(0, y, T, y);
        [[6, 8, 18, 24, 0xf4f0e4], [26, 6, 16, 20, 0xffd23a], [44, 10, 16, 22, 0x4a8ad8], [10, 34, 20, 18, 0xff4fb8], [34, 32, 22, 20, 0xf4f0e4]].forEach(([x, y, w, h, c]) => {
            g.fillStyle(c); g.fillRect(x, y, w, h); g.lineStyle(1, OLF); g.strokeRect(x, y, w, h);
            g.fillStyle(0x1a1a1a); g.fillRect(x + 3, y + 4, w - 6, 2); g.fillRect(x + 3, y + 8, w - 9, 1.5);
        });
        g.fillStyle(0x000000, 0.35); g.fillRect(0, 56, T, 8);
    });
    mk('stKiosk', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(8, 54, 52, 8);
        g.fillStyle(0x2a6a3a); g.fillRect(8, 14, 48, 42); g.lineStyle(2, OLF); g.strokeRect(8, 14, 48, 42);
        g.fillStyle(0x6a6f78); g.fillRect(12, 20, 40, 26); g.lineStyle(1, 0x4a4e56); for (let y = 23; y < 46; y += 4) g.lineBetween(12, y, 52, y);
        g.fillStyle(0xc8102e); g.fillPoints([{ x: 4, y: 16 }, { x: 60, y: 16 }, { x: 54, y: 6 }, { x: 10, y: 6 }], true);
        g.lineStyle(2, OLF); g.strokePoints([{ x: 4, y: 16 }, { x: 60, y: 16 }, { x: 54, y: 6 }, { x: 10, y: 6 }], true);
        g.fillStyle(0xf4f0e4); g.fillRect(22, 9, 20, 3); g.fillStyle(0xb8a040); g.fillRect(30, 46, 4, 4);
    });
    mk('stCone', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 56, 34, 8);
        g.fillStyle(0x16181c); g.fillRect(16, 50, 32, 6);
        g.fillStyle(0xe8661a); g.fillTriangle(20, 50, 44, 50, 32, 12); g.lineStyle(2, OLF); g.strokeTriangle(20, 50, 44, 50, 32, 12);
        g.fillStyle(0xf4f4f4); g.fillPoints([{ x: 26, y: 34 }, { x: 38, y: 34 }, { x: 40, y: 40 }, { x: 24, y: 40 }], true);
    });
    mk('stBarrier', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 56, 8);
        g.lineStyle(4, 0x3a3d44); g.lineBetween(10, 30, 8, 58); g.lineBetween(54, 30, 56, 58);
        g.fillStyle(0xe8c818); g.fillRect(4, 24, 56, 12); g.lineStyle(2, OLF); g.strokeRect(4, 24, 56, 12);
        g.fillStyle(0x16181c); for (let x = 4; x < 60; x += 12) g.fillPoints([{ x, y: 24 }, { x: x + 6, y: 24 }, { x: x + 12, y: 36 }, { x: x + 6, y: 36 }], true);
        g.fillStyle(0x2a5aa8); g.fillRect(14, 40, 36, 8); g.fillStyle(0xf4f0e4); g.fillRect(18, 42, 28, 3);
    });
    mk('stBollard', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 56, 26, 8);
        g.fillStyle(0x3a3d44); g.fillRoundedRect(24, 24, 16, 32, 4); g.lineStyle(2, OLF); g.strokeRoundedRect(24, 24, 16, 32, 4);
        g.fillStyle(0xe8c818); g.fillRect(24, 30, 16, 4); g.fillRect(24, 40, 16, 4);
    });
    // Parlante enorme de farra y puesto de canelazo humeando
    mk('stSpeaker', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 44, 8);
        g.fillStyle(0x16181c); g.fillRoundedRect(14, 6, 36, 52, 4); g.lineStyle(2, OLF); g.strokeRoundedRect(14, 6, 36, 52, 4);
        [[32, 20, 7], [32, 42, 11]].forEach(([x, y, r]) => { g.fillStyle(0x2a2d33); g.fillCircle(x, y, r); g.lineStyle(2, 0x5a5f66); g.strokeCircle(x, y, r); g.fillStyle(0x0a0a0c); g.fillCircle(x, y, r * 0.4); });
        g.fillStyle(0x3aff8a); g.fillRect(18, 9, 3, 2);
    });
    mk('stCanelazo', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(4, 54, 56, 8);
        g.fillStyle(0x8a5a30); g.fillRect(4, 30, 56, 26); g.lineStyle(2, OLF); g.strokeRect(4, 30, 56, 26);
        g.fillStyle(0xc8102e); g.fillRect(4, 40, 56, 5); g.fillStyle(0x2a5aa8); g.fillRect(4, 45, 56, 5);
        g.fillStyle(0x5a5f66); g.fillRect(14, 16, 22, 14); g.lineStyle(2, OLF); g.strokeRect(14, 16, 22, 14);
        g.fillStyle(0xc2341a); g.fillEllipse(25, 16, 22, 5);
        g.fillStyle(0xd8dce4, 0.35); g.fillCircle(22, 8, 5); g.fillCircle(28, 3, 4);
        [42, 48, 54].forEach(x => { g.fillStyle(0xf4f0e4, 0.85); g.fillRect(x - 2, 22, 5, 8); g.lineStyle(1, OLF); g.strokeRect(x - 2, 22, 5, 8); });
    });
    // Tarima con la banda y luces (2 casillas)
    mk('stStage', 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillRect(4, 54, 120, 8);
        g.fillStyle(0x3a2412); g.fillRect(4, 36, 120, 20); g.lineStyle(2, OLF); g.strokeRect(4, 36, 120, 20);
        g.fillStyle(0xc8102e); g.fillRect(4, 36, 120, 4); g.fillStyle(0x2a5aa8); g.fillRect(4, 40, 120, 3);
        g.lineStyle(3, 0x3a3d44); g.lineBetween(10, 36, 10, 4); g.lineBetween(118, 36, 118, 4); g.lineBetween(10, 6, 118, 6);
        [24, 48, 80, 104].forEach((x, i) => { g.fillStyle([0xff1f3d, 0x2a5aff, 0xffd23a, 0x3aff8a][i]); g.fillCircle(x, 9, 4); });
        [[30, 0xd8b040], [64, 0x6a4422], [96, 0x9aa2aa]].forEach(([x, c]) => { g.fillStyle(c); g.fillEllipse(x, 30, 12, 8); g.lineStyle(1.5, OLF); g.strokeEllipse(x, 30, 12, 8); });
        g.fillStyle(0x16181c); g.fillRect(14, 18, 12, 18); g.fillRect(102, 18, 12, 18);
    });
    // La chiva de la farra (2 casillas): bus de madera pintado de colores, abierto a los lados, con la banda en el techo
    mk('chiva', 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(64, 58, 124, 10);
        g.fillStyle(0xc8102e); g.fillRect(8, 22, 112, 26); g.lineStyle(2, OLF); g.strokeRect(8, 22, 112, 26);
        g.fillStyle(0xffd23a); g.fillRect(8, 38, 112, 4); g.fillStyle(0x2a5aa8); g.fillRect(8, 42, 112, 3); g.fillStyle(0x3a9a4a); g.fillRect(8, 45, 112, 3);
        for (let x = 14; x < 104; x += 15) { g.fillStyle(0x1a0e08); g.fillRect(x, 25, 11, 12); g.fillStyle(0xffd27a, 0.5); g.fillRect(x + 1, 26, 9, 10); }
        g.fillStyle(0xffd23a); g.fillRect(106, 26, 14, 20); g.lineStyle(2, OLF); g.strokeRect(106, 26, 14, 20);
        g.fillStyle(0x1a2430); g.fillRect(108, 28, 10, 8); g.fillStyle(0xfff2a0); g.fillRect(118, 40, 3, 4);
        g.fillStyle(0x6a4422); g.fillRect(6, 18, 116, 5); g.lineStyle(2, OLF); g.strokeRect(6, 18, 116, 5);
        g.lineStyle(2, 0x6a4422); [10, 40, 70, 100, 120].forEach(x => g.lineBetween(x, 18, x, 8)); g.lineBetween(10, 8, 120, 8);
        [22, 34, 52, 66, 84].forEach((x, i) => { g.fillStyle([0x23262e, 0xc2172f, 0x2a5aa8, 0xd8b040, 0x3a9a4a][i]); g.fillRect(x - 3, 10, 6, 8); g.fillStyle(0xb07c56); g.fillCircle(x, 8, 3); });
        g.lineStyle(1, 0xffffff, 0.8); for (let x = 12; x < 120; x += 9) { g.fillStyle([0xff1f3d, 0xffd23a, 0x3aff8a, 0x2a5aff][(x / 9 | 0) % 4]); g.fillCircle(x, 20, 1.8); }
        [30, 100].forEach(x => { g.fillStyle(0x16181c); g.fillCircle(x, 50, 8); g.lineStyle(2, OLF); g.strokeCircle(x, 50, 8); g.fillStyle(0xc8102e); g.fillCircle(x, 50, 3.5); });
    });

    // El bar de estudiantes: piso de tablas pegajoso, barra con grifos, rocola, billar, botellas...
    const barFloor = (key, base, seed) => mk(key, T, T, g => {
        g.fillStyle(0x100a06); g.fillRect(0, 0, T, T);
        for (let i = 0; i < 4; i++) {
            g.fillStyle(i % 2 ? base : base - 0x050302); g.fillRect(1, i * 16 + 1, T - 2, 14);
            const j = 12 + ((i * 19 + seed * 13) % 38); g.fillStyle(0x100a06); g.fillRect(j, i * 16 + 1, 2, 14);
        }
        g.fillStyle(0x6a4a14, 0.4); g.fillEllipse(22 + seed * 14, 38 - seed * 8, 14, 6);
        g.fillStyle(0xd8d0b8, 0.6); g.fillRect(44 - seed * 20, 12, 3, 2);
    });
    barFloor('brFloorA', 0x3a2618, 0); barFloor('brFloorB', 0x362416, 1);
    mk('brCounter', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(0, 50, T, 12);
        g.fillStyle(0x4a2e18); g.fillRect(0, 22, T, 36); g.lineStyle(2, OLF); g.strokeRect(0, 22, T, 36);
        g.fillStyle(0x6a4424); g.fillRect(0, 16, T, 8); g.lineStyle(2, OLF); g.strokeRect(0, 16, T, 8);
        g.lineStyle(1, 0x2a1a0c); [16, 32, 48].forEach(x => g.lineBetween(x, 26, x, 56));
        g.fillStyle(0x7a5a2e, 0.85); g.fillRect(14, 6, 7, 11); g.fillStyle(0xf4f0e4); g.fillRect(14, 6, 7, 3);
        g.fillStyle(0x2a5a2a); g.fillRect(40, 4, 5, 13); g.fillRect(41, 1, 3, 4);
    });
    mk('brTaps', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(0, 50, T, 12);
        g.fillStyle(0x4a2e18); g.fillRect(0, 22, T, 36); g.lineStyle(2, OLF); g.strokeRect(0, 22, T, 36);
        g.fillStyle(0x6a4424); g.fillRect(0, 16, T, 8); g.lineStyle(2, OLF); g.strokeRect(0, 16, T, 8);
        g.fillStyle(0x9aa2aa); g.fillRect(10, 8, 44, 6); g.lineStyle(1.5, OLF); g.strokeRect(10, 8, 44, 6);
        [18, 32, 46].forEach((x, i) => { g.fillStyle([0xd8a83a, 0x3a1a0a, 0xc8102e][i]); g.fillRect(x - 2, 0, 5, 9); g.fillStyle(0x9aa2aa); g.fillRect(x - 1, 14, 3, 4); });
        g.fillStyle(0x16181c); g.fillRect(4, 30, 56, 2);
    });
    mk('brJukebox', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(8, 54, 50, 8);
        g.fillStyle(0x6a1a24); g.fillRoundedRect(10, 6, 44, 52, { tl: 20, tr: 20, bl: 3, br: 3 }); g.lineStyle(2, OLF); g.strokeRoundedRect(10, 6, 44, 52, { tl: 20, tr: 20, bl: 3, br: 3 });
        g.lineStyle(3, 0xffd23a); g.beginPath(); g.arc(32, 26, 16, Math.PI, 0); g.strokePath();
        g.fillStyle(0x1a2430); g.fillRect(18, 24, 28, 12); g.fillStyle(0x3aff8a, 0.6); g.fillRect(20, 27, 12, 2); g.fillRect(20, 31, 18, 2);
        g.fillStyle(0xff4fb8); [18, 46].forEach(x => g.fillRect(x - 1, 38, 3, 16));
        g.fillStyle(0x2a2d33); g.fillRect(22, 42, 20, 10);
    });
    mk('brDart', T, T, g => {
        g.fillStyle(0x3a2a1e); g.fillRect(0, 0, T, T);
        g.lineStyle(1, 0x2a1a10); [16, 32, 48].forEach(x => g.lineBetween(x, 0, x, T));
        [[16, 0x16181c], [12, 0xc8102e], [8, 0xf4f0e4], [4, 0x2a6a3a], [2, 0xc8102e]].forEach(([r, c]) => { g.fillStyle(c); g.fillCircle(32, 28, r); });
        g.lineStyle(2, OLF); g.strokeCircle(32, 28, 16);
        g.lineStyle(1.5, 0xd8b040); g.lineBetween(36, 24, 44, 18); g.lineBetween(28, 32, 22, 38);
        g.fillStyle(0x000000, 0.35); g.fillRect(0, 56, T, 8);
    });
    mk('brShelf', T, T, g => {
        g.fillStyle(0x2a1a10); g.fillRect(0, 0, T, T);
        g.fillStyle(0x4a2e18); g.fillRect(2, 26, 60, 4); g.fillRect(2, 50, 60, 4);
        [[8, 0x2a5a2a], [16, 0xd8a83a], [24, 0x6a1a24], [32, 0xd8e8e0], [40, 0x3a1a0a], [48, 0x2a5a2a], [56, 0xd8a83a]].forEach(([x, c], i) => {
            g.fillStyle(c, 0.9); g.fillRect(x - 3, 10 + (i % 2) * 3, 6, 16 - (i % 2) * 3); g.fillRect(x - 1, 6 + (i % 2) * 3, 2, 5);
            g.fillStyle(c, 0.9); g.fillRect(x - 3, 36 + (i % 3) * 2, 6, 14 - (i % 3) * 2);
        });
        g.fillStyle(0xff4fb8, 0.8); g.fillRect(4, 2, 56, 3);
        g.fillStyle(0x000000, 0.35); g.fillRect(0, 56, T, 8);
    });
    mk('brTable', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 56, 56, 12);
        [[10, 30], [54, 30], [32, 54]].forEach(([x, y]) => { g.fillStyle(0x3a2412); g.fillCircle(x, y, 7); g.lineStyle(2, OLF); g.strokeCircle(x, y, 7); });
        g.fillStyle(0x5a3a1e); g.fillCircle(32, 32, 18); g.lineStyle(2, OLF); g.strokeCircle(32, 32, 18);
        [[24, 24, 0x7a5a2e], [32, 22, 0x2a5a2a], [40, 26, 0x7a5a2e]].forEach(([x, y, c]) => { g.fillStyle(c, 0.9); g.fillRect(x - 2, y, 5, 11); g.fillRect(x - 1, y - 4, 3, 5); });
        g.fillStyle(0x2a2a2a); g.fillRect(26, 38, 10, 2); g.fillStyle(0xd8d0b8); g.fillCircle(42, 38, 3);
    });
    mk('brPool', 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillRect(6, 52, 118, 10);
        g.fillStyle(0x4a2e18); g.fillRect(4, 10, 120, 42); g.lineStyle(2, OLF); g.strokeRect(4, 10, 120, 42);
        g.fillStyle(0x1f6a3a); g.fillRect(12, 16, 104, 30);
        [[12, 16], [64, 16], [116, 16], [12, 46], [64, 46], [116, 46]].forEach(([x, y]) => { g.fillStyle(0x0a0a0a); g.fillCircle(x, y, 4); });
        [[40, 30, 0xf4f4f4], [80, 26, 0xffd23a], [86, 32, 0xc8102e], [92, 28, 0x2a5aa8], [86, 22, 0x16181c]].forEach(([x, y, c]) => { g.fillStyle(c); g.fillCircle(x, y, 3); });
        g.lineStyle(3, 0xd8b878); g.lineBetween(20, 40, 38, 31);
    });
    mk('brCrates', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 56, 10);
        [[6, 30, 0xc8a020], [32, 32, 0xc8102e], [18, 8, 0xc8a020]].forEach(([x, y, c]) => {
            g.fillStyle(c); g.fillRect(x, y, 26, 24); g.lineStyle(2, OLF); g.strokeRect(x, y, 26, 24);
            g.fillStyle(0x7a5a2e); for (let k = 0; k < 4; k++) g.fillCircle(x + 5 + k * 5.5, y + 6, 2);
            g.fillStyle(0x000000, 0.25); g.fillRect(x + 2, y + 14, 22, 3);
        });
    });
    mk('brSofa', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 60, 10);
        g.fillStyle(0x4a1a2a); g.fillRoundedRect(4, 16, 56, 22, 6); g.lineStyle(2, OLF); g.strokeRoundedRect(4, 16, 56, 22, 6);
        g.fillStyle(0x5a2234); g.fillRoundedRect(4, 32, 56, 22, 6); g.lineStyle(2, OLF); g.strokeRoundedRect(4, 32, 56, 22, 6);
        g.lineStyle(1, 0x2a0a14); g.lineBetween(32, 34, 32, 52);
        g.fillStyle(0xd8d0b8); g.fillRect(40, 30, 8, 3); g.fillStyle(0x6a4a14, 0.6); g.fillEllipse(20, 44, 10, 5);
    });

    // El campus de noche: fachada de la facultad, busto, pileta, bicicletero y el tablero de anuncios
    const facade = (key, entrance) => mk(key, T, T, g => {
        g.fillStyle(0xb8ae98); g.fillRect(0, 0, T, T);
        g.lineStyle(1, 0x9a907a); for (let y = 10; y < T; y += 10) g.lineBetween(0, y, T, y);
        if (entrance) {
            g.fillStyle(0x3a2412); g.fillRect(16, 22, 32, 36); g.lineStyle(2, OLF); g.strokeRect(16, 22, 32, 36);
            g.lineStyle(1, 0x2a1a0c); g.lineBetween(32, 22, 32, 58);
            g.fillStyle(0x2a5aa8); g.fillRect(6, 4, 52, 12); g.lineStyle(2, OLF); g.strokeRect(6, 4, 52, 12);
            g.fillStyle(0xf4f0e4); g.fillRect(12, 8, 40, 4);
        } else {
            [[8, 10], [36, 10], [8, 34], [36, 34]].forEach(([x, y], i) => {
                g.fillStyle(i === 1 ? 0xd8a83a : 0x1a2430); g.fillRect(x, y, 20, 16); g.lineStyle(2, OLF); g.strokeRect(x, y, 20, 16);
                g.lineStyle(1, 0x9a907a); g.lineBetween(x + 10, y, x + 10, y + 16);
            });
        }
        g.fillStyle(0x000000, 0.35); g.fillRect(0, 56, T, 8);
    });
    facade('ucFacade', false); facade('ucEntrance', true);
    mk('ucStatue', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 44, 10);
        g.fillStyle(0x8a8478); g.fillRect(18, 34, 28, 24); g.lineStyle(2, OLF); g.strokeRect(18, 34, 28, 24);
        g.fillStyle(0x9a948a); g.fillRect(14, 30, 36, 6); g.lineStyle(2, OLF); g.strokeRect(14, 30, 36, 6);
        g.fillStyle(0x4a6a5a); g.fillEllipse(32, 26, 24, 10); g.fillCircle(32, 14, 8); g.lineStyle(2, OLF); g.strokeCircle(32, 14, 8);
        g.fillStyle(0x5a7a6a); g.fillCircle(29, 12, 3);
        g.fillStyle(0xd8d0b8); g.fillRect(24, 42, 16, 3);
    });
    mk('ucFountain', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 56, 60, 14);
        g.fillStyle(0x8a8478); g.fillEllipse(32, 44, 56, 22); g.lineStyle(2, OLF); g.strokeEllipse(32, 44, 56, 22);
        g.fillStyle(0x2a4a6a); g.fillEllipse(32, 43, 46, 15);
        g.fillStyle(0x8a8478); g.fillRect(28, 20, 8, 22); g.fillEllipse(32, 22, 22, 7);
        g.fillStyle(0xaee0ff, 0.6); g.fillRect(31, 8, 2, 14); g.fillCircle(26, 14, 1.5); g.fillCircle(38, 12, 1.5);
        g.fillStyle(0x7ab0d8, 0.5); g.fillEllipse(30, 44, 16, 4);
    });
    mk('ucBikes', T, T, g => {
        g.fillStyle(0x000000, 0.35); g.fillRect(4, 52, 56, 8);
        g.lineStyle(3, 0x7a7f88); [12, 28, 44].forEach(x => { g.beginPath(); g.arc(x + 4, 50, 8, Math.PI, 0); g.strokePath(); });
        [[18, 0xc8102e], [42, 0x2a5aa8]].forEach(([x, c]) => {
            g.lineStyle(2, 0x16181c); g.strokeCircle(x - 10, 40, 8); g.strokeCircle(x + 10, 40, 8);
            g.lineStyle(2.5, c); g.lineBetween(x - 10, 40, x, 30); g.lineBetween(x, 30, x + 10, 40); g.lineBetween(x - 4, 30, x + 6, 30);
        });
    });
    mk('ucBoard', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(8, 54, 50, 8);
        g.fillStyle(0x3a2412); g.fillRect(10, 34, 4, 22); g.fillRect(50, 34, 4, 22);
        g.fillStyle(0x8a5a30); g.fillRect(4, 6, 56, 32); g.lineStyle(2, OLF); g.strokeRect(4, 6, 56, 32);
        g.fillStyle(0xc89a5a); g.fillRect(7, 9, 50, 26);
        [[9, 11, 14, 12, 0xf4f0e4], [25, 10, 12, 16, 0xffd23a], [39, 12, 16, 10, 0xff4fb8], [12, 25, 18, 8, 0x9fd3ff], [34, 24, 14, 9, 0xf4f0e4]].forEach(([x, y, w, h, c]) => {
            g.fillStyle(c); g.fillRect(x, y, w, h); g.fillStyle(0xc8102e); g.fillCircle(x + w / 2, y + 1, 1.2);
        });
        g.fillStyle(0xf4f0e4); g.fillRect(14, 28, 10, 2);
    });
    // ---------- Caso 2 (Ibarra): la casa de Don Efraín junto al río Tahuando ----------
    // Cruz de madera clavada en la tierra; lean la inclina (radianes), s es la escala
    const crossShape = (g, x, y, s, wood, lean = 0) => {
        const at = (dx, dy) => ({ x: x + dx * Math.cos(lean) - dy * Math.sin(lean), y: y + dx * Math.sin(lean) + dy * Math.cos(lean) });
        const beam = (x0, y0, x1, y1) => {
            const p = [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
            g.fillStyle(wood); g.fillPoints(p, true); g.lineStyle(2, OLF); g.strokePoints(p, true);
        };
        beam(-3 * s, -30 * s, 3 * s, 4 * s); beam(-12 * s, -22 * s, 12 * s, -16 * s);
    };
    // Montículo de tierra removida
    const mound = (g, x, y, w) => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(x + 2, y + 3, w + 6, 12);
        g.fillStyle(0x3a2c1c); g.fillEllipse(x, y, w, 12); g.fillStyle(0x4a3a26); g.fillEllipse(x - 3, y - 2, w * 0.6, 5);
    };
    // Las cruces del patio: sin nombres ni fechas
    mk('ibCrossA', T, T, g => {
        mound(g, 32, 54, 40);
        crossShape(g, 32, 54, 1.25, 0x6a4a2a);
        g.fillStyle(0x3a5a2a); g.fillRect(25, 49, 1.5, 6); g.fillRect(28, 50, 1.5, 5);
        g.fillStyle(0x6a1a2a); g.fillCircle(25, 49, 3); g.fillStyle(0x8a2a3a); g.fillCircle(28.5, 50, 2.5);
    });
    mk('ibCrossB', T, T, g => {
        mound(g, 30, 54, 50);
        crossShape(g, 19, 52, 0.9, 0x5a3e22, -0.28);
        crossShape(g, 40, 54, 1.1, 0x6a4a2a, 0.06);
        g.lineStyle(1.5, 0xd8d0c0); g.beginPath(); g.arc(40, 34, 7, 0.15, Math.PI - 0.15); g.strokePath();
        g.fillStyle(0xd8d0c0); g.fillRect(39, 40, 2, 6); g.fillRect(37, 42, 6, 1.5);
    });
    mk('ibCrossC', T, T, g => {
        mound(g, 32, 54, 44);
        crossShape(g, 32, 54, 1.15, 0xd8d0c0);
        g.fillStyle(0x8f0a1e, 0.7); g.fillRect(30, 40, 4, 3);
        [[21, 48, 0xff4fb8], [25, 45, 0xffd23a], [39, 47, 0x4a8ad8], [43, 50, 0xff4fb8]].forEach(([x, y, c]) => {
            g.fillStyle(0x2f6a3c); g.fillRect(x - 0.5, y, 1.5, 7);
            g.fillStyle(c); g.fillCircle(x, y, 3); g.lineStyle(1, OLF); g.strokeCircle(x, y, 3);
        });
        g.fillStyle(0xaee0ff, 0.45); g.fillRect(47, 44, 7, 10); g.lineStyle(1, OLF); g.strokeRect(47, 44, 7, 10);
        g.fillStyle(0xffb020); g.fillEllipse(50.5, 42, 3, 6); g.fillStyle(0xfff2a0); g.fillEllipse(50.5, 43, 1.5, 3);
    });
    // Eucalipto: tronco claro que se pela y copa gris verdosa
    mk('ibEuca', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(34, 58, 46, 10);
        g.fillStyle(0xc8bfa8); g.fillRect(28, 30, 8, 28); g.lineStyle(2, OLF); g.strokeRect(28, 30, 8, 28);
        g.fillStyle(0x8a7a62); g.fillRect(30, 38, 3, 6); g.fillRect(32, 48, 3, 5);
        [[20, 24, 13], [44, 22, 13], [32, 14, 14], [31, 28, 10]].forEach(([x, y, r]) => {
            g.fillStyle(0x3e5a4a); g.fillCircle(x, y, r); g.lineStyle(2, OLF); g.strokeCircle(x, y, r);
        });
        g.fillStyle(0x5a7a66); [[18, 20, 6], [32, 10, 7], [44, 18, 6]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
        g.fillStyle(0x7a9a86); [[16, 18, 2], [30, 8, 3], [42, 16, 2]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
    });
    // Penco (cabuya) con su chaguarquero
    mk('ibPenco', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 56, 52, 12);
        const leaf = (a, len, c) => {
            const bx = 32, by = 52, nx = -Math.sin(a) * 5, ny = Math.cos(a) * 5;
            const p = [{ x: bx + nx, y: by + ny }, { x: bx + Math.cos(a) * len, y: by + Math.sin(a) * len * 0.8 }, { x: bx - nx, y: by - ny }];
            g.fillStyle(c); g.fillPoints(p, true); g.lineStyle(1.5, OLF); g.strokePoints(p, true);
        };
        [-2.9, -0.25, -2.4, -0.7, -1.95, -1.2, -1.57].forEach((a, i) => leaf(a, 22 + (i % 3) * 5, i % 2 ? 0x4a7a6a : 0x5a8a7a));
        g.lineStyle(3, OLF); g.lineBetween(36, 44, 44, 3); g.lineStyle(1.5, 0x8a7a4a); g.lineBetween(36, 44, 44, 3);
        g.fillStyle(0xb8a040); [[44, 4], [41, 10], [46, 12]].forEach(([x, y]) => g.fillCircle(x, y, 2.5));
    });
    // Letrero pintado a mano: "PROHIBIDO PASAR"
    {
        const t = scene.textures.createCanvas('ibSign', T, T), c = t.getContext();
        c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(18, 56, 30, 6);
        c.fillStyle = '#3a2414'; c.fillRect(30, 30, 5, 30);
        c.save(); c.translate(32, 22); c.rotate(-0.06);
        c.fillStyle = '#8a7a5a'; c.fillRect(-28, -14, 56, 28);
        c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(-28, -1, 56, 1);
        c.strokeStyle = '#140a0c'; c.lineWidth = 2; c.strokeRect(-28, -14, 56, 28);
        c.fillStyle = '#8f0a1e'; c.font = 'bold 10px Impact, sans-serif'; c.textAlign = 'center';
        c.fillText('PROHIBIDO', 0, -2); c.fillText('PASAR', 0, 10);
        c.fillRect(14, 10, 2, 7); c.beginPath(); c.arc(15, 17, 1.5, 0, 7); c.fill();
        c.restore(); t.refresh();
    }
    // Furgoneta del equipo de filmación (2 casillas), varada con el capó abierto
    mk('ibVan', 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(66, 56, 124, 14);
        const body = [{ x: 6, y: 50 }, { x: 6, y: 22 }, { x: 22, y: 8 }, { x: 110, y: 8 }, { x: 122, y: 22 }, { x: 122, y: 50 }];
        g.fillStyle(0xd8dad4); g.fillPoints(body, true);
        g.fillStyle(0xb8bab4); g.fillRect(6, 40, 116, 10);
        g.lineStyle(2, OLF); g.strokePoints(body, true);
        g.fillStyle(0x1a2430); g.fillPoints([{ x: 24, y: 12 }, { x: 46, y: 12 }, { x: 46, y: 28 }, { x: 12, y: 28 }], true);
        g.fillRect(52, 12, 20, 16); g.fillRect(76, 12, 18, 16);
        g.fillStyle(0x2a3a4a); g.fillRect(100, 12, 14, 16);
        g.lineStyle(1.5, OLF); g.lineBetween(48, 10, 48, 48); g.lineBetween(96, 10, 96, 48);
        g.fillStyle(0xc2172f); g.fillRect(52, 32, 42, 5);
        g.fillStyle(0x2a2d33); g.fillRect(54, 39, 14, 2); g.fillRect(70, 39, 20, 2);
        [28, 100].forEach(x => {
            g.fillStyle(0x16181c); g.fillCircle(x, 52, 9); g.lineStyle(2, OLF); g.strokeCircle(x, 52, 9);
            g.fillStyle(0x7a7f88); g.fillCircle(x, 52, 4);
        });
        g.fillStyle(0xfff2a0); g.fillRect(118, 26, 4, 6); g.fillStyle(0xffb020); g.fillRect(6, 28, 3, 5);
        const hood = [{ x: 110, y: 8 }, { x: 122, y: 0 }, { x: 127, y: 5 }, { x: 122, y: 22 }];
        g.fillStyle(0xc8cac4); g.fillPoints(hood, true); g.lineStyle(2, OLF); g.strokePoints(hood, true);
        g.fillStyle(0x8a929a, 0.35); g.fillCircle(118, 4, 5); g.fillCircle(112, 0, 4);
    });
    // Estuches de equipo (luces, lentes, trípodes)
    const flightCase = (g, x, y, w, h, c = 0x24262c) => {
        g.fillStyle(c); g.fillRect(x, y, w, h); g.lineStyle(2, OLF); g.strokeRect(x, y, w, h);
        g.fillStyle(0x9aa2aa); [[x, y], [x + w - 5, y], [x, y + h - 5], [x + w - 5, y + h - 5]].forEach(([a, b]) => g.fillRect(a, b, 5, 5));
        g.fillStyle(0x6a6f78); g.fillRect(x + w / 2 - 6, y + 3, 12, 3);
    };
    mk('ibCases', 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillRect(8, 52, 114, 10);
        flightCase(g, 8, 28, 44, 26); flightCase(g, 54, 34, 34, 20); flightCase(g, 14, 10, 32, 18, 0x2e3038); flightCase(g, 90, 22, 30, 32);
        g.fillStyle(0xffd23a); g.fillRect(60, 40, 16, 6); g.fillStyle(0x16181c); g.fillRect(62, 42, 12, 1.5);
        g.fillStyle(0xf4f0e4); g.fillRect(18, 36, 14, 8); g.fillStyle(0xc2172f); g.fillRect(18, 36, 14, 3);
    });
    mk('ibCaseSmall', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 56, 56, 10);
        flightCase(g, 8, 26, 48, 28); flightCase(g, 14, 10, 34, 18, 0x2e3038);
        g.fillStyle(0xffd23a); g.fillRect(14, 36, 16, 6);
    });
    // La casa de Don Efraín (2 casillas): adobe encalado, techo de teja, ventana encendida y alguien en la otra
    mk('ibHouse', 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillRect(6, 54, 120, 8);
        g.fillStyle(0xcfc4ac); g.fillRect(6, 20, 116, 36);
        g.fillStyle(0x8a6a4a, 0.5); [[14, 44, 10, 6], [100, 26, 12, 7], [76, 48, 8, 5]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
        g.fillStyle(0x6a3a1e, 0.45); g.fillRect(6, 50, 116, 6);
        g.lineStyle(2, OLF); g.strokeRect(6, 20, 116, 36);
        const roof = [{ x: 0, y: 22 }, { x: 14, y: 2 }, { x: 114, y: 2 }, { x: 128, y: 22 }];
        g.fillStyle(0x9a3a1e); g.fillPoints(roof, true);
        g.lineStyle(1, 0x6a2410); for (let x = 10; x < 120; x += 7) g.lineBetween(x, 21, x + (x - 64) * 0.18, 3);
        g.lineBetween(7, 12, 121, 12);
        g.lineStyle(2, OLF); g.strokePoints(roof, true);
        g.fillStyle(0x4a2e18); g.fillRect(56, 30, 18, 26); g.lineStyle(2, OLF); g.strokeRect(56, 30, 18, 26);
        g.lineStyle(1, 0x2a1a0c); g.lineBetween(62, 31, 62, 55); g.lineBetween(68, 31, 68, 55);
        g.fillStyle(0x3a2412); g.fillRect(64, 22, 2, 7); g.fillRect(62, 24, 6, 2);
        g.fillStyle(0x3a2412); g.fillRect(16, 28, 26, 16); g.fillStyle(0xd8a83a); g.fillRect(19, 31, 20, 10);
        g.fillStyle(0x3a2412); g.fillRect(28, 31, 2, 10); g.fillRect(19, 35, 20, 2);
        g.fillStyle(0x3a2412); g.fillRect(88, 28, 26, 16); g.fillStyle(0x6a4a24); g.fillRect(91, 31, 20, 10);
        g.fillStyle(0x140a06); g.fillCircle(101, 35, 3.5); g.fillRect(96, 38, 10, 3);
    });
    // Damajuanas de puntas forradas de mimbre y una botella sin etiqueta
    mk('ibJugs', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 56, 56, 10);
        [[20, 0x8a6a3a, 0], [44, 0x7a5a2e, 2]].forEach(([x, c, d]) => {
            g.fillStyle(c); g.fillEllipse(x, 42 - d, 22, 26); g.lineStyle(2, OLF); g.strokeEllipse(x, 42 - d, 22, 26);
            g.lineStyle(1, 0x5a3a1e); for (let k = -6; k <= 6; k += 4) g.lineBetween(x + k, 32 - d, x + k, 53 - d);
            g.fillStyle(0xd8e8e0, 0.5); g.fillRect(x - 3, 20 - d, 6, 10); g.lineStyle(1.5, OLF); g.strokeRect(x - 3, 20 - d, 6, 10);
            g.fillStyle(0x6a4a2a); g.fillRect(x - 3, 17 - d, 6, 4);
        });
        g.fillStyle(0xd8e8e0, 0.6); g.fillRect(29, 34, 7, 20); g.lineStyle(1.5, OLF); g.strokeRect(29, 34, 7, 20);
        g.fillStyle(0xe8e0c8); g.fillRect(29, 42, 7, 5);
    });
    // Cámara de cine en su trípode, todavía grabando
    mk('ibTripod', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 46, 8);
        const legs = [[14, 58], [32, 60], [50, 58]];
        g.lineStyle(4, OLF); legs.forEach(([x, y]) => g.lineBetween(32, 30, x, y));
        g.lineStyle(2, 0x7a7f88); legs.forEach(([x, y]) => g.lineBetween(32, 30, x, y));
        g.fillStyle(0x2a2d33); g.fillRoundedRect(16, 16, 30, 16, 3); g.lineStyle(2, OLF); g.strokeRoundedRect(16, 16, 30, 16, 3);
        g.fillStyle(0x16181c); g.fillRect(46, 18, 12, 12); g.lineStyle(2, OLF); g.strokeRect(46, 18, 12, 12);
        g.fillStyle(0x3a6ad8, 0.8); g.fillRect(56, 20, 2, 8);
        [24, 37].forEach(x => {
            g.fillStyle(0x16181c); g.fillCircle(x, 10, 6.5); g.lineStyle(1.5, 0x5a5f66); g.strokeCircle(x, 10, 6.5);
            g.fillStyle(0x5a5f66); g.fillCircle(x, 10, 1.5);
        });
        g.fillStyle(0xff1f3d); g.fillCircle(20, 21, 2);
    });
    // Luz de rodaje en su soporte, con las aletas abiertas
    mk('ibLightStand', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 40, 8);
        g.lineStyle(3, OLF); g.lineBetween(32, 44, 18, 58); g.lineBetween(32, 44, 46, 58); g.lineBetween(32, 22, 32, 58);
        g.lineStyle(1.5, 0x9aa2aa); g.lineBetween(32, 44, 18, 58); g.lineBetween(32, 44, 46, 58); g.lineBetween(32, 22, 32, 56);
        g.fillStyle(0x16181c);
        g.fillPoints([{ x: 20, y: 8 }, { x: 12, y: 4 }, { x: 12, y: 28 }, { x: 20, y: 24 }], true);
        g.fillPoints([{ x: 44, y: 8 }, { x: 52, y: 4 }, { x: 52, y: 28 }, { x: 44, y: 24 }], true);
        g.fillStyle(0x2a2d33); g.fillRect(20, 6, 24, 20); g.lineStyle(2, OLF); g.strokeRect(20, 6, 24, 20);
        g.fillStyle(0xfff6d0); g.fillRect(23, 9, 18, 14);
    });
    // Silla de director con el guion olvidado
    mk('ibChair', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 40, 8);
        g.lineStyle(4, OLF); g.lineBetween(18, 36, 46, 58); g.lineBetween(46, 36, 18, 58);
        g.lineStyle(2, 0x8a6a3a); g.lineBetween(18, 36, 46, 58); g.lineBetween(46, 36, 18, 58);
        g.fillStyle(0x8a6a3a); g.fillRect(14, 10, 4, 48); g.fillRect(46, 10, 4, 48);
        g.lineStyle(1.5, OLF); g.strokeRect(14, 10, 4, 48); g.strokeRect(46, 10, 4, 48);
        g.fillStyle(0xb3123a); g.fillRect(18, 12, 28, 12); g.fillRect(18, 32, 28, 6);
        g.lineStyle(1.5, OLF); g.strokeRect(18, 12, 28, 12); g.strokeRect(18, 32, 28, 6);
        g.fillStyle(0xefe3c8); g.fillRect(22, 16, 20, 2); g.fillRect(24, 20, 16, 1.5);
        g.fillStyle(0xf4f0e4); g.fillRect(34, 28, 12, 5); g.lineStyle(1, OLF); g.strokeRect(34, 28, 12, 5);
    });

    // Patio de las cruces: pasto embarrado, corredor de cemento bajo el alero y paredes de adobe con teja
    const yardGrass = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x0a0c08);
        g.lineStyle(1, 0x3a4a26, 0.9);
        for (let i = 0; i < 9; i++) {
            const x = 6 + ((i * 23 + seed * 11) % 52), y = 10 + ((i * 37 + seed * 7) % 46);
            g.lineBetween(x, y, x - 2, y - 5); g.lineBetween(x, y, x + 2, y - 4);
        }
        g.fillStyle(0x2a2418, 0.9); g.fillEllipse(18 + seed * 5, 44 - seed * 3, 16, 6);
        g.fillStyle(0x6a7a8a, 0.25); g.fillEllipse(42 - seed * 4, 22 + seed * 4, 12, 4);
    });
    yardGrass('ydGrassA', 0x1c2214, 0); yardGrass('ydGrassB', 0x20261a, 3);
    const porch = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x14100c);
        g.lineStyle(1, 0x2a221a, 0.8); g.lineBetween(10 + seed * 8, 8, 20 + seed * 6, 30); g.lineBetween(20 + seed * 6, 30, 16, 44);
        g.fillStyle(0x6a1a14, 0.35); g.fillEllipse(44 - seed * 10, 46, 12, 5);
    });
    porch('ydPorchA', 0x5a5248, 0); porch('ydPorchB', 0x544c42, 2);
    const adobeWall = (key, win) => mk(key, T, T, g => {
        g.fillStyle(0xcfc4ac); g.fillRect(0, 0, T, T);
        g.fillStyle(0x8a6a4a, 0.45); g.fillRect(win ? 52 : 12, 10, 10, 7); g.fillRect(30, 2, 9, 4);
        g.lineStyle(1, 0x9a8a70); g.lineBetween(4, 30, 14, 36);
        if (win) {
            g.fillStyle(0x3a2412); g.fillRect(14, 6, 36, 32); g.fillStyle(0xd8a83a, 0.9); g.fillRect(18, 10, 28, 24);
            g.fillStyle(0x1a0e08, 0.9); g.fillCircle(38, 20, 4.5); g.fillRect(32, 24, 12, 10);
            g.fillStyle(0x3a2412); g.fillRect(31, 10, 2, 24); g.fillRect(18, 21, 28, 2);
            g.lineStyle(2, OLF); g.strokeRect(14, 6, 36, 32);
        }
        g.fillStyle(0x9a3a1e); g.fillRect(0, 42, T, 16);
        g.lineStyle(1, 0x6a2410); for (let x = 0; x < T; x += 8) { g.lineBetween(x, 42, x, 58); g.beginPath(); g.arc(x + 4, 58, 4, Math.PI, 0); g.strokePath(); }
        g.lineStyle(2, OLF); g.lineBetween(0, 42, T, 42); g.lineBetween(0, 58, T, 58);
        g.fillStyle(0x000000, 0.4); g.fillRect(0, 58, T, 6);
    });
    adobeWall('ydWall', false); adobeWall('ydWindow', true);
    // Lavandería de piedra con el machete recién lavado
    mk('ydSink', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 58, 10);
        g.fillStyle(0x8a8478); g.fillRect(6, 20, 52, 34); g.lineStyle(2, OLF); g.strokeRect(6, 20, 52, 34);
        g.fillStyle(0x5a6a74); g.fillRect(10, 24, 20, 18); g.fillStyle(0x7a9aa8, 0.6); g.fillRect(12, 30, 16, 10);
        g.lineStyle(1.5, 0x5a554c); for (let y = 25; y < 42; y += 3) g.lineBetween(34, y, 54, y);
        g.fillStyle(0x9aa2aa); g.fillRect(18, 10, 3, 12); g.fillRect(18, 10, 8, 3);
        g.fillStyle(0x8f0a1e, 0.85); g.fillEllipse(44, 36, 10, 4); g.fillRect(52, 40, 2, 10);
        g.lineStyle(3, OLF); g.lineBetween(56, 52, 46, 14); g.lineStyle(2, 0x9aa2aa); g.lineBetween(55, 48, 47, 16);
        g.fillStyle(0x3a2414); g.fillRect(54, 48, 4, 8);
    });
    // Tanque azul de agua de lluvia
    mk('ydBarrel', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 44, 10);
        g.fillStyle(0x2a5aa8); g.fillRoundedRect(14, 14, 36, 42, 6); g.lineStyle(2, OLF); g.strokeRoundedRect(14, 14, 36, 42, 6);
        g.fillStyle(0x3a7ac8); g.fillRect(18, 18, 6, 34);
        g.lineStyle(2, 0x1a3a7a); g.lineBetween(14, 28, 50, 28); g.lineBetween(14, 44, 50, 44);
        g.fillStyle(0x1a3a7a); g.fillEllipse(32, 14, 34, 8); g.fillStyle(0x0e1a2a); g.fillEllipse(32, 14, 24, 5);
    });
    // Gallinero con una gallina que mira fijo
    mk('ydCoop', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillRect(6, 54, 54, 8);
        g.fillStyle(0x5a3a1e); g.fillRect(6, 16, 52, 40); g.lineStyle(2, OLF); g.strokeRect(6, 16, 52, 40);
        g.fillStyle(0x1a120c); g.fillRect(10, 22, 44, 30);
        g.fillStyle(0xd8d0c0); g.fillEllipse(26, 42, 14, 10); g.fillCircle(20, 36, 4);
        g.fillStyle(0xc2172f); g.fillRect(18, 31, 3, 3); g.fillStyle(0xffb020); g.fillTriangle(16, 35, 16, 38, 13, 37);
        g.lineStyle(1, 0x9aa2aa, 0.6); for (let x = 10; x <= 54; x += 5) g.lineBetween(x, 22, x, 52); for (let y = 22; y <= 52; y += 5) g.lineBetween(10, y, 54, y);
        const roof = [{ x: 2, y: 18 }, { x: 32, y: 4 }, { x: 62, y: 18 }];
        g.fillStyle(0x9a3a1e); g.fillPoints(roof, true); g.lineStyle(2, OLF); g.strokePoints(roof, true);
        g.fillStyle(0xefe3c8); [[44, 58], [50, 60], [12, 59]].forEach(([x, y]) => g.fillEllipse(x, y, 3, 1.5));
    });

    // El trapiche viejo: piso de tierra, bagazo de caña, la molienda, el alambique y las herramientas
    const tpEarth = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x0c0806);
        g.fillStyle(0x3a2a1a); [[12 + seed * 3, 14], [44, 20 + seed * 2], [26, 46 - seed], [52 - seed * 4, 50]].forEach(([x, y]) => g.fillCircle(x, y, 1.6));
        g.fillStyle(0x4a1a10, 0.35); g.fillEllipse(30 + seed * 6, 30, 18, 7);
    });
    tpEarth('tpFloorA', 0x2a1e14, 0); tpEarth('tpFloorB', 0x261b12, 3);
    const bagasse = (key, base, seed) => mk(key, T, T, g => {
        tile(g, base, 0x0c0806);
        g.lineStyle(1.5, 0xb8a060, 0.8);
        for (let i = 0; i < 14; i++) {
            const x = 4 + ((i * 19 + seed * 7) % 56), y = 6 + ((i * 31 + seed * 5) % 52), a = (i * 1.3 + seed) % Math.PI;
            g.lineBetween(x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8);
        }
    });
    bagasse('tpBagasseA', 0x4a3a20, 0); bagasse('tpBagasseB', 0x46361e, 2);
    // Molienda de caña (2 casillas): tres rodillos, la palanca para el animal y la caña entrando
    mk('tpPress', 2 * T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(64, 56, 120, 12);
        g.fillStyle(0x4a2e18); g.fillRect(30, 38, 68, 16); g.lineStyle(2, OLF); g.strokeRect(30, 38, 68, 16);
        [44, 64, 84].forEach(x => {
            g.fillStyle(0x6a6058); g.fillRect(x - 8, 10, 16, 30); g.lineStyle(2, OLF); g.strokeRect(x - 8, 10, 16, 30);
            g.lineStyle(1, 0x4a4038); for (let y = 14; y < 40; y += 5) g.lineBetween(x - 8, y, x + 8, y);
        });
        g.fillStyle(0x3a2412); g.fillRect(30, 4, 68, 8); g.lineStyle(2, OLF); g.strokeRect(30, 4, 68, 8);
        g.lineStyle(6, OLF); g.lineBetween(64, 6, 126, 0); g.lineStyle(4, 0x6a4a2a); g.lineBetween(64, 6, 126, 0);
        g.lineStyle(4, OLF); g.lineBetween(4, 30, 36, 26); g.lineBetween(4, 36, 36, 32);
        g.lineStyle(2, 0x8aa04a); g.lineBetween(4, 30, 36, 26); g.lineBetween(4, 36, 36, 32);
        g.fillStyle(0xb8a060); g.fillEllipse(110, 50, 26, 10);
        g.fillStyle(0x6a4a14, 0.8); g.fillRect(40, 50, 48, 4);
    });
    // Alambique de cobre sobre el fogón: de aquí salen las puntas
    mk('tpStill', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 58, 54, 10);
        g.fillStyle(0x5a5a62); g.fillRect(12, 40, 30, 16); g.lineStyle(2, OLF); g.strokeRect(12, 40, 30, 16);
        g.fillStyle(0xff7a1a); g.fillRect(18, 46, 18, 8); g.fillStyle(0xffd24a); g.fillRect(22, 49, 10, 5);
        g.fillStyle(0xb8642a); g.fillEllipse(27, 30, 30, 24); g.lineStyle(2, OLF); g.strokeEllipse(27, 30, 30, 24);
        g.fillStyle(0xe08a4a); g.fillEllipse(21, 24, 8, 10);
        g.fillStyle(0xb8642a); g.fillRect(24, 10, 6, 10); g.lineStyle(2, OLF); g.strokeRect(24, 10, 6, 10);
        g.lineStyle(4, OLF); g.lineBetween(27, 10, 52, 22); g.lineStyle(2, 0xc8743a); g.lineBetween(27, 10, 52, 22);
        g.fillStyle(0x8a6a3a); g.fillRect(46, 22, 12, 22); g.lineStyle(2, OLF); g.strokeRect(46, 22, 12, 22);
        g.fillStyle(0xd8e8e0, 0.6); g.fillRect(50, 48, 7, 9); g.lineStyle(1.5, OLF); g.strokeRect(50, 48, 7, 9);
        g.lineStyle(1, 0xd8e8e0); g.lineBetween(53, 44, 53, 48);
    });
    // Barriles de guarapo fermentando
    mk('tpBarrel', T, T, g => {
        g.fillStyle(0x000000, 0.45); g.fillEllipse(32, 58, 58, 10);
        [[20, 0], [44, 4]].forEach(([x, dy]) => {
            g.fillStyle(0x6a4424); g.fillRoundedRect(x - 12, 18 + dy, 24, 38 - dy, 5); g.lineStyle(2, OLF); g.strokeRoundedRect(x - 12, 18 + dy, 24, 38 - dy, 5);
            g.lineStyle(2, 0x3a3a40); g.lineBetween(x - 12, 26 + dy, x + 12, 26 + dy); g.lineBetween(x - 12, 48, x + 12, 48);
            g.fillStyle(0x8a5a30); g.fillEllipse(x, 18 + dy, 24, 7); g.lineStyle(2, OLF); g.strokeEllipse(x, 18 + dy, 24, 7);
        });
        g.fillStyle(0x6a4a14, 0.8); g.fillEllipse(20, 18, 16, 4);
    });
    // Atado de caña de azúcar
    mk('tpCane', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 52, 10);
        for (let i = 0; i < 7; i++) {
            const x0 = 14 + i * 6, x1 = 20 + i * 4, y1 = 6 + (i % 3) * 4;
            g.lineStyle(5, OLF); g.lineBetween(x0, 58, x1, y1);
            g.lineStyle(3, i % 2 ? 0x8aa04a : 0x9a8a3a); g.lineBetween(x0, 58, x1, y1);
        }
        g.lineStyle(1, 0x3a4a1a); for (let y = 16; y < 56; y += 9) g.lineBetween(15, y, 51, y + 1);
        g.lineStyle(3, 0x6a4a2a); g.lineBetween(13, 40, 53, 40);
    });
    // Costales de maíz, uno manchado
    mk('tpSacks', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 58, 10);
        [[18, 44, 22, 22], [44, 44, 22, 22], [31, 26, 24, 22]].forEach(([x, y, w, h]) => {
            g.fillStyle(0xb8a07a); g.fillEllipse(x, y, w, h); g.lineStyle(2, OLF); g.strokeEllipse(x, y, w, h);
            g.lineStyle(1, 0x8a7450); g.lineBetween(x - w / 3, y - 2, x + w / 3, y - 2);
        });
        g.fillStyle(0x8f0a1e, 0.8); g.fillEllipse(44, 50, 8, 4);
        g.fillStyle(0xd8b830); [[24, 57], [28, 58], [12, 56]].forEach(([x, y]) => g.fillCircle(x, y, 1.5));
    });
    // Pared de tablas con machetes, azadón y soga colgados
    mk('tpTools', T, T, g => {
        g.fillStyle(0x3a2412); g.fillRect(0, 0, T, T);
        g.lineStyle(1, 0x2a1a0c); [16, 32, 48].forEach(x => g.lineBetween(x, 0, x, T));
        g.fillStyle(0x4a2e18); g.fillRect(4, 10, 56, 5); g.lineStyle(1.5, OLF); g.strokeRect(4, 10, 56, 5);
        [[12, 0x9aa2aa], [24, 0x8a929a]].forEach(([x, c]) => {
            const blade = [{ x: x - 2, y: 22 }, { x: x + 3, y: 22 }, { x: x + 6, y: 50 }, { x: x + 1, y: 52 }];
            g.fillStyle(0x3a2414); g.fillRect(x - 2, 14, 4, 8);
            g.fillStyle(c); g.fillPoints(blade, true); g.lineStyle(1.5, OLF); g.strokePoints(blade, true);
        });
        g.lineStyle(3, 0x8a6a3a); g.lineBetween(40, 14, 40, 52); g.fillStyle(0x7a7f88); g.fillRect(34, 50, 12, 5);
        g.lineStyle(2, 0xb8a07a); g.strokeCircle(52, 30, 7); g.strokeCircle(52, 32, 5);
        g.fillStyle(0x8f0a1e, 0.85); g.fillRect(17, 46, 3, 8);
        g.fillStyle(0x000000, 0.35); g.fillRect(0, 56, T, 8);
    });
    // Pilar de madera con un farol colgado
    mk('tpPost', T, T, g => {
        g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 58, 30, 8);
        g.fillStyle(0x5a3a1e); g.fillRect(26, 0, 12, 58); g.lineStyle(2, OLF); g.strokeRect(26, 0, 12, 58);
        g.lineStyle(1, 0x3a2412); g.lineBetween(30, 4, 30, 54); g.lineBetween(35, 10, 34, 50);
        g.fillStyle(0x7a7f88); g.fillRect(38, 18, 8, 2);
        g.fillStyle(0x2a2d33); g.fillRect(42, 20, 10, 14); g.fillStyle(0xffd24a, 0.9); g.fillRect(44, 23, 6, 8);
        g.lineStyle(1.5, OLF); g.strokeRect(42, 20, 10, 14);
    });
    // Niebla del río que cruza el tablero
    mk('fog', 256, 128, g => {
        for (let i = 0; i < 10; i++) { g.fillStyle(0xc8d4dc, 0.03); g.fillEllipse(128, 64, 256 - i * 22, 128 - i * 11); }
    });

    // Luz roja que acompaña al asesino
    mk('light', 256, 256, g => {
        for (let r = 128; r > 0; r -= 8) { g.fillStyle(0xff1030, 0.03); g.fillCircle(128, 128, r); }
    });

    // Mancha caricaturesca
    mk('splat', T, T, g => {
        g.fillStyle(0x8f0a1e, 0.9);
        g.fillEllipse(32, 34, 40, 26);
        [[12, 26, 6], [52, 30, 5], [20, 50, 5], [46, 48, 4], [32, 14, 4], [56, 42, 3]]
            .forEach(([x, y, r]) => g.fillCircle(x, y, r));
        g.fillStyle(0xc2172f, 0.6); g.fillEllipse(28, 30, 16, 8);
    });

    mk('px', 6, 6, g => { g.fillStyle(0xffffff); g.fillRect(0, 0, 6, 6); });
    // Indicador de fiesta sobre las víctimas: notas musicales de colores y burbujas
    // (con el color ya dibujado: el tinte no funciona en el modo Canvas)
    const note = (key, color) => mk(key, 16, 20, g => {
        g.fillStyle(0x000000, 0.7); g.fillEllipse(6, 16, 10, 7); g.fillRect(9, 2, 3, 15);
        g.fillStyle(color); g.fillEllipse(5, 15, 8, 6); g.fillRect(8, 2, 2, 13);
        g.fillTriangle(8, 2, 15, 6, 8, 8);
    });
    note('partyNotePink', 0xff4fb8); note('partyNoteGreen', 0x7dff4a);
    const heart = (key, color) => mk(key, 16, 16, g => {
        g.fillStyle(0x000000, 0.7); g.fillCircle(5, 6, 4.5); g.fillCircle(11, 6, 4.5); g.fillTriangle(0.8, 7.5, 15.2, 7.5, 8, 15.5);
        g.fillStyle(color); g.fillCircle(5, 6, 3.5); g.fillCircle(11, 6, 3.5); g.fillTriangle(1.8, 7.2, 14.2, 7.2, 8, 14);
        g.fillStyle(0xffffff, 0.7); g.fillCircle(4, 4.8, 1.2);
    });
    heart('partyHeartRed', 0xff1f3d); heart('partyHeartPink', 0xff7ac8);
    mk('partyBubble', 10, 10, g => {
        g.lineStyle(1.5, 0xffe46a, 0.95); g.strokeCircle(5, 5, 3.5);
        g.fillStyle(0xfff6c8, 0.9); g.fillCircle(3.8, 3.8, 1);
    });
    mk('ring', 72, 72, g => { g.lineStyle(4, 0xff1f3d, 1); g.strokeCircle(36, 36, 32); });

    // Viñeta oscura
    const tex = scene.textures.createCanvas('vignette', W, H);
    const ctx = tex.getContext();
    const grad = ctx.createRadialGradient(W / 2, H / 2 + 20, 180, W / 2, H / 2, 520);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.78)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    tex.refresh();
}
