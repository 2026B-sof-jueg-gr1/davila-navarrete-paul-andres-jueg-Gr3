// Interacción de la landing: navegación, selector de asesinos, carrusel de escenarios y animaciones

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Navegación ----------
const nav = $('#nav');
const burger = $('#burger');
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
});
$$('#navLinks a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
}));

// Marca en el menú la sección visible
const sections = $$('main section[id]');
const linkFor = id => $(`#navLinks a[href="#${id}"]`);
// La sección actual es la última cuyo borde superior ya pasó la mitad de la pantalla
function markCurrent() {
    const mid = window.innerHeight / 2;
    let cur = null;
    sections.forEach(s => { if (s.getBoundingClientRect().top <= mid) cur = s; });
    $$('#navLinks a').forEach(a => a.classList.toggle('is-current', !!cur && a === linkFor(cur.id)));
}
window.addEventListener('scroll', markCurrent, { passive: true });
markCurrent();

// ---------- Gotas de sangre bajo el título ----------
// Solo en la última línea, para que las gotas no caigan sobre el texto de abajo
$$('.hero__title .drip').slice(-1).forEach((line, li) => {
    const n = 7;
    for (let i = 0; i < n; i++) {
        const d = document.createElement('span');
        d.className = 'blood-drop';
        const w = 5 + ((i * 7 + li * 3) % 5);
        d.style.left = `${8 + (84 * (i + 0.5)) / n + ((i * 37) % 7) - 3}%`;
        d.style.setProperty('--w', `${w}px`);
        d.style.setProperty('--h', `${14 + ((i * 53 + li * 17) % 34)}px`);
        d.style.setProperty('--d', `${2.6 + ((i * 0.7) % 1.8)}s`);
        d.style.setProperty('--delay', `${(i * 0.9 + li * 0.4) % 3}s`);
        d.appendChild(document.createElement('i'));
        line.appendChild(d);
    }
});

// ---------- Aparición al hacer scroll ----------
const revealer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revealer.unobserve(e.target); }
    });
}, { threshold: 0.15 });
$$('.reveal').forEach(el => revealer.observe(el));

// Contadores de las estadísticas
const counter = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        counter.unobserve(e.target);
        const end = +e.target.dataset.count;
        if (reduceMotion) return;
        const t0 = performance.now(), dur = 1200;
        const tick = t => {
            const p = Math.min(1, (t - t0) / dur);
            e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => counter.observe(el));

// ---------- Selector de asesinos ----------
const KILLERS = [
    {
        word: 'QUITO',
        name: 'El Sargento',
        role: '// Caso 01 · Quito · El Sargento de la Central',
        img: 'img/char-cop.png', alt: 'El Sargento, un policía con lentes oscuros y un cuchillo ensangrentado',
        skin: null,
        bio: 'Un policía corrupto que rondaba la Universidad Central. Chantajeaba a los dueños de los locales para que se fueran y le dejaran a los estudiantes borrachos. Mataba con el cuchillo que le regaló su papá antes de abandonarlo. Sigue libre.',
        ability: { icon: '🔪', name: 'La ronda', text: 'Se desliza en línea recta hasta chocar con algo. Cada movimiento cuenta: tienes el mínimo más dos.' },
        tags: ['5 escenarios', '21 víctimas', 'Movimientos: mínimo + 2']
    },
    {
        word: 'IBARRA',
        name: 'Don Efraín',
        role: '// Caso 02 · Ibarra · Las cruces del río Tahuando',
        img: 'img/char-efrain.png', alt: 'Don Efraín, con sombrero, rosario y machete',
        skin: { img: 'img/char-brotherHead.png', label: 'Aurelio', alt: 'La cabeza de Aurelio, el hermano de Don Efraín' },
        bio: 'Vive solo en una casa a orillas del río Tahuando, con el patio lleno de cruces. En 1994 mató a su hermano Aurelio y se quedó con la cabeza, que todavía le habla. Un grupo de Ibarra que soñaba con vivir del cine llegó buscando locación.',
        ability: { icon: '<img src="img/char-brotherHead.png" alt="">', name: 'Pregúntale al ñaño', text: 'Presiona Espacio y la cabeza de Aurelio marca los siguientes 5 pasos de la mejor ruta. 3 usos por nivel.' },
        tags: ['5 escenarios', '36 víctimas', 'Movimientos: mínimo + 3', 'Víctimas sobrias']
    }
];
let current = 0;
let showingSkin = false;
const kImg = $('#kImg');
const swapFields = ['#kRole', '#kName', '#kBio', '#kAbIcon', '#kAbName', '#kAbText', '#kTags', '#bigword'].map(s => $(s));
swapFields.forEach(el => el.classList.add('fade-swap'));

