'use strict';

/* ═══════════════════════════════════════════════════════════════
   █▀▀ ESTADO GLOBAL
═══════════════════════════════════════════════════════════════ */
const estado = {
    bocetoActivo: null,   // 'femenino-entallado' | 'femenino-real' | ...
    moldeActivo:  null,   // 'vestido' | 'blusa' | 'pantalon' | 'falda'
    telaActiva:   null,   // 'seda' | 'denim' | 'cuero' | 'gasa' | 'brocado'
    colorActivo:  null,   // '#rrggbb'
    zoom:         1,      // factor de zoom (scroll)
    rotacion:     0       // rotación de textura en grados (tecla R)
};

// Restaurar desde localStorage
(function() {
    try {
        const g = JSON.parse(localStorage.getItem('mardesings_estado') || '{}');
        if (g.bocetoActivo) estado.bocetoActivo = g.bocetoActivo;
        if (g.moldeActivo)  estado.moldeActivo  = g.moldeActivo;
        if (g.telaActiva)   estado.telaActiva   = g.telaActiva;
        if (g.colorActivo)  estado.colorActivo  = g.colorActivo;
    } catch (_) {}
})();

function guardarEstado() {
    try {
        localStorage.setItem('mardesings_estado', JSON.stringify({
            bocetoActivo: estado.bocetoActivo,
            moldeActivo: estado.moldeActivo,
            telaActiva:  estado.telaActiva,
            colorActivo: estado.colorActivo
        }));
    } catch (_) {}
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ BOCETOS SVG — Paths de siluetas base (viewBox 0 0 350 580)
═══════════════════════════════════════════════════════════════ */
const bocetos = {
    'femenino-entallado': {
        nombre: 'Femenino Entallado',
        path: 'M 140,80 C 145,60 160,50 175,50 C 190,50 205,60 210,80 C 220,100 230,120 230,140 C 230,170 210,200 200,230 C 195,250 190,260 210,300 C 225,330 235,360 230,420 L 220,538 L 190,538 L 180,380 L 170,380 L 160,538 L 130,538 L 120,420 C 115,360 125,330 140,300 C 160,260 155,250 150,230 C 140,200 120,170 120,140 C 120,120 130,100 140,80 Z'
    },
    'femenino-real': {
        nombre: 'Femenino Talle Real',
        path: 'M 135,80 C 140,60 160,50 175,50 C 190,50 210,60 215,80 C 230,100 245,120 240,150 C 235,180 215,200 205,230 C 200,250 195,260 225,310 C 245,340 255,370 245,430 L 230,538 L 195,538 L 185,380 L 165,380 L 155,538 L 120,538 L 105,430 C 95,370 105,340 125,310 C 155,260 150,250 145,230 C 135,200 115,180 110,150 C 105,120 120,100 135,80 Z'
    },
    'masculino-holgado': {
        nombre: 'Masculino Holgado',
        path: 'M 120,80 C 125,60 150,50 175,50 C 200,50 225,60 230,80 C 250,110 260,130 255,160 C 250,190 230,220 220,250 C 215,270 210,280 230,320 C 245,350 250,380 245,440 L 235,538 L 190,538 L 185,380 L 165,380 L 160,538 L 115,538 L 105,440 C 100,380 105,350 120,320 C 140,280 135,270 130,250 C 120,220 100,190 95,160 C 90,130 100,110 120,80 Z'
    },
    'masculino-medida': {
        nombre: 'Masculino A Medida',
        path: 'M 125,80 C 130,60 155,50 175,50 C 195,50 220,60 225,80 C 245,100 255,120 250,150 C 245,180 220,210 210,240 C 205,260 200,270 215,310 C 230,340 235,370 230,430 L 220,538 L 185,538 L 180,380 L 170,380 L 165,538 L 130,538 L 120,430 C 115,370 120,340 135,310 C 150,270 145,260 140,240 C 130,210 105,180 100,150 C 95,120 105,100 125,80 Z'
    }
};

/* ═══════════════════════════════════════════════════════════════
   █▀▀ MOLDES SVG — Paths de prendas (viewBox 0 0 350 580)
═══════════════════════════════════════════════════════════════ */
const moldes = {
    vestido: {
        nombre: 'Vestido de Gala Imperial',
        path: [
            'M 112,105',
            'C 114,88 136,71 175,69',
            'C 214,71 236,88 238,105',
            'L 244,162',
            'C 248,189 244,219 230,247',
            'C 248,269 264,302 274,350',
            'L 296,538',
            'L 54,538',
            'L 76,350',
            'C 86,302 102,269 120,247',
            'C 106,219 102,189 106,162',
            'Z'
        ].join(' ')
    },

    blusa: {
        nombre: 'Blusa de Seda Pura',
        path: [
            'M 158,92',
            'C 146,71 125,58 105,57',
            'L 70,60',
            'C 46,64 28,78 22,99',
            'L 16,136 L 66,140 L 66,158',
            'C 60,192 60,228 65,258',
            'L 66,274 L 80,284',
            'L 270,284 L 284,274 L 285,258',
            'C 290,228 290,192 284,158',
            'L 284,140 L 334,136 L 328,99',
            'C 322,78 304,64 280,60',
            'L 245,57',
            'C 225,58 204,71 192,92',
            'C 186,80 180,73 175,71',
            'C 170,73 164,80 158,92',
            'Z'
        ].join(' ')
    },

    pantalon: {
        nombre: 'Pantalón de Sastrería',
        path: [
            'M 108,74',
            'L 242,74',
            'C 261,75 276,89 279,112',
            'L 286,196',
            'C 292,230 287,263 276,285',
            'C 285,302 291,332 292,394',
            'L 292,538',
            'L 188,538',
            'L 187,326',
            'C 186,300 183,280 179,267',
            'C 177,253 175.5,244 175,240',
            'C 174.5,244 173,253 171,267',
            'C 167,280 164,300 163,326',
            'L 162,538',
            'L 58,538',
            'L 58,394',
            'C 59,332 65,302 74,285',
            'C 63,263 58,230 64,196',
            'L 71,112',
            'C 74,89 89,75 108,74',
            'Z'
        ].join(' ')
    },

    falda: {
        nombre: 'Falda de Brocado',
        path: [
            'M 128,88',
            'L 222,88',
            'C 243,88 260,104 263,128',
            'L 276,200',
            'C 283,234 278,265 264,288',
            'C 284,316 304,358 314,410',
            'L 328,538',
            'L 22,538',
            'L 36,410',
            'C 46,358 66,316 86,288',
            'C 72,265 67,234 74,200',
            'L 87,128',
            'C 90,104 107,88 128,88',
            'Z'
        ].join(' ')
    }
};

/* ═══════════════════════════════════════════════════════════════
   █▀▀ GENERADORES DE TEXTURA PROCEDURAL (Canvas 2D → Data URL)
═══════════════════════════════════════════════════════════════ */

/** Genera un canvas del tamaño dado, aplica drawFn y retorna dataURL */
function cCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    return c.toDataURL('image/png');
}

