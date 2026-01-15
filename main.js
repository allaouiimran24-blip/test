/* main.js - FINAL: Low Power Drop Rate + Manual Aim + Slower Speed */

// --- 1. CONFIGURATION ---
const FIELD_W = 400;
const FIELD_H = 550;
const PADDLE_W_DEFAULT = 105;
const BALL_R = 10; 
const MAX_SPEED = 6;       
const MIN_SPEED = 3.5; 
const LAUNCH_SPEED = 5;    

const CUTE_COLORS = [
    '#e05ec6ff', '#c344edff', '#df3854ff', '#a72c72ff', '#bdb2ff', '#ff99c8', '#fcbad3', '#aa96da'
];

const BREAK_MESSAGES = ["Love you", "Kanbghik", "zwiwna", "l3meeeeeeeeeeeeeeer", "Wa3ra", "Cute", "❤️❤️"];
const TRANSITION_MESSAGES = [
    "mab9a walu azwina 💖", "keep going 😘", "nty wa3ra kont 3arfha hh😘", 
    "zidi mab9a walu ❤️", "bravo 3lik a hbibaty😘", "rak ghadia mzyan al3mr! ❤️"
];

// --- SVG ICONS ---
const SHAPES_SVG = {
    'skin-heart': `<svg viewBox="0 0 24 24" width="24" height="24" fill="#ff3366" style="filter: drop-shadow(0 0 2px #ff0055);"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    'skin-moon': `<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffd700" style="filter: drop-shadow(0 0 2px #ffa500); transform: rotate(-15deg);"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-3.03 0-5.5-2.47-5.5-5.5 0-1.82.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg>`,
    'skin-diamond': `<svg viewBox="0 0 24 24" width="24" height="24" fill="#00e5ff" style="filter: drop-shadow(0 0 3px #00acc1);"><path d="M12 2L2 12l10 10 10-10L12 2z"/></svg>`,
    'skin-circle': `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="url(#grad1)" stroke="white" stroke-width="1"/><defs><radialGradient id="grad1" cx="30%" cy="30%" r="70%"><stop offset="0%" style="stop-color:rgb(255,255,255);stop-opacity:1" /><stop offset="100%" style="stop-color:rgb(255,105,180);stop-opacity:1" /></radialGradient></defs></svg>`
};

// --- 2. GAME STATE ---
let score = 0;
let lives = 3;
let level = 1;
let gameActive = false;
let isPaused = false;
let isLaunched = false;

let paddleX = (FIELD_W - PADDLE_W_DEFAULT) / 2;
let paddleW = PADDLE_W_DEFAULT;
let balls = []; 
let keys = {};

// --- AIMING VARIABLES ---
let aimAngle = -Math.PI / 2; // Starts pointing UP

// --- CUSTOMIZATION STATE ---
let ballSkinClass = 'skin-heart'; 
let userPaddlePattern = 'pattern-glossy'; 
let userPaddleColor = '#ff69b4'; 

let stickyMode = false;
let fireballMode = false;
let stickyBallOffset = 0;

// --- 3. DOM ELEMENTS ---
const paddleEl = document.getElementById('paddle');
const playfield = document.getElementById('playfield');
const hudScore = document.getElementById('score');
const hudLives = document.getElementById('lives');
const hudLevel = document.getElementById('level');
const powerMsg = document.getElementById('power-msg');
const pauseMenu = document.getElementById('pause-menu');
const statusMenu = document.getElementById('status-menu');
const statusMessage = document.getElementById('status-message');

// --- 4. CSS GENERATOR ---
function injectGlobalStyles() {
    const styleId = 'game-shapes-css';
    if (document.getElementById(styleId)) document.getElementById(styleId).remove();

    let paddleBgImage = '';
    if (userPaddlePattern === 'pattern-dots') {
        paddleBgImage = `radial-gradient(rgba(255,255,255,0.5) 15%, transparent 16%),
                         radial-gradient(rgba(255,255,255,0.5) 15%, transparent 16%)`;
    } else if (userPaddlePattern === 'pattern-stripes') {
        paddleBgImage = `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            rgba(255,255,255,0.2) 10px,
            rgba(255,255,255,0.2) 20px
        )`;
    } else {
        paddleBgImage = `linear-gradient(to bottom, rgba(255,255,255,0.4) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)`;
    }

    const css = `
        .ball-node {
            position: absolute; background: transparent !important; box-shadow: none !important; border: none !important;
            display: flex; justify-content: center; align-items: center; width: 24px; height: 24px; z-index: 50; pointer-events: none;
        }
        .ball-fire svg { filter: drop-shadow(0 0 6px #ff4500) !important; }
      /* --- Cupid Arrow Style (سهم كيوبيد) --- */

.aim-arrow {
    position: absolute;
    width: 100px; /* طولناه شوية باش يبان */
    height: 10px; /* باش يهز القلب */
    background: transparent;
    transform-origin: 0 50%; /* كيدور من الجنب (من عند الكرة) */
    pointer-events: none;
    z-index: 50;
    display: flex;
    align-items: center;
}

/* الخط ديال السهم (العود) */
.aim-line {
    width: 100%;
    height: 3px;
    /* لون غادي من الشفاف للأحمر */
    background: linear-gradient(90deg, transparent 10%, #ff3366 100%);
    border-radius: 2px;
    box-shadow: 0 0 4px #ff0055;
}

/* الراس ديال السهم (القلب) */
.aim-arrow::after {
    content: "❤";       /* رمز القلب */
    position: absolute;
    right: -14px;       /* باش يجي فالراس */
    color: #ff3366;
    font-size: 28px;    /* كبرناه باش يبان */
    
    /* باش يجي القلب ناعس وكايشوف لقدام */
    transform: rotate(90deg); 
    
    /* شوية ديال الظل باش يبان كيضوي */
    text-shadow: 0 0 5px #ff0055, 0 0 10px #ff69b4;
    
    /* (اختياري) انيماسيون خفيفة */
    animation: pulseArrow 1s infinite alternate;
}

/* الريش ديال السهم من اللور (اختياري باش يبان سهم حقيقي) */
.aim-arrow::before {
    content: "💘"; /* ولا ريشة */
    font-size: 20px;
    position: absolute;
    left: 10px;
    opacity: 0.7;
    transform: rotate(45deg);
}

@keyframes pulseArrow {
    from { transform: rotate(90deg) scale(1); }
    to { transform: rotate(90deg) scale(1.2); }
}

        #paddle {
            background-color: ${userPaddleColor} !important;
            background-image: ${paddleBgImage} !important;
            background-size: ${userPaddlePattern === 'pattern-dots' ? '12px 12px' : 'auto'};
            background-position: ${userPaddlePattern === 'pattern-dots' ? '0 0, 6px 6px' : '0 0'};
            border: 2px solid white; border-radius: 12px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3), 0 0 10px ${userPaddleColor};
        }

        .skin-btn {
            width: 50px; height: 50px; border-radius: 12px; background: rgba(255,255,255,0.2); border: 2px solid #fff;
            display: flex; justify-content: center; align-items: center; cursor: pointer; transition: 0.2s; position: relative;
        }
        .skin-btn.selected { background: rgba(255,255,255,0.8); border-color: #ff0055; transform: scale(1.1); }
        .color-dot { width: 30px; height: 30px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.2); }
        .section-title { color: white; margin: 10px 0 5px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold; }
        .options-row { display: flex; gap: 10px; margin-bottom: 5px; flex-wrap: wrap; justify-content: center; }
        .paddle-preview { width: 30px; height: 15px; border: 1px solid white; border-radius: 4px; }
    `;

    const style = document.createElement('style');
    style.id = styleId; style.innerHTML = css;
    document.head.appendChild(style);
}

// --- 5. SETUP MENU ---
function showSkinSelection() {
    injectGlobalStyles(); 
    const menuDiv = document.createElement('div');
    menuDiv.id = 'skin-menu';
    menuDiv.style.position = 'absolute'; menuDiv.style.top = '0'; menuDiv.style.left = '0';
    menuDiv.style.width = '100%'; menuDiv.style.height = '100%';
    menuDiv.style.background = 'linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%)';
    menuDiv.style.display = 'flex'; menuDiv.style.flexDirection = 'column';
    menuDiv.style.justifyContent = 'center'; menuDiv.style.alignItems = 'center';
    menuDiv.style.zIndex = '2000'; menuDiv.style.fontFamily = 'sans-serif';

    const title = document.createElement('h2');
    title.innerText = "Setup 💖"; title.style.color = '#fff'; title.style.marginBottom = '10px';
    menuDiv.appendChild(title);

    const lbl1 = document.createElement('div'); lbl1.className = 'section-title'; lbl1.innerText = "Ball Shape"; menuDiv.appendChild(lbl1);
    const shapeRow = document.createElement('div'); shapeRow.className = 'options-row';
    const shapes = [{id: 'skin-heart', label: 'Heart'}, {id: 'skin-moon', label: 'Moon'}, {id: 'skin-diamond', label: 'Gem'}, {id: 'skin-circle', label: 'Orb'}];
    shapes.forEach(s => {
        const btn = document.createElement('div'); btn.className = 'skin-btn';
        if(ballSkinClass === s.id) btn.classList.add('selected');
        btn.innerHTML = SHAPES_SVG[s.id];
        btn.onclick = () => { ballSkinClass = s.id; updateSelection(shapeRow, btn); };
        shapeRow.appendChild(btn);
    });
    menuDiv.appendChild(shapeRow);

    const lblColor = document.createElement('div'); lblColor.className = 'section-title'; lblColor.innerText = "Paddle Color"; menuDiv.appendChild(lblColor);
    const colorRow = document.createElement('div'); colorRow.className = 'options-row';
    const palette = ['#ff69b4', '#9b59b6', '#3498db', '#e74c3c', '#2ecc71', '#f1c40f'];
    palette.forEach(c => {
        const btn = document.createElement('div'); btn.className = 'skin-btn';
        if(c === userPaddleColor) btn.classList.add('selected');
        const dot = document.createElement('div'); dot.className = 'color-dot'; dot.style.backgroundColor = c; btn.appendChild(dot);
        btn.onclick = () => { userPaddleColor = c; updateSelection(colorRow, btn); injectGlobalStyles(); document.querySelectorAll('.paddle-preview').forEach(p => p.style.backgroundColor = c); };
        colorRow.appendChild(btn);
    });
    menuDiv.appendChild(colorRow);

    const lbl2 = document.createElement('div'); lbl2.className = 'section-title'; lbl2.innerText = "Paddle Style"; menuDiv.appendChild(lbl2);
    const patRow = document.createElement('div'); patRow.className = 'options-row';
    const patterns = [{ id: 'pattern-dots', label: 'Dots' }, { id: 'pattern-stripes', label: 'Stripes' }, { id: 'pattern-glossy', label: 'Plain' }];
    patterns.forEach(pat => {
        const btn = document.createElement('div'); btn.className = 'skin-btn';
        if(pat.id === userPaddlePattern) btn.classList.add('selected');
        const mini = document.createElement('div'); mini.className = 'paddle-preview'; mini.style.backgroundColor = userPaddleColor; 
        if (pat.id === 'pattern-dots') { mini.style.backgroundImage = 'radial-gradient(rgba(255,255,255,0.7) 15%, transparent 16%)'; mini.style.backgroundSize='4px 4px'; }
        if (pat.id === 'pattern-stripes') mini.style.backgroundImage = 'repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.4) 2px, rgba(255,255,255,0.4) 4px)';
        btn.appendChild(mini);
        btn.onclick = () => { userPaddlePattern = pat.id; updateSelection(patRow, btn); injectGlobalStyles(); };
        patRow.appendChild(btn);
    });
    menuDiv.appendChild(patRow);

    const startBtn = document.createElement('button');
    startBtn.innerText = "PLAY ❤️";
    startBtn.style.padding = "10px 40px"; startBtn.style.fontSize = "18px"; startBtn.style.border = "none"; startBtn.style.borderRadius = "30px";
    startBtn.style.background = "#fff"; startBtn.style.color = "#ff3366"; startBtn.style.fontWeight = "bold"; startBtn.style.cursor = "pointer";
    startBtn.style.marginTop = "20px"; startBtn.style.boxShadow = "0 5px 15px rgba(0,0,0,0.2)";
    startBtn.onclick = () => { menuDiv.remove(); init(); };
    menuDiv.appendChild(startBtn);
    playfield.appendChild(menuDiv);
}

function updateSelection(container, clickedBtn) {
    container.querySelectorAll('.skin-btn').forEach(b => b.classList.remove('selected'));
    clickedBtn.classList.add('selected');
}

// --- 6. INITIALIZATION ---
function init() {
    gameActive = true;
    setupLevel();
    resetBall();
    const resumeBtn = document.getElementById('resume-btn');
    if(resumeBtn) resumeBtn.onclick = togglePause;
    requestAnimationFrame(gameLoop);
    createBackgroundHearts(); 
}

// --- 7. LEVEL LOGIC (UPDATED PROBABILITIES) ---
function setupLevel() {
    document.querySelectorAll('.brick').forEach(b => b.remove());
    hudLevel.innerText = level;
    if (lives < 3) { if (level<5) lives=3; if(level<10 && level<15) lives=4; if(level>=15) lives=5; }
    if (level === 10) lives = Math.max(lives, 4);
    if (level === 20) lives = Math.max(lives, 10); 
    hudLives.innerText = lives;

    const rows = 12; const cols = 8;  
    const mapSmallHeart = [[0, 0, 1, 0, 0, 1, 0, 0],[0, 1, 1, 1, 1, 1, 1, 0],[0, 1, 1, 1, 1, 1, 1, 0],[0, 0, 1, 1, 1, 1, 0, 0],[0, 0, 0, 1, 1, 0, 0, 0]];
    const mapHeart = [[0,1,1,0,0,1,1,0],[1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1],[0,1,1,1,1,1,1,0],[0,0,1,1,1,1,0,0],[0,0,0,1,1,0,0,0]];
    const mapGiantHeart = [[0, 1, 1, 0, 0, 1, 1, 0],[1, 1, 1, 1, 1, 1, 1, 1],[1, 1, 1, 1, 1, 1, 1, 1],[1, 1, 1, 1, 1, 1, 1, 1],[0, 1, 1, 1, 1, 1, 1, 0],[0, 0, 1, 1, 1, 1, 0, 0],[0, 0, 0, 1, 1, 0, 0, 0]];

    for (let r = 0; r < rows; r++) {
        let rowColor = CUTE_COLORS[r % CUTE_COLORS.length];
        for (let c = 0; c < cols; c++) {
            let place = false; let isStrong = false; 
            switch(level) {
                case 1: if (r < mapSmallHeart.length && mapSmallHeart[r][c] === 1) { place = true; rowColor = '#ff69b4'; } break;
                case 2: if (r < 6 && (r+c)%2 === 0) place = true; break; 
                case 3: if (r < 6 && c >= r && c < cols-r) place = true; break; 
                case 4: if (Math.abs(c-3.5) + Math.abs(r-4) < 3.5) place = true; break; 
                case 5: if ((r === 0 || r === 7) && (c === 0 || c === 7)) { place = true; } else if (c === 0 || c === 7) { if (r < 7) place = true; } else if ((r==3 && (c==2||c==5)) || (r==4 && c>0 && c<7) || (r==5 && c>1 && c<6) || (r==6 && (c==3||c==4))) { place = true; } break;
                case 6: if (r < 8 && (c === r || c === 7 - r)) place = true; break; 
                case 7: if (Math.sqrt((c-3.5)**2 + (r-4)**2) < 4) place = true; break; 
                case 8: if (r < 9 && c % 2 !== 0) place = true; break; 
                case 9: if (r < 9 && (c+r)%3 === 0) place = true; break; 
                case 10: if (r < mapHeart.length && mapHeart[r][c] === 1) place = true; break;
                case 11: if (r < 7 && (r%2===0 || c===0 || c===7)) place = true; break; 
                case 12: if (r < 8 && (c < 2 || c > 5 || (r === 4))) place = true; break; 
                case 13: if (r < 8 && ((r+c)%4 === 0 || (r-c)%4 === 0)) place = true; break; 
                case 14: if (r < 8 && Math.random() > 0.4) place = true; break; 
                case 15: if ((Math.abs(c-3.5)+Math.abs(r-5) < 5) && (Math.abs(c-3.5)+Math.abs(r-5) > 2)) place = true; break;
                case 16: if (r < 7) place = true; break;
                case 17: if (r < 8 && (c%2 === 0 || r%4 === 0)) place = true; break;
                case 18: if (r < 8 && ((c >= r && c < cols-r) || (c >= (7-r) && c < cols-(7-r)))) place = true; break;
                case 19: if (r < 7 && Math.random() > 0.3) place = true; break;
                case 20: if (r < mapGiantHeart.length && mapGiantHeart[r][c] === 1) place = true; break;
                default: if (r < 6) place = true;
            }
            if (place) {
                let pType = 'normal';
                if (level === 20) { pType = 'fire'; }
                else if (!isStrong) {
                    let rnd = Math.random(); 
                    // ⬇️ MODIFIED PROBABILITIES (More Rare)
                    if (rnd < 0.02) pType = 'multi';       // 2% chance
                    else if (rnd < 0.04) pType = 'fire';   // 2% chance
                    else if (rnd < 0.06) pType = 'large';  // 2% chance
                    else if (rnd < 0.08) pType = 'sticky'; // 2% chance
                    else if (rnd < 0.085) pType = 'life';  // 0.5% chance
                } else { pType = 'strong'; rowColor = '#fa0483ff'; }
                let b = createBrick(c * 50, r * 30 + 50, pType, rowColor);
                if (pType === 'strong') { b.dataset.hits = 2; b.classList.add('strong'); }
            }
        }
    }
}

function createBrick(x, y, forcedPower, colorOverride) {
    const b = document.createElement('div');
    b.className = 'brick normal';
    b.style.left = x + 'px'; b.style.top = y + 'px';
    b.style.backgroundColor = colorOverride || '#f8aef8ff';
    b.style.border = '1px solid rgba(247, 6, 171, 0.4)';
    b.style.boxShadow = `0 0 5px ${colorOverride}`;
    if (forcedPower && forcedPower !== 'normal') { b.dataset.power = forcedPower; b.classList.add(`power-${forcedPower}`); }
    b.dataset.hits = 1; playfield.appendChild(b);
    return b;
}

// --- 8. RESET LOGIC ---
function resetBall() {
    isLaunched = false;
    aimAngle = -Math.PI / 2; // Reset aim to center up
    if (level !== 10) fireballMode = false; 
    stickyMode = false; 
    paddleW = PADDLE_W_DEFAULT;
    paddleEl.style.width = paddleW + 'px';
    paddleEl.classList.remove('sticky');
    balls = [];
    balls.push({ x: paddleX + paddleW/2, y: FIELD_H - 40, vx: 0, vy: 0 });
    draw(); 
}

// --- 9. GAME LOOP ---
function gameLoop() {
    if (!isPaused && gameActive) { update(); draw(); }
    requestAnimationFrame(gameLoop);
}

function update() {
    if (keys['ArrowLeft'] && paddleX > 0) paddleX -= 8;
    if (keys['ArrowRight'] && paddleX < FIELD_W - paddleW) paddleX += 8;

    if (!isLaunched) {
        if (keys['ArrowUp']) aimAngle -= 0.06;   
        if (keys['ArrowDown']) aimAngle += 0.06; 
        
        const minAngle = -Math.PI + 0.2; 
        const maxAngle = -0.2;           
        if (aimAngle < minAngle) aimAngle = minAngle;
        if (aimAngle > maxAngle) aimAngle = maxAngle;

        balls[0].y = FIELD_H - 45; 
        if (stickyMode) balls[0].x = paddleX + stickyBallOffset; else balls[0].x = paddleX + paddleW/2; 
    } else {
        updatePhysics();
    }
}

function updatePhysics() {
    let speedMult = window.innerWidth < 600 ? 1.6 : 1; 
    for (let i = balls.length - 1; i >= 0; i--) {
        let b = balls[i];
        b.x += b.vx * speedMult; b.y += b.vy * speedMult;

        if (b.x < BALL_R) { b.x = BALL_R; b.vx *= -1; } else if (b.x > FIELD_W - BALL_R) { b.x = FIELD_W - BALL_R; b.vx *= -1; }
        if (b.y < BALL_R) { b.y = BALL_R; b.vy *= -1; }

        if (b.vy > 0 && b.y > FIELD_H - 50) {
            let testX = Math.max(paddleX, Math.min(b.x, paddleX + paddleW));
            let testY = FIELD_H - 32;
            let dist = Math.sqrt((b.x - testX)**2 + (b.y - testY)**2);
            if (dist <= BALL_R + 4) { 
                if (stickyMode && balls.length === 1) {
                    isLaunched = false; stickyBallOffset = b.x - paddleX;
                    stickyBallOffset = Math.max(BALL_R, Math.min(stickyBallOffset, paddleW - BALL_R));
                    b.vx = 0; b.vy = 0; b.y = FIELD_H - 45; continue; 
                }
                b.vy = -Math.abs(b.vy);
                let hitPoint = (b.x - (paddleX + paddleW/2)) / (paddleW/2);
                b.vx = hitPoint * MAX_SPEED; 
                limitSpeed(b);
            }
        }

        let bricks = document.querySelectorAll('.brick');
        let hitBrick = false;
        for (let br of bricks) {
            if (hitBrick) break; 
            let brL = parseInt(br.style.left); let brR = brL + 48; let brT = parseInt(br.style.top); let brB = brT + 20; 
            if (b.x + BALL_R > brL && b.x - BALL_R < brR && b.y + BALL_R > brT && b.y - BALL_R < brB) {
                hitBrick = true;
                if (!fireballMode) {
                    let overlapX = (b.vx > 0) ? (brL - (b.x + BALL_R)) : (brR - (b.x - BALL_R));
                    let overlapY = (b.vy > 0) ? (brT - (b.y + BALL_R)) : (brB - (b.y - BALL_R));
                    if (Math.abs(overlapX) < Math.abs(overlapY)) b.vx *= -1; else b.vy *= -1;
                }
                let hits = parseInt(br.dataset.hits) - 1; br.dataset.hits = hits;
                spawnFloatingText(b.x, b.y);
                if (hits <= 0) {
                    activatePower(br.dataset.power); br.remove();
                    score += 20; hudScore.innerText = score;
                    if (document.querySelectorAll('.brick').length === 0) {
                        balls = []; 
                        if (level >= 10 && level < 20) startLevelTransition(); else if (level === 20) showVictory(); else startLevelTransition();
                        return; 
                    }   
                } else br.classList.add('cracked');
            }
        }
        if (b.y > FIELD_H) {
            balls.splice(i, 1);
            if (balls.length === 0) { lives--; hudLives.innerText = lives; if (lives <= 0) gameOver(); else resetBall(); }
        }
    }
}

function limitSpeed(b) {
    let s = Math.sqrt(b.vx*b.vx + b.vy*b.vy);
    if (s > MAX_SPEED) { let r = MAX_SPEED/s; b.vx*=r; b.vy*=r; }
    if (Math.abs(b.vy) < MIN_SPEED) b.vy = (b.vy < 0 ? -MIN_SPEED : MIN_SPEED);
}

// --- 10. DRAW ---
function draw() {
    paddleEl.style.left = paddleX + 'px';
    document.querySelectorAll('.ball-node').forEach(el => el.remove());
    document.querySelectorAll('.aim-arrow').forEach(el => el.remove()); 
    
// ... داخل function draw() ...

// Draw Aim Arrow (Only if not launched)
if (!isLaunched && balls.length > 0) {
    const arrow = document.createElement('div');
    arrow.className = 'aim-arrow';
    
    // السهم كيبدا من وسط الكرة
    arrow.style.left = balls[0].x + 'px';
    arrow.style.top = balls[0].y + 'px';
    
    const line = document.createElement('div');
    line.className = 'aim-line';
    arrow.appendChild(line);
    
    // التدوير
    arrow.style.transform = `rotate(${aimAngle}rad)`;
    
    playfield.appendChild(arrow);
}
    balls.forEach(b => {
        const el = document.createElement('div');
        el.className = 'ball-node'; 
        if (fireballMode) el.classList.add('ball-fire');
        el.innerHTML = SHAPES_SVG[ballSkinClass];
        el.style.left = (b.x - 12) + 'px'; 
        el.style.top = (b.y - 12) + 'px'; 
        playfield.appendChild(el);
    });
}

// --- HELPERS & EVENTS ---
function launchBall() {
    if (!isLaunched && gameActive) {
        isLaunched = true;
        balls.forEach(b => {
            b.vx = LAUNCH_SPEED * Math.cos(aimAngle);
            b.vy = LAUNCH_SPEED * Math.sin(aimAngle);
        });
        if (isPaused) togglePause();
    }
}

function activatePower(type) {
    if (!type || type === 'undefined' || type === 'normal') return;
    showMsg(type.toUpperCase() + "!");
    if (type === 'multi') { if(balls[0]) { balls.push({x: balls[0].x, y: balls[0].y, vx: -3, vy: -5}); balls.push({x: balls[0].x, y: balls[0].y, vx: 3, vy: -5}); } } 
    else if (type === 'life') { lives++; hudLives.innerText = lives; }
    else if (type === 'large') { paddleW = 150; paddleEl.style.width = '150px'; setTimeout(() => { paddleW = PADDLE_W_DEFAULT; paddleEl.style.width = paddleW+'px'; }, 2000); }
    else if (type === 'fire') { fireballMode = true; setTimeout(() => { fireballMode = false; }, 5000); }
    else if (type === 'sticky') { stickyMode = true; paddleEl.classList.add('sticky'); setTimeout(() => { stickyMode = false; paddleEl.classList.remove('sticky'); launchBall(); }, 5000); }
}

function showMsg(text) {
    if(!powerMsg) return;
    powerMsg.innerText = text; powerMsg.classList.remove('hidden');
    powerMsg.style.animation = 'none'; powerMsg.offsetHeight; powerMsg.style.animation = 'fadeUp 1s forwards';
}

function spawnFloatingText(x, y) {
    if (Math.random() > 0.3 && level !== 10) return;
    const msg = BREAK_MESSAGES[Math.floor(Math.random() * BREAK_MESSAGES.length)];
    const el = document.createElement('div'); el.innerText = msg;
    el.style.position = 'absolute'; el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.color = '#fff'; el.style.fontWeight = 'bold'; el.style.fontSize = '14px'; el.style.textShadow = '0 0 4px #ff007f';
    el.style.pointerEvents = 'none'; el.style.zIndex = '100';
    playfield.appendChild(el);
    el.animate([{ transform: 'translate(-50%, 0) scale(1)', opacity: 1 }, { transform: 'translate(-50%, -40px) scale(1.2)', opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => el.remove();
}

function createBackgroundHearts() {
    const bgContainer = document.getElementById('love-background');
    if(!bgContainer) return;
    setInterval(() => {
        const heart = document.createElement('div'); heart.classList.add('bg-heart'); heart.innerHTML = "❤";
        const startLeft = Math.random() * 100; const duration = Math.random() * 10 + 5; const size = Math.random() * 30 + 10;
        heart.style.left = startLeft + 'vw'; heart.style.animationDuration = duration + 's'; heart.style.fontSize = size + 'px';
        bgContainer.appendChild(heart); setTimeout(() => heart.remove(), duration * 1000);
    }, 400);
}

function gameOver() {
    gameActive = false; statusMenu.classList.remove('hidden');
    const messages = ["mahtajich trbhi nty wa3ra ❤️", "kanbghik azwiwna 🌹", "love youuuuuuuuuuuuuu 💖", "baraka matwad3i ghi rbhi 3arfk wa3ra 😘"];
    statusMessage.innerHTML = messages[Math.floor(Math.random() * messages.length)];
}

function showVictory() {
    gameActive = false; statusMenu.classList.remove('hidden');
    statusMessage.innerHTML = "YOU WON! ❤️💍<br> kanbghiiiiiiiiiik !";
    setInterval(spawnHeartFirework, 200);
}

function togglePause() {
    if (!gameActive) return; 
    isPaused = !isPaused;
    if (isPaused) pauseMenu.classList.remove('hidden'); else pauseMenu.classList.add('hidden');
}

function startLevelTransition() {
    const transScreen = document.getElementById('level-transition');
    const transText = transScreen.querySelector('h2'); 
    let msg = TRANSITION_MESSAGES[Math.floor(Math.random() * TRANSITION_MESSAGES.length)];
    if (level === 10) msg="haki wslty lns tri9 muh 3lik alwa3ra ❤️‍🔥";
    if(transText) transText.innerHTML = `LEVEL ${level} COMPLETE<br><span style="font-size:0.6em; color:#ffb7b2">${msg}</span>`;
    transScreen.classList.remove('hidden');
    let fwInt = setInterval(spawnHeartFirework, 300);
    setTimeout(() => { clearInterval(fwInt); transScreen.classList.add('hidden'); level++; setupLevel(); resetBall(); }, 3000);
}

function spawnHeartFirework() {
    const container = document.getElementById('playfield');
    const centerX = Math.random() * FIELD_W; const centerY = Math.random() * (FIELD_H/2);
    const colors = ['#ff0000', '#ff1493', '#ff69b4', '#ffffff'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 12; i++) {
        const p = document.createElement('div'); p.innerText = '❤'; p.style.position = 'absolute'; p.style.color = color;
        p.style.left = centerX + 'px'; p.style.top = centerY + 'px'; p.style.fontSize = '20px'; p.style.zIndex = '200';
        container.appendChild(p);
        const angle = (Math.PI * 2 * i) / 12; const vel = 60;
        p.animate([{ transform: 'translate(0,0) scale(0.5)', opacity: 1 }, { transform: `translate(${Math.cos(angle)*vel}px, ${Math.sin(angle)*vel}px) scale(1.5)`, opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => p.remove();
    }
}

// EVENTS
window.addEventListener('keydown', e => {
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code) > -1) {
        e.preventDefault();
    }
    keys[e.key] = true;
    if (e.key === ' ') launchBall(); 
    if (e.key === 'p' || e.key === 'Escape') togglePause();
});
window.addEventListener('keyup', e => keys[e.key] = false);

playfield.addEventListener('mousemove', function(e) {
    if (!isLaunched && gameActive) {
        const rect = playfield.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const ball = balls[0];
        if (ball) {
            aimAngle = Math.atan2(mouseY - ball.y, mouseX - ball.x);
            if (aimAngle > -0.2) aimAngle = -0.2;
            if (aimAngle < -Math.PI + 0.2) aimAngle = -Math.PI + 0.2;
        }
    }
});

playfield.addEventListener('touchmove', function(e) {
    e.preventDefault(); var touch = e.touches[0]; var rect = playfield.getBoundingClientRect(); var touchX = touch.clientX - rect.left; 
    paddleX = touchX - (paddleW / 2); if (paddleX < 0) paddleX = 0; if (paddleX > FIELD_W - paddleW) paddleX = FIELD_W - paddleW;
}, { passive: false });

playfield.addEventListener('touchstart', function(e) {
    launchBall(); 
}, { passive: false });

showSkinSelection();