const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const btn = document.getElementById('open');
const msg = document.getElementById('message');

let W, H, tree;
let start = 0;
let angle = 0;
let dragX = null;

document.querySelectorAll('[data-delay]').forEach(el => {
    let delay = +el.dataset.delay;
    const words = el.textContent.split(' ');
    el.setAttribute('aria-label', el.textContent);
    el.textContent = '';

    for (const word of words) {
        const b = document.createElement('b');
        b.className = 'word';
        b.style.fontWeight = 'inherit';

        for (const ch of word) {
            const span = document.createElement('span');
            span.textContent = ch;
            delay += 0.05;
            span.style.animationDelay = delay + 's';
            b.append(span);
        }
        el.append(b, ' ');
    }
});

const parts = [];
const colors = ['#c9798f', '#ead7d9', '#a98bb0', '#d8ab8c'];

// хвоя
for (let i = 0; i < 1500; i++) {
    let y = Math.sqrt(Math.random());
    let d = 0.35 + 0.65 * Math.sqrt(Math.random()); 
    let tier = (y * 6) % 1;

    parts.push({
        type: 'needle',
        y: y,
        r: (0.08 + y * 0.92) * (0.62 + 0.38 * tier) * d,
        a: Math.random() * Math.PI * 2,
        size: 0.045 + Math.random() * 0.035,
        color: `hsl(${138 + Math.random() * 20}, ${28 + Math.random() * 14}%, ${18 + d * 16 + Math.random() * 8}%)`
    });
}

for (let i = 0; i < 42; i++) {
    let y = 0.14 + i * 0.02;
    parts.push({
        type: 'ball',
        y: y,
        r: (0.08 + y * 0.9) * (0.65 + 0.33 * ((y * 6) % 1)),
        a: i * 2.4, 
        color: colors[i % colors.length]
    });
}

for (let i = 0; i < 170; i++) {
    let t = i / 170;
    parts.push({
        type: 'light',
        y: 0.08 + t * 0.9,
        r: (0.1 + (0.08 + t * 0.9) * 0.9) * 0.93,
        a: t * Math.PI * 12,
        blink: Math.random() * 6
    });
}

const snow = [];
for (let i = 0; i < 45; i++) {
    snow.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 2,
        speed: 0.0004 + Math.random() * 0.0012,
        sway: Math.random() * 6
    });
}

const toys = [
    ['🎁', '0', 'знову, з новим роком, дякую що зайшла на сайт)', 0, 0.18],
    ['💖', '1', 'бажаю щоб наступний рік був набагато спокійнішим за цей..', -0.6, 0.37],
    ['🔔', '2', 'цікавий факт, я доволі довго думав про цей сайт...', 0.65, 0.4],
    ['⭐', '3', 'бажаю щоб у цьому році було дуже багато теплих та радісних моментів', 0, 0.52],
    ['🍬', '4', 'бажаю провести цей рік набагато краще ніж минулий', -0.75, 0.65],
    ['❄️', '5', 'бажаю щоб у цьому році виповнились усі твої мрії)', 0.7, 0.66],
    ['🎀', '6', 'цікавий факт,  з тобою завжди цікавоо', -0.2, 0.77],
    ['🕯️', '7', 'доречі , у тебе дуже милий голос (заспіваєш середину квітня?🥺🥺)', 0.35, 0.87],
    ['💌', '8', 'доречі, ти мілашка', -0.65, 0.93],
    ['🥂', '9', 'вітаю з новим роком) надіюсь тобі сподобається цей сайт, я старався..', 0.85, 0.95]
];

const buttons = [];

toys.forEach((toy, i) => {
    const [icon, num, text] = toy;
    const b = document.createElement('button');
    b.className = 'toy';
    b.textContent = icon;
    b.tabIndex = -1;
    b.setAttribute('aria-label', num);
    b.style.animationDelay = -i * 0.3 + 's';

    b.onclick = () => {
        msg.hidden = true;
        msg.textContent = icon + ' ' + text;
        msg.offsetWidth; 
        msg.hidden = false;
    };

    document.body.insertBefore(b, msg);
    buttons.push(b);
});

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    tree = {
        x: W / 2,
        top: H * 0.22,
        h: H * 0.53,
        r: Math.min(W * 0.42, H * 0.53 * 0.46)
    };

    for (let i = 0; i < toys.length; i++) {
        const x = toys[i][3];
        const y = toys[i][4];
        buttons[i].style.left = tree.x + x * (0.08 + y * 0.92) * tree.r + 'px';
        buttons[i].style.top = tree.top + y * tree.h + 'px';
    }
}

