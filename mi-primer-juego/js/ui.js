// Utilidades de interfaz compartidas
function makeButton(scene, x, y, label, onClick, opts = {}) {
    const w = opts.w || 300, h = opts.h || 52, size = opts.size || '22px';
    const bg = scene.add.rectangle(x, y, w, h, COLORS.panel)
        .setStrokeStyle(2, COLORS.neon)
        .setInteractive({ useHandCursor: true });
    const txt = scene.add.text(x, y, label, {
        fontFamily: FONT_BODY, fontSize: size, color: '#efe3c8', fontStyle: '600'
    }).setOrigin(0.5);
    const btn = {
        bg, txt, onClick,
        setFocus(f) {
            bg.setFillStyle(f ? COLORS.red : COLORS.panel);
            bg.setStrokeStyle(2, f ? COLORS.lime : COLORS.neon);
            txt.setColor(f ? '#ffffff' : '#efe3c8');
        },
        setLabel(l) { txt.setText(l); },
        setDepth(d) { bg.setDepth(d); txt.setDepth(d + 1); return btn; }
    };
    bg.on('pointerover', () => { if (opts.onHover) opts.onHover(); else btn.setFocus(true); });
    bg.on('pointerout', () => { if (!opts.onHover) btn.setFocus(false); });
    bg.on('pointerdown', () => { Sfx.play('click'); btn.onClick(); });
    return btn;
}

// Navegación con teclado (flechas + Enter) para listas de botones
function setupMenuNav(scene, buttons, onBack, start = 0) {
    let index = 0;
    const focus = i => {
        index = (i + buttons.length) % buttons.length;
        buttons.forEach((b, j) => b.setFocus(j === index));
    };
    buttons.forEach((b, i) => b.bg.on('pointerover', () => focus(i)));
    focus(start);
    scene.input.keyboard.on('keydown', e => {
        // Mientras hay una ventana abierta encima (p. ej. el código), el menú no responde
        if (scene.navLocked) return;
        if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { focus(index - 1); Sfx.play('click'); }
        else if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { focus(index + 1); Sfx.play('click'); }
        else if (e.code === 'Enter' || e.code === 'Space') { Sfx.play('click'); buttons[index].onClick(); }
        else if (e.code === 'Escape' && onBack) onBack();
    });
}

