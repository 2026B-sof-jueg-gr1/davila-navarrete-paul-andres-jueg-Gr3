// Cinemática al inicio de cada nivel (guiones en js/story.js). Se lanza encima de la escena del juego.
// El escenario del nivel queda de fondo (la cámara del nivel se mueve y se acerca) y delante actúan los personajes:
// entran caminando, hablan con globos, se asustan, aparecen objetos, cae la lluvia... Los subtítulos narran abajo.
// Espacio/Enter/toque: siguiente toma; Esc: saltar.
class CutsceneScene extends Phaser.Scene {
    constructor() { super('Cutscene'); }

    create(data) {
        this.host = data.host;
        this.shots = data.shots || [];
        this.index = -1;
        this.done = false;
        this.typing = false;
        this.typer = null;
        this.auto = null;
        this.actors = {};
        this.overlays = [];
        const barTop = 78, barBot = 150;
        this.view = { top: barTop, bottom: H - barBot };
        this.floor = H - barBot - 6;
        this.makeTextures();

        // Escenario del nivel oscurecido para que resalten los personajes
        this.tint = this.add.rectangle(W / 2, H / 2, W, H, 0x05020a, 0).setDepth(0);
        this.tweens.add({ targets: this.tint, fillAlpha: 0.45, duration: 450 });
        this.ground = this.add.rectangle(W / 2, this.floor - 20, W, 70, 0x000000, 0).setDepth(1);
        this.tweens.add({ targets: this.ground, fillAlpha: 0.35, duration: 450 });

        this.topBar = this.add.rectangle(W / 2, -barTop / 2, W, barTop, 0x000000).setDepth(20);
        this.botBar = this.add.rectangle(W / 2, H + barBot / 2, W, barBot, 0x000000).setDepth(20);
        this.tweens.add({ targets: this.topBar, y: barTop / 2, duration: 450, ease: 'Quad.easeOut' });
        this.tweens.add({ targets: this.botBar, y: H - barBot / 2, duration: 450, ease: 'Quad.easeOut' });

        // Rótulo de crónica roja arriba a la izquierda (lugar y hora) y el número de nivel a la derecha
        this.mark = this.add.rectangle(30, barTop / 2, 8, 22, COLORS.neon).setOrigin(0, 0.5).setAlpha(0).setDepth(21);
        this.tag = this.add.text(46, barTop / 2, '', {
            fontFamily: FONT_BODY, fontSize: '14px', color: '#efe3c8', fontStyle: '800', letterSpacing: 2
        }).setOrigin(0, 0.5).setAlpha(0).setDepth(21);
        this.label = this.add.text(W - 28, barTop / 2, data.label || '', {
            fontFamily: FONT_BODY, fontSize: '13px', color: '#ff2a45', fontStyle: '600', letterSpacing: 1
        }).setOrigin(1, 0.5).setAlpha(0).setDepth(21);
        this.tweens.add({ targets: [this.mark, this.tag, this.label], alpha: 1, duration: 400, delay: 300 });

        this.face = this.add.image(86, H - 8, '__DEFAULT').setOrigin(0.5, 1).setVisible(false).setDepth(21);
        this.who = this.add.text(170, H - 136, '', { fontFamily: FONT_TITLE, fontSize: '26px', color: '#c8102e' })
            .setShadow(2, 2, '#3a0008', 0, false, true).setDepth(21);
        this.caption = this.add.text(170, H - 104, '', {
            fontFamily: FONT_BODY, fontSize: '18px', color: '#efe3c8', lineSpacing: 6, wordWrap: { width: W - 210 }
        }).setDepth(21);
        this.add.text(W - 20, H - 12, 'Espacio: siguiente    Esc: saltar', {
            fontFamily: FONT_BODY, fontSize: '12px', color: '#efe3c8'
        }).setOrigin(1, 1).setAlpha(0.45).setDepth(21);

        // Zona invisible que cubre todo: recibe los toques y no deja que lleguen a los botones del nivel
        this.add.zone(W / 2, H / 2, W, H).setInteractive().on('pointerdown', () => this.advance());
        this.input.keyboard.on('keydown', e => { if (e.code === 'Escape') this.finish(); else this.advance(); });
        Sfx.play('drone');
        this.time.delayedCall(550, () => { if (this.index < 0) this.advance(); });
    }