function circle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

function drawSnow(time) {
    for (const s of snow) {
        s.y = (s.y + s.speed) % 1;
        const x = s.x * W + Math.sin(time / 1500 + s.sway) * 12;
        circle(x, s.y * H, s.r, 'rgba(255, 220, 236, .75)');
    }
}

function drawStar(x, y, r) {
    ctx.fillStyle = '#e6c58f';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        let a = i * Math.PI / 5 - Math.PI / 2;
        let len = i % 2 == 0 ? r : r * 0.45;
        ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    }
    ctx.fill();
}

function drawPart(p, x, y, k, time) {
    if (p.type == 'needle') {
        const s = tree.r * p.size * k;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x - s, y + s * 0.7);
        ctx.lineTo(x, y - s * 0.3);
        ctx.lineTo(x + s, y + s * 0.7);
        ctx.moveTo(x, y - s * 0.3);
        ctx.lineTo(x, y + s);
        ctx.stroke();
    } else if (p.type == 'ball') {
        const r = tree.r * 0.058 * k;
        const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.3, p.color);
        g.addColorStop(1, '#1a1020');
        circle(x, y, r, g);
        ctx.fillStyle = '#ffd9a8';
        ctx.fillRect(x - r * 0.2, y - r * 1.3, r * 0.4, r * 0.35);
    } else {
        ctx.globalAlpha *= 0.55 + 0.45 * Math.sin(time / 300 + p.blink);
        circle(x, y, 7 * k, 'rgba(255, 170, 215, .3)');
        circle(x, y, 2.2 * k, '#fff5fa');
    }
}

function drawTree(time) {
    let t = Math.min((time - start) / 2200, 1);
    let grow = 1 - Math.pow(1 - t, 3); 
    const bottom = tree.top + tree.h;

    if (dragX === null) angle += 0.006;

    ctx.save();
    ctx.translate(tree.x, bottom);
    ctx.scale(1, 0.25);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, tree.r * 1.5);
    shadow.addColorStop(0, 'rgba(0,0,0,.3)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    circle(0, 0, tree.r * 1.5, shadow);
    ctx.restore();


    ctx.fillStyle = '#5a4038';
    ctx.fillRect(tree.x - tree.r * 0.09, bottom - tree.h * 0.03, tree.r * 0.18, tree.h * 0.09 * grow);

    for (const p of parts) {
        p.z = Math.sin(p.a + angle) * p.r;
    }
    parts.sort((a, b) => a.z - b.z); 

    for (const p of parts) {
        if (1 - p.y > grow) continue;

        const k = 1 + p.z * 0.18;
        const x = tree.x + Math.cos(p.a + angle) * p.r * tree.r * k;
        const y = tree.top + p.y * tree.h + p.z * tree.r * 0.13;

        ctx.globalAlpha = Math.max(0.35, Math.min(1, 0.75 + 0.25 * p.z));
        drawPart(p, x, y, k, time);
    }
    ctx.globalAlpha = 1;

    if (t > 0.85) {
        drawStar(tree.x, tree.top - tree.r * 0.05, tree.r * 0.14 * (1 + 0.06 * Math.sin(time / 400)));
    }
}

function loop(time) {
    ctx.clearRect(0, 0, W, H);
    drawSnow(time);
    if (start) drawTree(time);
    requestAnimationFrame(loop);
}

btn.onclick = () => {
    btn.classList.add('gone');
    btn.disabled = true;
    document.body.classList.add('on');
    buttons.forEach(b => b.tabIndex = 0);
    start = performance.now();
};

msg.onclick = () => msg.hidden = true;

canvas.onpointerdown = e => {
    dragX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
};

canvas.onpointermove = e => {
    if (dragX === null) return;
    angle -= (e.clientX - dragX) * 0.012;
    dragX = e.clientX;
};

canvas.onpointerup = canvas.onpointercancel = () => dragX = null;

window.onresize = resize;
resize();
requestAnimationFrame(loop);