// Fondo minimalista de Quito de noche: cielo morado, luna, el Pichincha con las luces de los barrios subiendo
// por las laderas, El Panecillo con su Virgen alada y la silueta del centro histórico (cúpulas, campanarios
// y las torres góticas de la Basílica). Lo usan el menú y todas las pantallas fuera del juego.
function drawQuitoBackdrop(scene) {
    scene.cameras.main.setBackgroundColor(0x07040c);
    if (!scene.textures.exists('quitoSky')) {
        const t = scene.textures.createCanvas('quitoSky', W, H), c = t.getContext();
        const gr = c.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#05030b'); gr.addColorStop(0.3, '#120926'); gr.addColorStop(0.5, '#2c1232'); gr.addColorStop(0.75, '#4a1430'); gr.addColorStop(1, '#3a0f1c');
        c.fillStyle = gr; c.fillRect(0, 0, W, H);
        t.refresh();
    }
    scene.add.image(W / 2, H / 2, 'quitoSky');
    let seed = 11;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

    // Estrellas; algunas titilan
    for (let i = 0; i < 46; i++) {
        const s = scene.add.circle(rnd() * W, 10 + rnd() * 240, rnd() < 0.2 ? 1.4 : 0.8, 0xf4ecff, 0.4 + rnd() * 0.4);
        if (i % 3 === 0) scene.tweens.add({ targets: s, alpha: 0.1, duration: 900 + (i * 137) % 1400, yoyo: true, repeat: -1, delay: (i * 211) % 1500 });
    }
    // Luna con halo
    const mx = 646, my = 94;
    for (let r = 74; r > 26; r -= 8) scene.add.circle(mx, my, r, 0xe8dcc8, 0.025);
    scene.add.circle(mx, my, 24, 0xe8dcc8, 0.92);
    scene.add.circle(mx + 8, my - 6, 5, 0xcfc2ac, 0.8);
    scene.add.circle(mx - 7, my + 8, 3.5, 0xcfc2ac, 0.7);

    const g = scene.add.graphics();
    // El Pichincha al fondo
    const ridge = [[0, 336], [70, 304], [130, 270], [178, 240], [214, 256], [256, 232], [298, 258], [372, 292], [452, 276],
        [516, 250], [560, 266], [636, 304], [716, 290], [800, 314]];
    const ridgeY = x => {
        for (let i = 1; i < ridge.length; i++) {
            const [x0, y0] = ridge[i - 1], [x1, y1] = ridge[i];
            if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
        }
        return ridge[ridge.length - 1][1];
    };
    g.fillStyle(0x110818);
    g.fillPoints([...ridge.map(([x, y]) => ({ x, y })), { x: W, y: H }, { x: 0, y: H }], true);
    // Luces de las casas trepando por las laderas (más juntas abajo)
    for (let i = 0; i < 260; i++) {
        const x = rnd() * W, top = ridgeY(x) + 26;
        const y = top + Math.pow(rnd(), 0.55) * (500 - top);
        if (y > 500) continue;
        g.fillStyle(rnd() < 0.15 ? 0xff6a4a : 0xffc870, 0.35 + rnd() * 0.5);
        g.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    // El Panecillo, con la Virgen alada en la cima
    // (a la izquierda, para que no lo tapen los botones ni el asesino del menú)
    g.fillStyle(0x0a0510);
    g.fillPoints([{ x: -40, y: H }, { x: 10, y: 410 }, { x: 50, y: 386 }, { x: 80, y: 380 }, { x: 115, y: 388 }, { x: 170, y: 422 }, { x: 240, y: H }], true);
    for (let r = 40; r > 8; r -= 7) scene.add.circle(80, 348, r, 0xbfd0ff, 0.03);
    const v = scene.add.graphics();
    v.fillStyle(0x4a3e5e);
    v.fillRect(74, 368, 12, 12);                                    // pedestal
    v.fillTriangle(73, 369, 87, 369, 80, 332);                      // cuerpo
    v.fillTriangle(78, 340, 60, 324, 73, 352);                      // alas
    v.fillTriangle(82, 340, 100, 324, 87, 352);
    v.fillCircle(80, 330, 3.2);                                      // cabeza
    v.lineStyle(1, 0xaab8e8, 0.7); v.strokeCircle(80, 328, 5.5);    // corona de estrellas
    // Centro histórico: casas coloniales, cúpulas, campanarios y la Basílica
    const ink = 0x050207;
    g.fillStyle(ink);
    let x = 0;
    while (x < W) {
        const w = 26 + Math.floor(rnd() * 34), h = 34 + Math.floor(rnd() * 44);
        g.fillRect(x, 560 - h, w, h + 80);
        g.fillTriangle(x - 3, 560 - h, x + w + 3, 560 - h, x + w / 2, 560 - h - 9);   // techo de teja
        x += w;
    }
    // Iglesia con cúpula
    g.fillRect(400, 470, 64, 100); g.fillCircle(432, 470, 24); g.fillRect(430, 436, 4, 12); g.fillRect(426, 440, 12, 3);
    // Campanario
    g.fillRect(300, 446, 22, 120); g.fillTriangle(296, 446, 326, 446, 311, 420); g.fillRect(310, 410, 2, 12);
    // Basílica: dos torres góticas con agujas, la nave en medio y su rosetón
    g.fillRect(586, 410, 24, 160); g.fillRect(650, 410, 24, 160);
    g.fillTriangle(582, 410, 614, 410, 598, 360); g.fillTriangle(646, 410, 678, 410, 662, 360);
    g.fillRect(610, 452, 40, 118); g.fillTriangle(606, 452, 654, 452, 630, 424);
    g.fillRect(674, 470, 70, 100); g.fillRect(700, 430, 14, 50); g.fillTriangle(697, 430, 717, 430, 707, 402);
    g.fillStyle(0x8f0a1e, 0.55); g.fillCircle(630, 470, 7);
    g.fillStyle(ink); g.fillRect(629, 463, 2, 14); g.fillRect(623, 469, 14, 2);
    // Ventanas encendidas; unas cuantas parpadean
    for (let i = 0; i < 70; i++) {
        const wx = Math.round(rnd() * W), wy = 500 + Math.round(rnd() * 70);
        const red = rnd() < 0.12;
        const win = scene.add.rectangle(wx, wy, 3, 4, red ? 0xff3a3a : 0xffcc66, red ? 0.75 : 0.35 + rnd() * 0.4);
        if (i % 9 === 0) scene.tweens.add({ targets: win, alpha: 0.05, duration: 80, yoyo: true, repeat: -1, repeatDelay: 1500 + i * 70, hold: 200 });
    }
    // Calle al frente y neblina baja que cruza la ciudad
    g.fillStyle(0x040206); g.fillRect(0, 590, W, 50);
    for (let i = 0; i < 3; i++) {
        const f = scene.add.image(i * 330, 560 + i * 18, 'fog').setScale(2.2, 0.8).setAlpha(0.35);
        scene.tweens.add({ targets: f, x: f.x + 140, duration: 14000 + i * 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    scene.add.image(W / 2, H / 2, 'vignette').setDepth(100);
}

function addTitle(scene, text, y, size = '64px') {
    const t = scene.add.text(W / 2, y, text, {
        fontFamily: FONT_TITLE, fontSize: size, color: '#c8102e'
    }).setOrigin(0.5).setShadow(3, 3, '#3a0008', 0, false, true);
    addDrips(scene, t);
    return t;
}

// Gotas de sangre que escurren bajo un texto
function addDrips(scene, t, depth) {
    const b = t.getBounds();
    const g = scene.add.graphics();
    if (depth !== undefined) g.setDepth(depth);
    const drops = [];
    const n = Math.max(4, Math.round(b.width / 55));
    const bottom = b.bottom - b.height * 0.22;
    for (let i = 0; i < n; i++) {
        const x = b.left + b.width * (0.08 + 0.84 * ((i + 0.5) / n)) + ((i * 37) % 13 - 6);
        const len = 8 + ((i * 53) % 26);
        const w = 3 + (i % 3);
        g.fillStyle(0x8f0a1e);
        g.fillRect(x - w / 2, bottom, w, len);
        g.fillCircle(x, bottom + len, w * 0.9);
        g.fillStyle(0xc8102e);
        g.fillRect(x - w / 2 + 0.5, bottom, w - 2, len * 0.7);
        const drip = scene.add.circle(x, bottom + len, w * 0.7, 0x8f0a1e);
        if (depth !== undefined) drip.setDepth(depth);
        drops.push(drip);
        scene.tweens.add({
            targets: drip, y: drip.y + 30 + (i % 4) * 10, alpha: 0, duration: 1400,
            delay: 600 + i * 450, repeat: -1, repeatDelay: 1800 + (i * 311) % 1500, ease: 'Quad.easeIn'
        });
    }
    if (depth !== undefined) t.setDepth(depth + 1);
    return { destroy() { g.destroy(); drops.forEach(d => d.destroy()); } };
}