/* ── Seda Italiana ──────────────────────────────────────────── */
function dibujarSeda(ctx, w, h) {
    ctx.fillStyle = '#EDE2CF';
    ctx.fillRect(0, 0, w, h);

    for (let i = -w; i < w * 2; i += 9) {
        const a = 0.04 + Math.random() * 0.14;
        ctx.strokeStyle = `rgba(255,250,230,${a.toFixed(2)})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.stroke();
    }
    for (let y = 0; y < h; y += 3.5) {
        ctx.fillStyle = y % 7 < 3.5
            ? 'rgba(190,155,100,0.07)'
            : 'rgba(220,185,130,0.05)';
        ctx.fillRect(0, y, w, 1.5);
    }
    for (let x = 0; x < w; x += 3.5) {
        ctx.fillStyle = 'rgba(160,120,70,0.04)';
        ctx.fillRect(x, 0, 1, h);
    }
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0,    'rgba(255,255,255,0.18)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.32)');
    g.addColorStop(0.65, 'rgba(255,255,255,0.06)');
    g.addColorStop(1,    'rgba(255,255,255,0.20)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
}

/* ── Denim Alta Costura ─────────────────────────────────────── */
function dibujarDenim(ctx, w, h) {
    ctx.fillStyle = '#3A4E82';
    ctx.fillRect(0, 0, w, h);

    const step = 5;
    for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
            const offRow = Math.floor(y / step) % 3;
            const isWarp = ((Math.floor(x / step) + offRow) % 3 === 0);
            ctx.fillStyle = isWarp
                ? 'rgba(255,255,255,0.06)'
                : 'rgba(0,0,30,0.10)';
            ctx.fillRect(x, y, step - 0.5, step - 0.5);
        }
    }
    for (let i = -h; i < w + h; i += 8) {
        ctx.strokeStyle = 'rgba(25,42,95,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - h, h); ctx.stroke();
    }
    for (let i = -h; i < w + h; i += 8) {
        ctx.strokeStyle = 'rgba(180,200,255,0.04)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(i + 3, 0); ctx.lineTo(i + 3 - h, h); ctx.stroke();
    }
    ctx.globalAlpha = 0.035;
    for (let i = 0; i < 60; i++) {
        const px = Math.random() * w, py = Math.random() * h, pr = 4 + Math.random() * 9;
        const gw = ctx.createRadialGradient(px, py, 0, px, py, pr);
        gw.addColorStop(0, 'rgba(255,255,255,1)');
        gw.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gw;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
}

/* ── Cuero Napa ─────────────────────────────────────────────── */
function dibujarCuero(ctx, w, h) {
    ctx.fillStyle = '#1C1208';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 420; i++) {
        const px = Math.random() * w, py = Math.random() * h;
        const rx = 2 + Math.random() * 6, ry = 1 + Math.random() * 3;
        const ang = Math.random() * Math.PI;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        const d = Math.random() * 18;
        ctx.fillStyle = `rgba(${d},${d * 0.7},${d * 0.4}, 0.38)`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 0.3;
        ctx.stroke();
        ctx.restore();
    }
    for (let i = 0; i < 180; i++) {
        const px = Math.random() * w, py = Math.random() * h;
        ctx.beginPath(); ctx.arc(px, py, 0.6 + Math.random(), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fill();
    }
    const gs = ctx.createLinearGradient(0, 0, w * 0.75, h * 0.75);
    gs.addColorStop(0,   'rgba(255,255,255,0.06)');
    gs.addColorStop(0.3, 'rgba(255,255,255,0.13)');
    gs.addColorStop(0.7, 'rgba(255,255,255,0.04)');
    gs.addColorStop(1,   'rgba(255,255,255,0.09)');
    ctx.fillStyle = gs;
    ctx.fillRect(0, 0, w, h);
}

/* ── Gasa Etérea ────────────────────────────────────────────── */
function dibujarGasa(ctx, w, h) {
    ctx.fillStyle = '#F4EBE0';
    ctx.fillRect(0, 0, w, h);

    for (let x = 0; x < w; x += 2.2) {
        const a = 0.07 + Math.sin(x * 0.28) * 0.025;
        ctx.strokeStyle = `rgba(152,128,104,${a.toFixed(3)})`;
        ctx.lineWidth = 0.55;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 2.2) {
        const a = 0.055 + Math.sin(y * 0.36) * 0.018;
        ctx.strokeStyle = `rgba(152,128,104,${a.toFixed(3)})`;
        ctx.lineWidth = 0.55;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.globalAlpha = 0.055;
    for (let y = 0; y < h; y += 18) {
        ctx.strokeStyle = '#A8906C';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, y);
        for (let x = 0; x < w; x += 10) {
            ctx.quadraticCurveTo(x + 5, y + 3 * Math.sin(x * 0.18), x + 10, y);
        }
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const gt = ctx.createLinearGradient(0, 0, w, h);
    gt.addColorStop(0,   'rgba(255,255,255,0.16)');
    gt.addColorStop(0.5, 'rgba(255,255,255,0.28)');
    gt.addColorStop(1,   'rgba(255,255,255,0.12)');
    ctx.fillStyle = gt; ctx.fillRect(0, 0, w, h);
}

/* ── Brocado Imperial ───────────────────────────────────────── */
function dibujarBrocado(ctx, w, h) {
    ctx.fillStyle = '#180802';
    ctx.fillRect(0, 0, w, h);

    const sp = 30;
    ctx.strokeStyle = '#B8920E';
    ctx.lineWidth = 0.9;
    for (let i = -h; i < w + h; i += sp) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - h, h); ctx.stroke();
    }
    for (let row = 0; row < h / sp + 1; row++) {
        for (let col = 0; col < w / sp + 1; col++) {
            const cx = col * sp + (row % 2) * (sp / 2);
            const cy = row * sp;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 8);
            ctx.lineTo(cx + 6, cy);
            ctx.lineTo(cx, cy + 8);
            ctx.lineTo(cx - 6, cy);
            ctx.closePath();
            const gd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 8);
            gd.addColorStop(0,   '#F2C830');
            gd.addColorStop(0.6, '#C8960A');
            gd.addColorStop(1,   '#8C5E02');
            ctx.fillStyle = gd; ctx.fill();
            ctx.beginPath(); ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = '#FFE050'; ctx.fill();
        }
    }
    const gb = ctx.createLinearGradient(0, 0, w, h);
    gb.addColorStop(0,   'rgba(220,170,40,0.10)');
    gb.addColorStop(0.5, 'rgba(255,200,60,0.22)');
    gb.addColorStop(1,   'rgba(180,120,20,0.10)');
    ctx.fillStyle = gb; ctx.fillRect(0, 0, w, h);
}

/* ── Catálogo de telas ──────────────────────────────────────── */
const telas = {
    seda: { nombre: 'Seda Italiana', drawFn: dibujarSeda, escalaBase: 0.50, patternSize: 256, colorBase: '#EDE2CF' },
    denim: { nombre: 'Denim Alta Costura', drawFn: dibujarDenim, escalaBase: 0.58, patternSize: 160, colorBase: '#3A4E82' },
    cuero: { nombre: 'Cuero Napa', drawFn: dibujarCuero, escalaBase: 0.46, patternSize: 192, colorBase: '#1C1208' },
    gasa: { nombre: 'Gasa Etérea', drawFn: dibujarGasa, escalaBase: 0.40, patternSize: 128, colorBase: '#F4EBE0' },
    brocado: { nombre: 'Brocado Imperial', drawFn: dibujarBrocado, escalaBase: 0.55, patternSize: 192, colorBase: '#180802' }
};

/* Cache: evita regenerar el mismo canvas */
const _cacheTextura = {};
function obtenerDataURL(telaId) {
    if (!_cacheTextura[telaId]) {
        const t = telas[telaId];
        _cacheTextura[telaId] = cCanvas(t.patternSize, t.patternSize, t.drawFn);
    }
    return _cacheTextura[telaId];
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ REFERENCIAS DOM
═══════════════════════════════════════════════════════════════ */
const svgEl         = document.getElementById('svg-figurin');
const svgDefs       = svgEl.querySelector('defs');
const layerBase     = document.getElementById('layer-base');
const pathPrenda    = document.getElementById('path-prenda');
const pathContorno  = document.getElementById('path-contorno');
const clipPathEl    = document.getElementById('clip-path-el');
const rectTextura   = document.getElementById('rect-textura');
const rectColorOvl  = document.getElementById('rect-color-overlay');
const layerPrenda   = document.getElementById('layer-prenda');
const layerTextura  = document.getElementById('layer-textura');
const layerColorOvl = document.getElementById('layer-color-overlay');
const layerLuz      = document.getElementById('layer-luz');
const estadoInicio  = document.getElementById('estado-inicio');
const panelInfo     = document.getElementById('panel-info');
const badgeEstado   = document.getElementById('badge-estado');
const hintTeclado   = document.getElementById('hint-teclado');

/* ═══════════════════════════════════════════════════════════════
   █▀▀ MOTOR SVG — Selección de BOCETO (Silueta)
═══════════════════════════════════════════════════════════════ */
function seleccionarBoceto(id) {
    if (!bocetos[id]) return;
    
    estado.bocetoActivo = id;
    const boceto = bocetos[id];

    // Ocultar mensaje inicial
    estadoInicio.style.display = 'none';

    // Limpiar capa base y dibujar la silueta
    layerBase.innerHTML = `<path d="${boceto.path}" fill="#E8E4DF" stroke="rgba(0,0,0,0.06)" stroke-width="1.5"></path>`;
    
    // Animar la entrada
    layerBase.style.opacity = '0';
    layerBase.style.transition = 'opacity 0.4s ease';
    setTimeout(() => {
        layerBase.style.opacity = '1';
    }, 50);

    mostrarInfo(`✦ Silueta cargada: ${boceto.nombre}`);
    actualizarBadge();
    guardarEstado();
    _marcarBotonActivo('[data-boceto]', id, 'data-boceto');
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ MOTOR SVG — Selección de molde
═══════════════════════════════════════════════════════════════ */
function seleccionarMolde(id) {
    if (!moldes[id]) return;

    if (!estado.bocetoActivo) {
        mostrarInfo('Seleccione primero un boceto (silueta base) ◈');
        return;
    }

    estado.moldeActivo = id;
    const molde = moldes[id];

    layerPrenda.style.opacity  = '0';
    layerTextura.style.opacity = '0';
    layerColorOvl.style.opacity = '0';
    layerLuz.style.opacity     = '0';

    setTimeout(() => {
        pathPrenda.setAttribute('d',   molde.path);
        pathContorno.setAttribute('d', molde.path);
        clipPathEl.setAttribute('d',   molde.path);

        estadoInicio.style.display = 'none';
        pathPrenda.setAttribute('fill', '#F5EEE6');

        if (estado.telaActiva) _montarPattern(estado.telaActiva);
        if (estado.colorActivo) {
            rectColorOvl.setAttribute('fill', estado.colorActivo);
            layerColorOvl.style.opacity = '0.3';
        }

        layerPrenda.style.opacity  = '1';
        if (estado.telaActiva) {
            layerTextura.style.opacity = '1';
            layerLuz.style.opacity     = '1';
        }

        actualizarBadge();
        guardarEstado();
    }, 240);

    _marcarBotonActivo('[data-molde]', id, 'data-molde');
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ MOTOR SVG — Aplicación de tela
═══════════════════════════════════════════════════════════════ */
function aplicarTela(id) {
    if (!telas[id]) return;

    if (!estado.moldeActivo) {
        mostrarInfo('Seleccione primero una prenda ◈');
        return;
    }

    estado.telaActiva = id;
    layerTextura.style.opacity = '0';

    setTimeout(() => {
        _montarPattern(id);
        layerTextura.style.opacity = '1';
        layerLuz.style.opacity     = '1';

        mostrarInfo(`✦ ${telas[id].nombre} — Mueva el cursor para simular la caída`);
        hintTeclado.classList.add('visible');
        actualizarBadge();
        guardarEstado();
    }, 200);

    _marcarBotonActivo('[data-tela]', id, 'data-tela');

    const tip = document.getElementById('tooltip');
    if (estado.moldeActivo) {
        tip.textContent = 'Deslice el cursor para modelar la caída del textil';
        tip.classList.remove('hidden');
        setTimeout(() => tip.classList.add('hidden'), 4500);
    }
}

function _montarPattern(telaId) {
    const tela    = telas[telaId];
    const dataURL = obtenerDataURL(telaId);
    const size    = tela.patternSize;

    const prev = document.getElementById('pattern-activo');
    if (prev) prev.remove();

    const pat = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
    pat.setAttribute('id',           'pattern-activo');
    pat.setAttribute('patternUnits', 'userSpaceOnUse');
    pat.setAttribute('x',   '0');
    pat.setAttribute('y',   '0');
    pat.setAttribute('width',  size);
    pat.setAttribute('height', size);
    pat.setAttribute('patternTransform', `scale(${tela.escalaBase})`);

    const img = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    img.setAttribute('href',   dataURL);
    img.setAttribute('x',      '0');
    img.setAttribute('y',      '0');
    img.setAttribute('width',  size);
    img.setAttribute('height', size);
    img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    pat.appendChild(img);

    svgDefs.appendChild(pat);

    rectTextura.setAttribute('fill', 'url(#pattern-activo)');
    pathPrenda.setAttribute('fill', '#F5EEE6'); 

    animObj.target.escala = tela.escalaBase;
    animObj.target.rot    = estado.rotacion;
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ COLOR OVERLAY
═══════════════════════════════════════════════════════════════ */
function aplicarColor(hex) {
    if (!estado.moldeActivo) {
        mostrarInfo('Seleccione primero una prenda ◈');
        return;
    }
    estado.colorActivo = hex;
    rectColorOvl.setAttribute('fill', hex);
    layerColorOvl.style.opacity = '0.30';
    guardarEstado();
    _marcarBotonActivo('.color-muestra', hex, 'data-hex');
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ ANIMACIÓN DE CAÍDA (LERP loop a 60fps)
═══════════════════════════════════════════════════════════════ */
const animObj = {
    current: { tx: 0, ty: 0, skew: 0, escala: 0.5, rot: 0 },
    target:  { tx: 0, ty: 0, skew: 0, escala: 0.5, rot: 0 }
};
const LERP_K = 0.072;   
function lr(a, b) { return a + (b - a) * LERP_K; }

function tickAnimacion() {
    const c = animObj.current;
    const t = animObj.target;

    c.tx    = lr(c.tx,    t.tx);
    c.ty    = lr(c.ty,    t.ty);
    c.skew  = lr(c.skew,  t.skew);
    c.escala= lr(c.escala,t.escala);
    c.rot   = lr(c.rot,   t.rot);

    const pat = document.getElementById('pattern-activo');
    if (pat && estado.moldeActivo && estado.telaActiva) {
        pat.setAttribute('patternTransform',
            `translate(${c.tx.toFixed(2)},${c.ty.toFixed(2)}) ` +
            `rotate(${c.rot.toFixed(2)}) ` +
            `scale(${c.escala.toFixed(4)}) ` +
            `skewX(${c.skew.toFixed(2)})`
        );
    }
    requestAnimationFrame(tickAnimacion);
}
tickAnimacion(); 

/* ═══════════════════════════════════════════════════════════════
   █▀▀ INTERACCIÓN MOUSE — Simulación de caída de tela
═══════════════════════════════════════════════════════════════ */
const cfig = document.getElementById('contenedor-figurin');

cfig.addEventListener('mousemove', (e) => {
    if (!estado.moldeActivo || !estado.telaActiva) return;

    const r  = cfig.getBoundingClientRect();
    const nx = (e.clientX - r.left  - r.width  / 2) / r.width;   
    const ny = (e.clientY - r.top   - r.height / 2) / r.height;  

    const tela = telas[estado.telaActiva];

    animObj.target.tx    = nx * 48;
    animObj.target.ty    = ny * 38;
    animObj.target.skew  = nx * 10;
    animObj.target.escala = tela.escalaBase + Math.abs(ny) * 0.09 + Math.abs(nx) * 0.04;
});

cfig.addEventListener('mouseleave', () => {
    animObj.target.tx    = 0;
    animObj.target.ty    = 0;
    animObj.target.skew  = 0;
    if (estado.telaActiva) {
        animObj.target.escala = telas[estado.telaActiva].escalaBase;
    }
});

/* ═══════════════════════════════════════════════════════════════
   █▀▀ BONUS: Zoom con scroll
═══════════════════════════════════════════════════════════════ */
cfig.addEventListener('wheel', (e) => {
    e.preventDefault();
    estado.zoom = Math.max(0.35, Math.min(3.0, estado.zoom - e.deltaY * 0.0015));
    svgEl.style.transform = `scale(${estado.zoom})`;
}, { passive: false });

/* ═══════════════════════════════════════════════════════════════
   █▀▀ BONUS: Rotación con R · Reset con Esc
═══════════════════════════════════════════════════════════════ */
document.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        if (!estado.telaActiva) return;
        estado.rotacion = (estado.rotacion + 15) % 360;
        animObj.target.rot = estado.rotacion;
        mostrarInfo(`↻ Rotación de textura: ${estado.rotacion}°`);
    }
    if (e.key === 'Escape') {
        estado.zoom     = 1;
        estado.rotacion = 0;
        animObj.target.rot = 0;
        svgEl.style.transform = 'scale(1)';
        mostrarInfo('Vista reseteada');
    }
});

/* ═══════════════════════════════════════════════════════════════
   █▀▀ UTILIDADES DE UI
═══════════════════════════════════════════════════════════════ */
let _infoTimer = null;
function mostrarInfo(texto, duracion = 3800) {
    panelInfo.textContent = texto;
    panelInfo.classList.add('visible');
    clearTimeout(_infoTimer);
    _infoTimer = setTimeout(() => panelInfo.classList.remove('visible'), duracion);
}

function actualizarBadge() {
    const partes = [];
    if (estado.bocetoActivo && bocetos[estado.bocetoActivo])
        partes.push(bocetos[estado.bocetoActivo].nombre);
    if (estado.moldeActivo && moldes[estado.moldeActivo])
        partes.push(moldes[estado.moldeActivo].nombre);
    if (estado.telaActiva && telas[estado.telaActiva])
        partes.push(telas[estado.telaActiva].nombre);
    
    if (partes.length) {
        badgeEstado.textContent = partes.join('  ·  ');
        badgeEstado.classList.add('visible');
    } else {
        badgeEstado.classList.remove('visible');
    }
}

function _marcarBotonActivo(selector, valor, dataAttr) {
    document.querySelectorAll(selector).forEach(el => {
        el.classList.toggle('activo', el.dataset[dataAttr.replace('data-', '')] === valor);
    });
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ NAVEGACIÓN ENTRE PANTALLAS
═══════════════════════════════════════════════════════════════ */
function irA(id) {
    document.querySelectorAll('.pantalla').forEach(p => {
        p.style.opacity = '0';
        setTimeout(() => p.classList.remove('activa'), 500);
    });
    setTimeout(() => {
        const target = document.getElementById(id);
        target.classList.add('activa');
        setTimeout(() => target.style.opacity = '1', 50);
    }, 500);
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ ABRIR CARPETA — Integra la UI existente con el sistema nuevo
═══════════════════════════════════════════════════════════════ */
const MAP_BOCETOS = {
    'Femenino Entallado': 'femenino-entallado',
    'Femenino Talle Real': 'femenino-real',
    'Masculino Holgado': 'masculino-holgado',
    'Masculino A Medida': 'masculino-medida'
};
const MAP_PRENDAS = {
    'Blusa de Seda Pura':       'blusa',
    'Vestido de Gala Imperial': 'vestido',
    'Pantalón de Sastrería':    'pantalon',
    'Falda de Brocado':         'falda'
};
const MAP_TELAS = {
    'Seda Italiana':          'seda',
    'Cuero Napa Premium':     'cuero',
    'Denim de Alta Costura':  'denim',
    'Gasa de Seda Etérea':    'gasa'
};

function abrirCarpeta(tipo) {
    irA('estudio');

    const titulos = {
        bocetos: 'BOCETOS',
        prendas: 'PIEZAS DE DISEÑO',
        telas:   'CATÁLOGO DE TEXTILES'
    };
    document.getElementById('titulo-panel').innerText = titulos[tipo];

    const items = {
        bocetos: ['Femenino Entallado', 'Femenino Talle Real', 'Masculino Holgado', 'Masculino A Medida'],
        prendas: ['Blusa de Seda Pura', 'Vestido de Gala Imperial', 'Pantalón de Sastrería', 'Falda de Brocado'],
        telas:   ['Seda Italiana', 'Cuero Napa Premium', 'Denim de Alta Costura', 'Gasa de Seda Etérea']
    };

    const lista = document.getElementById('lista-opciones');
    lista.innerHTML = '';

    const lbl = document.createElement('p');
    lbl.className   = 'sidebar-label';
    lbl.textContent = tipo === 'prendas' ? 'Seleccionar prenda'
                    : tipo === 'telas'   ? 'Seleccionar tela'
                    : 'Seleccionar silueta';
    lista.appendChild(lbl);

    items[tipo].forEach(item => {
        const btn = document.createElement('button');
        btn.className   = 'opcion-btn';
        btn.textContent = item;

        if (tipo === 'bocetos' && MAP_BOCETOS[item]) {
            const bid = MAP_BOCETOS[item];
            btn.dataset.boceto = bid;
            if (estado.bocetoActivo === bid) btn.classList.add('activo');
            btn.onclick = () => seleccionarBoceto(bid);

        } else if (tipo === 'prendas' && MAP_PRENDAS[item]) {
            const mid = MAP_PRENDAS[item];
            btn.dataset.molde = mid;
            if (estado.moldeActivo === mid) btn.classList.add('activo');
            btn.onclick = () => seleccionarMolde(mid);

        } else if (tipo === 'telas' && MAP_TELAS[item]) {
            const tid = MAP_TELAS[item];
            btn.dataset.tela = tid;
            if (estado.telaActiva === tid) btn.classList.add('activo');
            btn.onclick = () => aplicarTela(tid);

        }

        lista.appendChild(btn);
    });

    if (tipo === 'telas') {
        const tip = document.getElementById('tooltip');
        tip.textContent = 'Deslice el cursor para modelar la caída del textil';
        tip.classList.remove('hidden');
        setTimeout(() => tip.classList.add('hidden'), 5000);
    }
}

/* ═══════════════════════════════════════════════════════════════
   █▀▀ PALETA DE COLORES (sidebar derecha)
═══════════════════════════════════════════════════════════════ */
const colores = [
    { hex: '#FDF0F0', nombre: 'Rosa Atelier' },
    { hex: '#F9F9F7', nombre: 'Blanco Marfil' },
    { hex: '#D4AF37', nombre: 'Oro Tenue' },
    { hex: '#1A1A1A', nombre: 'Negro Ébano' },
    { hex: '#4A5D23', nombre: 'Verde Oliva' },
    { hex: '#2C3E50', nombre: 'Azul Medianoche' }
];

const paletaEl = document.getElementById('paleta-colores');
colores.forEach(col => {
    const div = document.createElement('div');
    div.className           = 'color-muestra';
    div.style.backgroundColor = col.hex;
    div.title               = col.nombre;
    div.dataset.hex         = col.hex;
    if (estado.colorActivo === col.hex) div.classList.add('activo');
    div.onclick = () => aplicarColor(col.hex);
    paletaEl.appendChild(div);
});

/* ═══════════════════════════════════════════════════════════════
   █▀▀ INICIALIZACIÓN — Restaurar estado previo
═══════════════════════════════════════════════════════════════ */
(function inicializar() {
    if (estado.bocetoActivo) {
        setTimeout(() => {
            seleccionarBoceto(estado.bocetoActivo);
            if (estado.moldeActivo) {
                setTimeout(() => seleccionarMolde(estado.moldeActivo), 200);
            }
            if (estado.telaActiva) {
                setTimeout(() => aplicarTela(estado.telaActiva), 580);
            }
            if (estado.colorActivo) {
                setTimeout(() => {
                    rectColorOvl.setAttribute('fill', estado.colorActivo);
                    layerColorOvl.style.opacity = '0.30';
                }, 700);
            }
        }, 120);
    }
    actualizarBadge();
})();