    // Texturas propias de las cinemáticas: resplandores y la portada del periódico
    makeTextures() {
        const glow = (key, color) => {
            if (this.textures.exists(key)) return;
            const g = this.make.graphics({ add: false });
            for (let r = 100; r > 0; r -= 6) { g.fillStyle(color, 0.035); g.fillCircle(100, 100, r); }
            g.generateTexture(key, 200, 200); g.destroy();
        };
        glow('csWarm', 0xffb040); glow('csRed', 0xff1030); glow('csCold', 0xbfd0ff); glow('csBlue', 0x2a5aff);
        if (!this.textures.exists('csNews')) {
            const t = this.textures.createCanvas('csNews', 300, 210), c = t.getContext();
            c.fillStyle = '#e8dfc8'; c.fillRect(0, 0, 300, 210);
            c.fillStyle = '#b3123a'; c.fillRect(0, 0, 300, 46);
            c.fillStyle = '#ffffff'; c.font = 'bold 34px Impact, sans-serif'; c.textAlign = 'center'; c.fillText('CRÓNICA ROJA', 150, 37);
            c.fillStyle = '#1a1010'; c.font = 'bold 19px Impact, sans-serif';
            c.fillText('¿QUIÉN SE LLEVA A', 196, 80); c.fillText('LOS ESTUDIANTES?', 196, 104);
            c.font = '11px sans-serif'; c.fillText('Testigos señalan a una patrulla', 196, 128); c.fillText('cerca de la Universidad Central.', 196, 144);
            c.fillStyle = '#2a2020'; c.fillRect(14, 58, 86, 120);
            const cop = this.textures.get('cop').getSourceImage();
            c.drawImage(cop, 18, 60, 78, 112);

            c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 160; y < 205; y += 8) c.fillRect(110, y, 176, 3);
            c.strokeStyle = '#1a1010'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, 297, 207);
            c.save(); c.translate(160, 170); c.rotate(-0.15);
            c.strokeStyle = '#c8102e'; c.lineWidth = 4; c.strokeRect(-80, -20, 160, 40);
            c.fillStyle = '#c8102e'; c.font = 'bold 26px Impact, sans-serif'; c.fillText('NO PUBLICAR', 0, 9);
            c.restore();
            t.refresh();
        }
    }

    // Termina de escribir el subtítulo actual, o pasa a la siguiente toma
    advance() {
        if (this.done) return;
        if (this.typing) { this.completeText(); return; }
        if (this.auto) { this.auto.remove(); this.auto = null; }
        this.index++;
        if (this.index >= this.shots.length) { this.finish(); return; }
        this.show(this.shots[this.index]);
    }

    show(shot) {
        // Cámara del nivel: centra el punto entre las dos barras sin salirse del lienzo
        const cam = this.host.cameras.main;
        const z = shot.zoom || 1;
        const f = this.host.cutsceneFocus(shot.at || 'board');
        const halfW = W / (2 * z), halfH = H / (2 * z);
        const lift = (H / 2 - (this.view.top + this.view.bottom) / 2) / z;
        cam.pan(Phaser.Math.Clamp(f.x, halfW, W - halfW), Phaser.Math.Clamp(f.y + lift, halfH, H - halfH), 1100, 'Sine.easeInOut', true);
        cam.zoomTo(z, 1100, 'Sine.easeInOut', true);
        if (shot.tag) this.tag.setText(shot.tag);

        // Personajes: se limpia el escenario si la toma lo pide, entran los nuevos y actúan
        if (shot.clear) this.clearStage();
        (shot.cast || []).forEach(c => this.addActor(c));
        (shot.do || []).forEach(a => this.time.delayedCall(a.delay || 0, () => this.act(a)));

        // Retrato de quien habla
        this.tweens.killTweensOf(this.face);
        if (shot.face && this.textures.exists(shot.face)) {
            const src = this.textures.get(shot.face).getSourceImage();
            this.face.setTexture(shot.face).setScale(124 / src.height).setVisible(true).setAlpha(0).setX(64).setY(H - 8);
            this.tweens.add({ targets: this.face, alpha: 1, x: 86, duration: 320, ease: 'Quad.easeOut' });
            if (shot.fx === 'whisper') {
                Sfx.play('whisper');
                this.tweens.add({ targets: this.face, y: H - 14, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 320 });
                this.tweens.add({ targets: this.face, alpha: 0.4, duration: 60, yoyo: true, repeat: -1, repeatDelay: 700, delay: 500 });
                this.flashScreen(0x8f0a1e, 0.2, 700);
            }
        } else this.face.setVisible(false);

        // Subtítulo: se ajusta el texto completo una vez para que las palabras no salten de línea mientras se escribe
        const left = shot.face ? 170 : 40;
        this.who.setX(left).setText(shot.who || '');
        this.caption.setX(left).setY(shot.who ? H - 104 : H - 122).setWordWrapWidth(W - left - 40);
        this.full = this.caption.getWrappedText(shot.text || '').join('\n');
        this.hold = shot.hold || 0;
        this.shown = 0;
        this.caption.setText('');
        this.typing = true;
        if (!this.full.length) { this.completeText(); return; }
        this.typer = this.time.addEvent({
            delay: 24, repeat: this.full.length - 1, callback: () => {
                this.shown++;
                this.caption.setText(this.full.slice(0, this.shown));
                if (this.shown % 3 === 0 && this.full[this.shown - 1] !== ' ') Sfx.play('tick');
                if (this.shown >= this.full.length) this.completeText();
            }
        });
    }

    completeText() {
        if (this.typer) { this.typer.remove(); this.typer = null; }
        this.caption.setText(this.full);
        this.typing = false;
        // Avanza solo después de dar tiempo para leer (y para que terminen las acciones de la toma)
        this.auto = this.time.delayedCall(Math.max(1700 + this.full.length * 38, this.hold), () => { this.auto = null; this.advance(); });
    }

    // ---------- Personajes en escena ----------
    // c: { id, tex, x, y, scale, flip, from: 'left'|'right'|'fade'|'rise'|'drop'|'spin', delay, dur }
    addActor(c) {
        if (!this.textures.exists(c.tex)) return;
        if (this.actors[c.id]) this.removeActor(c.id);
        const src = this.textures.get(c.tex).getSourceImage();
        const isChar = src.height >= 150;
        const scale = c.scale || (isChar ? 0.95 : 2);
        const y = c.y !== undefined ? c.y : this.floor + 4;
        const img = this.add.image(c.x, y, c.tex).setOrigin(0.5, 1).setScale(scale).setDepth(c.depth || 5).setFlipX(!!c.flip);
        const a = this.actors[c.id] = { img, scale, isChar, extras: [], baseY: y };
        const delay = c.delay || 0;
        if (c.from === 'left' || c.from === 'right') {
            const startX = c.from === 'left' ? -120 : W + 120;
            img.x = startX; img.setFlipX(c.from === 'right' ? !c.flip : !!c.flip);
            this.time.delayedCall(delay, () => this.moveActor(a, c.x, c.dur, c.run, () => img.setFlipX(!!c.flip)));
        } else if (c.from === 'fade') {
            img.setAlpha(0); this.tweens.add({ targets: img, alpha: 1, duration: c.dur || 500, delay });
        } else if (c.from === 'rise') {
            img.setAlpha(0).y = y + 40; this.tweens.add({ targets: img, alpha: 1, y, duration: c.dur || 600, delay, ease: 'Back.easeOut' });
        } else if (c.from === 'drop') {
            img.y = y - 260; img.setAlpha(0);
            this.tweens.add({ targets: img, alpha: 1, duration: 100, delay });
            this.tweens.add({ targets: img, y, duration: c.dur || 600, delay, ease: 'Bounce.easeOut' });
        } else if (c.from === 'spin') {
            img.setScale(0).setAngle(-540);
            this.tweens.add({ targets: img, scale, angle: 0, duration: c.dur || 900, delay, ease: 'Cubic.easeOut' });
        } else if (delay) {
            img.setVisible(false); this.time.delayedCall(delay, () => img.setVisible(true));
        }
        // Los personajes respiran
        if (isChar) a.breath = this.tweens.add({ targets: img, scaleY: scale * 1.02, duration: 800 + (c.x % 7) * 60, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: delay + 600 });
    }

    // Camina (o corre) hasta x balanceándose; voltea hacia donde va
    moveActor(a, x, dur, run, onDone) {
        const img = a.img;
        if (!img.active) return;
        const dist = Math.abs(x - img.x);
        if (dist < 2) { if (onDone) onDone(); return; }
        img.setFlipX(x < img.x);
        const t = dur || dist / (run ? 0.42 : 0.2);
        const bob = this.tweens.add({ targets: img, y: a.baseY - (run ? 7 : 4), duration: run ? 90 : 150, yoyo: true, repeat: -1 });
        this.tweens.add({
            targets: img, x, duration: t, ease: 'Linear',
            onComplete: () => { bob.stop(); if (img.active) img.y = a.baseY; if (onDone) onDone(); }
        });
    }

    headY(a) { return a.img.y - a.img.displayHeight + (a.isChar ? 10 : 0); }

    removeActor(id) {
        const a = this.actors[id];
        if (!a) return;
        this.tweens.killTweensOf(a.img);
        a.extras.forEach(o => { if (o.stop) o.stop(); else if (o.destroy) o.destroy(); });
        a.img.destroy();
        delete this.actors[id];
    }

    clearStage() {
        Object.keys(this.actors).forEach(id => {
            const a = this.actors[id];
            delete this.actors[id];
            a.extras.forEach(o => { if (o.stop) o.stop(); else if (o.destroy) o.destroy(); });
            this.tweens.killTweensOf(a.img);
            this.tweens.add({ targets: a.img, alpha: 0, duration: 250, onComplete: () => a.img.destroy() });
        });
        this.overlays.forEach(o => { if (o.stop) o.stop(); else if (o.active) this.tweens.add({ targets: o, alpha: 0, duration: 250, onComplete: () => o.destroy() }); });
        this.overlays = [];
    }

    flashScreen(color, alpha, dur) {
        const r = this.add.rectangle(W / 2, H / 2, W, H, color, alpha).setDepth(15);
        this.tweens.add({ targets: r, alpha: 0, duration: dur, onComplete: () => r.destroy() });
    }

    // Globo de diálogo sobre un personaje
    bubble(a, text, dur = 1900) {
        const x = Phaser.Math.Clamp(a.img.x, 90, W - 90), y = Math.max(this.view.top + 30, this.headY(a) - 22);
        const t = this.add.text(x, y, text, {
            fontFamily: FONT_BODY, fontSize: '15px', color: '#140a0c', fontStyle: '800', align: 'center', wordWrap: { width: 170 }
        }).setOrigin(0.5).setDepth(9);
        const bg = this.add.graphics().setDepth(8);
        const w = t.width + 20, h = t.height + 12;
        bg.fillStyle(0xefe3c8); bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 9);
        bg.fillTriangle(x - 7, y + h / 2 - 1, x + 7, y + h / 2 - 1, Phaser.Math.Clamp(a.img.x, x - 30, x + 30), y + h / 2 + 11);
        bg.lineStyle(2, 0x140a0c); bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 9);
        [t, bg].forEach(o => { o.setScale(0); this.tweens.add({ targets: o, scale: 1, duration: 180, ease: 'Back.easeOut' }); });
        this.time.delayedCall(dur, () => this.tweens.add({ targets: [t, bg], alpha: 0, duration: 200, onComplete: () => { t.destroy(); bg.destroy(); } }));
        // El que habla se mueve un poco
        if (a.isChar) this.tweens.add({ targets: a.img, y: a.baseY - 3, duration: 90, yoyo: true, repeat: 3 });
    }

    // Acciones de la toma: { id, a, ...parámetros, delay }
    act(o) {
        const a = o.id ? this.actors[o.id] : null;
        if (o.id && (!a || !a.img.active)) return;
        const img = a && a.img;
        switch (o.a) {
            case 'walk': case 'run': this.moveActor(a, o.x, o.dur, o.a === 'run', o.face !== undefined ? () => img.setFlipX(o.face === 'left') : null); break;
            case 'exit': this.moveActor(a, o.dir === 'left' ? -150 : W + 150, o.dur, o.run, () => this.removeActor(o.id)); break;
            case 'face': img.setFlipX(o.dir === 'left'); break;
            case 'turn': img.setFlipX(!img.flipX); break;
            case 'say': this.bubble(a, o.text, o.dur); break;
            case 'shake':
                this.tweens.add({ targets: img, x: img.x + 2.5, duration: 55, yoyo: true, repeat: o.loop ? -1 : 10 });
                break;
            case 'jump': {
                Sfx.play('bump');
                this.tweens.add({ targets: img, y: a.baseY - 26, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
                const ex = this.add.text(img.x, this.headY(a) - 8, '!', { fontFamily: FONT_BODY, fontSize: '30px', color: '#ffffff', fontStyle: '800' })
                    .setOrigin(0.5).setDepth(9).setShadow(2, 2, '#000', 0, false, true);
                this.tweens.add({ targets: ex, y: ex.y - 20, alpha: 0, duration: 900, onComplete: () => ex.destroy() });
                break;
            }
            case 'fall': {
                Sfx.play('kill');
                if (a.breath) a.breath.stop();
                img.setTint(0xff3355);
                const sp = this.add.image(img.x, a.baseY - 6, 'splat').setDepth(4).setScale(0);
                a.extras.push(sp);
                this.tweens.add({ targets: sp, scale: 1.6, duration: 220, ease: 'Back.easeOut' });
                this.tweens.add({ targets: img, angle: 90, alpha: 0, y: a.baseY + 10, duration: 450, ease: 'Quad.easeIn' });
                break;
            }
            case 'notes': case 'hearts': {
                const texs = o.a === 'hearts' ? ['partyHeartRed', 'partyHeartPink'] : ['partyNotePink', 'partyNoteGreen'];
                texs.forEach((tx, i) => {
                    const y0 = this.headY(a);
                    const n = this.add.image(img.x - 12 + i * 24, y0, tx).setDepth(7).setScale(2);
                    a.extras.push(n);
                    a.extras.push(this.tweens.add({
                        targets: n, x: n.x + (i ? 14 : -14), y: y0 - 40, alpha: { from: 1, to: 0 }, duration: 1300, delay: i * 650, repeat: -1,
                        onRepeat: () => { n.x = img.x - 12 + i * 24; }
                    }));
                });
                break;
            }
            case 'juggle': {
                [0xff1f3d, 0xffd23a, 0x3ad86a].forEach((c, i) => {
                    const b = this.add.circle(img.x, this.headY(a), 6, c).setStrokeStyle(2, 0x140a0c).setDepth(7);
                    a.extras.push(b);
                    const st = { t: i / 3 };
                    a.extras.push(this.tweens.add({
                        targets: st, t: st.t + 1, duration: 1100, repeat: -1,
                        onUpdate: () => { const k = st.t * Math.PI * 2; b.x = img.x + Math.cos(k) * 30; b.y = this.headY(a) - 20 - Math.abs(Math.sin(k)) * 46; }
                    }));
                });
                break;
            }
            case 'float':
                a.baseY = img.y;
                this.tweens.add({ targets: img, y: img.y - 12, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
                this.tweens.add({ targets: img, alpha: 0.55, duration: 60, yoyo: true, repeat: -1, repeatDelay: 900 });
                break;
            case 'glow': {
                const key = o.color === 'red' ? 'csRed' : o.color === 'cold' ? 'csCold' : 'csWarm';
                const gl = this.add.image(img.x + (o.dx || 0), img.y - img.displayHeight * (o.dy !== undefined ? o.dy : 0.5), key)
                    .setDepth(img.depth - 1).setBlendMode(Phaser.BlendModes.ADD).setScale(o.size || 1.4).setAlpha(0);
                a.extras.push(gl);
                this.tweens.add({ targets: gl, alpha: 1, duration: 400 });
                a.extras.push(this.tweens.add({ targets: gl, scale: (o.size || 1.4) * 1.08, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
                break;
            }
            case 'loom':
                // Aparece de la oscuridad, crece y una luz roja lo envuelve
                Sfx.play('appear');
                img.setAlpha(0).setScale(a.scale * 0.85);
                this.tweens.add({ targets: img, alpha: 1, scale: a.scale * 1.08, duration: 900, ease: 'Quad.easeOut' });
                this.act({ id: o.id, a: 'glow', color: 'red', size: 1.8 });
                break;
            case 'sharpen': {
                this.tweens.add({ targets: img, angle: 3, duration: 120, yoyo: true, repeat: 7 });
                for (let i = 0; i < 6; i++) this.time.delayedCall(i * 240, () => {
                    if (!img.active) return;
                    for (let k = 0; k < 4; k++) {
                        const sp = this.add.circle(img.x + img.displayWidth * 0.3, img.y - img.displayHeight * 0.3, 2, 0xffe08a).setDepth(7);
                        this.tweens.add({ targets: sp, x: sp.x + 10 + k * 6, y: sp.y - 8 + k * 5, alpha: 0, duration: 300, onComplete: () => sp.destroy() });
                    }
                    Sfx.play('tick');
                });
                break;
            }
            case 'smoke':
                for (let i = 0; i < 8; i++) this.time.delayedCall(i * 220, () => {
                    if (!img.active) return;
                    const p = this.add.circle(img.x + (o.dx || 0), img.y - img.displayHeight * 0.7, 10, 0x9aa2aa, 0.6).setDepth(6);
                    this.tweens.add({ targets: p, y: p.y - 60, x: p.x + 10, scale: 2.4, alpha: 0, duration: 1100, onComplete: () => p.destroy() });
                });
                Sfx.play('thud');
                break;
            case 'dark': {
                // Fondo oscuro detrás de la escena (el plató del periodista)
                const r = this.add.rectangle(W / 2, (this.view.top + this.view.bottom) / 2, W, this.view.bottom - this.view.top, 0x1d1917, 0).setDepth(2);
                this.tweens.add({ targets: r, fillAlpha: 1, duration: 600 });
                this.overlays.push(r);
                break;
            }
            case 'push':
                // Acercamiento lento, como una cámara que se mete en la escena
                this.tweens.add({ targets: img, scale: a.scale * 1.06, duration: 9000, ease: 'Sine.easeInOut' });
                break;
            case 'siren': {
                const red = this.add.image(img.x - 30, img.y - img.displayHeight * 0.6, 'csRed').setDepth(img.depth - 1).setBlendMode(Phaser.BlendModes.ADD).setScale(1.6);
                const blue = this.add.image(img.x + 30, img.y - img.displayHeight * 0.6, 'csBlue').setDepth(img.depth - 1).setBlendMode(Phaser.BlendModes.ADD).setScale(1.6).setAlpha(0);
                a.extras.push(red, blue);
                a.extras.push(this.tweens.add({ targets: red, alpha: 0, duration: 260, yoyo: true, repeat: -1 }));
                a.extras.push(this.tweens.add({ targets: blue, alpha: 1, duration: 260, yoyo: true, repeat: -1 }));
                break;
            }
            case 'photo': Sfx.play('hit'); this.flashScreen(0xffffff, 0.6, 250); break;
            case 'flash': Sfx.play('kill'); this.flashScreen(0x8f0a1e, 0.45, 500); this.cameras.main.shake(250, 0.01); break;
            case 'lightning':
                Sfx.play('thud');
                this.flashScreen(0xdce8ff, 0.55, 140);
                this.time.delayedCall(220, () => this.flashScreen(0xdce8ff, 0.35, 160));
                break;
            case 'blackout': {
                const r = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0).setDepth(14);
                this.overlays.push(r);
                this.tweens.add({ targets: r, fillAlpha: 0.85, duration: 120, yoyo: true, repeat: 2, hold: 140 });
                break;
            }
            case 'rain': {
                const drops = [];
                for (let i = 0; i < 60; i++) {
                    const d = this.add.rectangle((i * 67) % (W + 120) - 60, this.view.top + (i * 37) % 400, 2, 16, 0xaec4e8, 0.45).setAngle(14).setDepth(12);
                    drops.push(d);
                    this.overlays.push(this.tweens.add({
                        targets: d, y: this.view.bottom + 10, x: d.x - 100, duration: 650 + (i % 5) * 60, repeat: -1,
                        onRepeat: () => { d.y = this.view.top - 10; d.x = (i * 67) % (W + 120) - 60; }
                    }));
                }
                this.overlays.push(...drops);
                break;
            }
            case 'rec': {
                // Visor de cámara: lo que se ve es una grabación
                const g = this.add.graphics().setDepth(12);
                g.lineStyle(3, 0xefe3c8, 0.9);
                const x0 = 120, y0 = this.view.top + 24, x1 = W - 120, y1 = this.view.bottom - 18, L = 30;
                [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, sx, sy]) => {
                    g.lineBetween(x, y, x + L * sx, y); g.lineBetween(x, y, x, y + L * sy);
                });
                const dot = this.add.circle(x0 + 26, y0 + 26, 7, 0xff1f3d).setDepth(12);
                const txt = this.add.text(x0 + 42, y0 + 26, 'REC  03:12:47', { fontFamily: FONT_BODY, fontSize: '16px', color: '#efe3c8', fontStyle: '800' })
                    .setOrigin(0, 0.5).setDepth(12);
                const bat = this.add.text(x1 - 20, y0 + 26, 'BATERÍA 3%', { fontFamily: FONT_BODY, fontSize: '13px', color: '#ff2a45', fontStyle: '800' })
                    .setOrigin(1, 0.5).setDepth(12);
                const noise = this.add.rectangle(W / 2, H / 2, W, H, 0x9aa2aa, 0.06).setDepth(11);
                this.overlays.push(g, dot, txt, bat, noise,
                    this.tweens.add({ targets: dot, alpha: 0.1, duration: 500, yoyo: true, repeat: -1 }),
                    this.tweens.add({ targets: noise, fillAlpha: 0.13, duration: 70, yoyo: true, repeat: -1 }));
                break;
            }
            case 'sepia': {
                // Recuerdo: tono café y bordes oscuros
                const r = this.add.rectangle(W / 2, H / 2, W, H, 0x6a4a1a, 0).setDepth(11).setBlendMode(Phaser.BlendModes.MULTIPLY);
                const v = this.add.rectangle(W / 2, H / 2, W, H, 0x3a2410, 0).setDepth(11);
                const t = this.add.text(W / 2, this.view.top + 26, '1994', { fontFamily: FONT_TITLE, fontSize: '30px', color: '#e8c890' })
                    .setOrigin(0.5).setDepth(12).setAlpha(0);
                this.tweens.add({ targets: r, fillAlpha: 0.9, duration: 500 });
                this.tweens.add({ targets: v, fillAlpha: 0.3, duration: 500 });
                this.tweens.add({ targets: t, alpha: 1, duration: 500 });
                this.overlays.push(r, v, t);
                break;
            }
        }
    }

    finish() {
        if (this.done) return;
        this.done = true;
        if (this.typer) this.typer.remove();
        if (this.auto) this.auto.remove();
        const cam = this.host.cameras.main, host = this.host;
        cam.pan(W / 2, H / 2, 500, 'Sine.easeInOut', true);
        cam.zoomTo(1, 500, 'Sine.easeInOut', true);
        this.clearStage();
        this.tweens.add({ targets: this.topBar, y: -this.topBar.height / 2, duration: 400, ease: 'Quad.easeIn' });
        this.tweens.add({ targets: this.botBar, y: H + this.botBar.height / 2, duration: 400, ease: 'Quad.easeIn' });
        this.tweens.add({ targets: [this.tint, this.ground, this.face, this.who, this.caption, this.tag, this.label, this.mark], alpha: 0, duration: 300 });
        this.time.delayedCall(520, () => {
            cam.setZoom(1);
            cam.centerOn(W / 2, H / 2);
            this.scene.stop();
            // Un instante después, para que la tecla que cerró la cinemática no llegue también al nivel
            host.time.delayedCall(60, () => { if (host.afterCutscene) host.afterCutscene(); });
        });
    }
}
