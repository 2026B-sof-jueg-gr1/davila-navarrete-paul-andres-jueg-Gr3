class MenuScene extends Phaser.Scene {
    constructor() { super('Menu'); }

    create() {
        generateTextures(this);
        // La primera vez que se abre el juego, el periodista se presenta
        if (!GameSettings.introSeen) { this.scene.start('Intro', { next: 'Menu' }); return; }
        drawQuitoBackdrop(this);

        // Rótulo de periódico sensacionalista sobre el título
        this.add.rectangle(W / 2, 58, 440, 26, COLORS.neon);
        this.add.text(W / 2, 58, 'HISTORIAS DE TERROR ECUATORIANAS', {
            fontFamily: FONT_BODY, fontSize: '14px', color: '#0c060e', fontStyle: '800', letterSpacing: 3
        }).setOrigin(0.5);
        addTitle(this, 'Crónicas sin publicar', 128, '64px');
        this.add.text(W / 2, 214, 'Las historias que no me dejaron publicar', {
            fontFamily: FONT_BODY, fontSize: '18px', color: '#efe3c8'
        }).setOrigin(0.5).setAlpha(0.85);

        // Asesino del último nivel jugado (por ejemplo, el Sargento con gorro de Papá Noel); si no hay, el del primer caso
        const last = lastPlayedLevel();
        const lastWorld = last ? WORLDS[last.world] : WORLDS[0];
        const killerTex = (last && lastWorld.levels[last.level].killerTex) || lastWorld.killerTex;
        // Ambos personajes apoyados en la misma línea de piso (origen en los pies), frente a la ciudad
        const floorY = 528;
        const killer = this.add.image(150, floorY, killerTex).setOrigin(0.5, 1);
        this.tweens.add({ targets: killer, scaleY: 1.04, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        const victim = this.add.image(660, floorY, 'victimA').setOrigin(0.5, 1).setFlipX(true);
        this.tweens.add({ targets: victim, x: 664, duration: 60, yoyo: true, repeat: -1 });

        // "Continue" aparece si hay un último nivel jugado guardado
        const actions = [];
        if (last) actions.push([`Continuar  (Nivel ${last.world + 1}-${last.level + 1})`, () => this.scene.start('Game', last)]);
        actions.push(['Jugar', () => this.scene.start('LevelSelect')]);
        actions.push(['Cómo jugar', () => this.scene.start('HowTo')]);
        actions.push(['Opciones', () => this.scene.start('Options')]);
        const step = last ? 58 : 64, top = last ? 282 : 290;
        const buttons = actions.map(([label, fn], i) => makeButton(this, W / 2, top + i * step, label, fn, { w: 320, h: last ? 48 : 52 }));
        setupMenuNav(this, buttons);

        const best = GameSettings.best ? `Récord: ${GameSettings.best} puntos` : 'Todavía no hay récord';
        this.add.text(W / 2, last ? 524 : 486, best, { fontFamily: FONT_BODY, fontSize: '18px', color: '#ff2a45' }).setOrigin(0.5);
        this.add.text(W / 2, H - 30, 'Flechas y Enter para elegir', {
            fontFamily: FONT_BODY, fontSize: '14px', color: '#efe3c8'
        }).setOrigin(0.5).setAlpha(0.55);
    }
}
