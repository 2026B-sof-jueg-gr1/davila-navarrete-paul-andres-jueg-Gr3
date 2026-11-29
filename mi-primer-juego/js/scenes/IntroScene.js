// Cinemática de presentación: el periodista sin nombre cuenta por qué tiene estas historias.
// Se muestra la primera vez que se abre el juego y se puede volver a ver desde la pantalla de niveles.
// Hace de "escena anfitriona" para CutsceneScene: pone el fondo de Quito y le da a la cinemática una cámara.
class IntroScene extends Phaser.Scene {
    constructor() { super('Intro'); }

    create(data) {
        generateTextures(this);
        drawQuitoBackdrop(this);
        const next = (data && data.next) || 'Menu';
        this.afterCutscene = () => {
            GameSettings.introSeen = true;
            saveSettings();
            this.scene.start(next);
        };
        this.scene.launch('Cutscene', { host: this, shots: STORY.intro, label: 'CRÓNICAS SIN PUBLICAR' });
        this.events.once('shutdown', () => { if (this.scene.isActive('Cutscene')) this.scene.stop('Cutscene'); });
    }

    // La cámara de la presentación no se mueve: el fondo es la ciudad completa
    cutsceneFocus() { return { x: W / 2, y: H / 2 }; }
}
