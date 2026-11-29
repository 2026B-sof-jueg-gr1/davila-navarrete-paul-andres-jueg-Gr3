class HowToScene extends Phaser.Scene {
    constructor() { super('HowTo'); }

    create() {
        drawQuitoBackdrop(this);
        addTitle(this, 'Cómo jugar', 120, '60px');

        const lines = [
            'El asesino se desliza en línea recta hasta chocar con algo.',
            'Si choca con una víctima, la elimina.',
            'Elimina a todas las víctimas antes de quedarte sin movimientos.',
            'Luego aparece el último sobreviviente: tienes pocos movimientos',
            'para alcanzarlo antes de que escape.',
            'Al alcanzarlo, detén la aguja en la zona verde 3 veces seguidas.',
            'Si escapa, igual ganas, pero con menos puntos.',
            'Supera un nivel para abrir el siguiente, y un caso para abrir el otro.',
            'Don Efraín puede presionar Espacio: la cabeza de su ñaño marca 5 pasos.',
            'Las víctimas sobrias (sin notas musicales) huyen si te paras a su lado.',
            '',
            'Flechas o WASD: mover    Z: deshacer    R: reiniciar    Esc: menú',
            'En pantallas táctiles: desliza para moverte y toca para atacar.'
        ];
        this.add.text(W / 2, 330, lines.join('\n'), {
            fontFamily: FONT_BODY, fontSize: '18px', color: '#efe3c8', align: 'center', lineSpacing: 8
        }).setOrigin(0.5);

        const back = makeButton(this, W / 2, 540, 'Volver', () => this.scene.start('Menu'));
        setupMenuNav(this, [back], () => this.scene.start('Menu'));
    }
}