function renderKiller(i) {
    const k = KILLERS[i];
    current = i;
    showingSkin = false;
    $$('.ktab').forEach((t, j) => {
        t.classList.toggle('is-active', j === i);
        t.setAttribute('aria-selected', j === i);
    });
    swapFields.forEach(el => el.classList.add('is-out'));
    kImg.classList.add('is-swapping');
    setTimeout(() => {
        $('#kRole').textContent = k.role;
        $('#kName').textContent = k.name;
        $('#kBio').textContent = k.bio;
        $('#kAbIcon').innerHTML = k.ability.icon;
        $('#kAbName').textContent = k.ability.name;
        $('#kAbText').textContent = k.ability.text;
        $('#kTags').innerHTML = k.tags.map(t => `<li>${t}</li>`).join('');
        $('#bigword').textContent = k.word;
        kImg.src = k.img; kImg.alt = k.alt;
        $('#kSkin').hidden = !k.skin;
        if (k.skin) { $('#kSkinImg').src = k.skin.img; $('#kSkinLabel').textContent = k.skin.label; }
        swapFields.forEach(el => el.classList.remove('is-out'));
        kImg.classList.remove('is-swapping');
    }, reduceMotion ? 0 : 250);
}
$$('.ktab').forEach(t => t.addEventListener('click', () => {
    const i = +t.dataset.k;
    if (i !== current || showingSkin) renderKiller(i);
}));
// Botón del personaje que lo acompaña (la cabeza de Aurelio): alterna entre él y el asesino
$('#kSkin').addEventListener('click', () => {
    const k = KILLERS[current];
    if (!k.skin) return;
    showingSkin = !showingSkin;
    kImg.classList.add('is-swapping');
    setTimeout(() => {
        kImg.src = showingSkin ? k.skin.img : k.img;
        kImg.alt = showingSkin ? k.skin.alt : k.alt;
        $('#kSkinImg').src = showingSkin ? k.img : k.skin.img;
        $('#kSkinLabel').textContent = showingSkin ? k.name : k.skin.label;
        kImg.classList.remove('is-swapping');
    }, reduceMotion ? 0 : 250);
});

// ---------- Carrusel de escenarios ----------
const track = $('#track');
const bar = $('#progress');
const visibleSets = () => $$('.set', track).filter(s => !s.hidden);
const step = () => {
    const s = visibleSets()[0];
    return s ? s.getBoundingClientRect().width + 22 : 400;
};
$('#prev').addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
$('#next').addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));

function updateProgress() {
    const max = track.scrollWidth - track.clientWidth;
    const ratio = track.clientWidth / track.scrollWidth;
    const w = Math.min(100, ratio * 100);
    bar.style.width = `${w}%`;
    bar.style.left = `${max > 0 ? (track.scrollLeft / max) * (100 - w) : 0}%`;
}
track.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

$$('.filter button').forEach(b => b.addEventListener('click', () => {
    $$('.filter button').forEach(x => x.classList.toggle('is-active', x === b));
    const w = b.dataset.w;
    $$('.set', track).forEach(s => { s.hidden = w !== 'all' && s.dataset.w !== w; });
    track.scrollTo({ left: 0 });
    updateProgress();
}));

// Arrastrar el carrusel con el mouse
let drag = null;
track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    drag = { x: e.clientX, left: track.scrollLeft, moved: false };
    track.style.scrollSnapType = 'none';
});
window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4) drag.moved = true;
    track.scrollLeft = drag.left - dx;
});
window.addEventListener('pointerup', () => {
    if (!drag) return;
    drag = null;
    track.style.scrollSnapType = '';
});
track.addEventListener('dragstart', e => e.preventDefault());

// Las flechas del teclado mueven el carrusel cuando tiene el foco
track.tabIndex = 0;
track.setAttribute('aria-label', 'Carrusel de escenarios');
track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#next').click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('#prev').click(); }
});
