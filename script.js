const timer_second = document.querySelector(".timer_second");
const timer_minute = document.querySelector(".timer_minute");
const timer_hour = document.querySelector(".timer_hour");
const timer_day = document.querySelector(".timer_day");

const loadedAt = new Date();
const newYear = new Date(loadedAt.getFullYear() + 1, 0, 1, 0, 0, 0);

let startedNewYear = false;
let startTime = null;

function time() {
    const now = new Date();

    if (!startedNewYear && now >= newYear) {
        startedNewYear = true;
        startTime = newYear.getTime();

        startNewYearFireworks();
    }

    const diff = startedNewYear
        ? now.getTime() - startTime
        : newYear.getTime() - now.getTime();

    const day = Math.floor(diff / 86400000);
    const hour = Math.floor(diff / 3600000) % 24;
    const minute = Math.floor(diff / 60000) % 60;

    const second = startedNewYear
        ? Math.floor(diff / 1000) % 60
        : Math.ceil(diff / 1000) % 60;

    timer_second.textContent = String(second).padStart(2, "0");
    timer_minute.textContent = String(minute).padStart(2, "0");
    timer_hour.textContent = String(hour).padStart(2, "0");
    timer_day.textContent = String(day).padStart(2, "0");
}

function updateTimer() {
    time();

    const delay = 1000 - (Date.now() % 1000);
    setTimeout(updateTimer, delay);
}

updateTimer();



const cursor = document.querySelector("#custom-cursor");

if (cursor) {
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function updateCursor() {
        currentX = mouseX;
        currentY = mouseY;

        cursor.style.transform = `translate(${currentX}px, ${currentY}px) translate(-8px, 0px)`;

        requestAnimationFrame(updateCursor);
    }

    requestAnimationFrame(updateCursor);

    document.addEventListener("mouseleave", () => {
        cursor.style.opacity = "0";
    });

    document.addEventListener("mouseenter", () => {
        cursor.style.opacity = "1";
    });
}



const particles = document.querySelector("#particles");

function createParticle(x, y) {
    const particle = document.createElement("div");
    particle.classList.add("particle");

    particle.style.left = x + "px";
    particle.style.top = y + "px";

    const size = Math.random() * 6 + 2;

    particle.style.width = size + "px";
    particle.style.height = size + "px";

    particles.appendChild(particle);

    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 150 + 10;

    const moveX = Math.cos(angle) * distance;
    const moveY = Math.sin(angle) * distance;

    const colors = [
        { time: 0, color: [255, 255, 255] },
        { time: 0.15, color: [255, 25, 25] },
        { time: 0.25, color: [255, 105, 10] },
        { time: 0.35, color: [255, 165, 25] }
    ];

    const duration = 750;
    const start = performance.now();

    function animateParticle(now) {
        const progress = Math.min((now - start) / duration, 1);

        let index = colors.findIndex((c, i) =>
            i < colors.length - 1 && progress >= c.time && progress <= colors[i + 1].time);

        if (index === -1) index = colors.length - 2;

        const first = colors[index];
        const second = colors[index + 1];

        const t = (progress - first.time) / (second.time - first.time);

        const rgb = first.color.map((value, i) =>
            Math.round(value + (second.color[i] - value) * t));

        const color = `rgb(${rgb.join(",")})`;

        particle.style.background = `
            radial-gradient(
                circle,
                white 0%,
                ${color} 50%,
                rgba(${rgb.join(",")}, 0.5) 65%,
                transparent 100%
            )
        `;

        if (progress < 1) {
            requestAnimationFrame(animateParticle);
        }
    }

    requestAnimationFrame(animateParticle);

    particle.animate([
        {
            transform: "translate(0, 0) scale(1)",
        },
        {
            transform: `translate(${moveX}px, ${moveY}px) scale(0)`,
        }
    ], {
        duration: duration,
        easing: "ease-out",
        fill: "forwards"
    });

    setTimeout(() => {
        particle.remove();
    }, duration);
}

document.addEventListener("click", (event) => {
    for (let i = 0; i < 20; i++) {
        createParticle(event.clientX, event.clientY);
    }
});

document.addEventListener("mousemove", (event) => {
    if(Math.random() < 0.5) {
        createParticle(event.clientX, event.clientY);
    }
});



const snowCanvas = document.querySelector("#snow");
const snow = snowCanvas.getContext("2d");

const sf = [];
let snowEnabled = true;
let snowHidden = null;
let createSnowflake = null;

snow.fillStyle = '#ffffff';

const smalSF = new Path2D();
smalSF.rect(0, 0, 10, 10);

const mediumSF = new Path2D();
mediumSF.rect(10, 0, 10, 10);
mediumSF.rect(0, 10, 10, 10);
mediumSF.rect(20, 10, 10, 10);
mediumSF.rect(10, 20, 10, 10);

const mediumFullSF = new Path2D();
mediumFullSF.rect(10, 0, 10, 10);
mediumFullSF.rect(0, 10, 10, 10);
mediumFullSF.rect(20, 10, 10, 10);
mediumFullSF.rect(10, 20, 10, 10);
mediumFullSF.rect(10, 10, 10, 10);

const bigSF = new Path2D();
bigSF.rect(0, 0, 10, 10);
bigSF.rect(10, 10, 10, 10);
bigSF.rect(20, 20, 10, 10);
bigSF.rect(0, 20, 10, 10);
bigSF.rect(20, 0, 10, 10);

function resizeSnowCanvas() {
    snowCanvas.width = innerWidth;
    snowCanvas.height = innerHeight;

    snow.fillStyle = '#ffffff';

    const referenceWidth = 1920;
    const referenceInterval = 20;
    const interval = referenceInterval * referenceWidth / snowCanvas.width;

    if (createSnowflake !== null) {
        clearInterval(createSnowflake);
    }

    createSnowflake = setInterval(() => {
        if (!snowEnabled || document.hidden) return;

        const randomType = Math.floor(Math.random() * 4);
        let type;
        if (randomType === 0) {
            type = smalSF;
        } else if (randomType === 1) {
            type = mediumSF;
        } else if (randomType === 2) {
            type = mediumFullSF;
        } else {
            type = bigSF;
        }

        const x = Math.round(Math.random() * snowCanvas.width);
        const y = -20;

        const size = Math.random() * 0.3 + 0.03;

        const speedY = Math.random() * 1.3 + 0.1;
        const speedX = Math.random() * 2 - 1;

        let opacity;
        if (size >= 0.2) {
            opacity = Math.random() * 0.5 + 0.4;
        }
        if (size <= 0.2) {
            opacity = Math.random() * 0.3 + 0.4;
        }

        sf.push({
            type,
            x,
            y,
            speedY,
            speedX,
            size,
            opacity
        });
    }, interval);
}

resizeSnowCanvas();
window.addEventListener("resize", resizeSnowCanvas);

function animatesf() {
    snow.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

    for (let i = 0; i < sf.length; i++) {
        sf[i].y += sf[i].speedY;
        sf[i].x += sf[i].speedX;

        if (sf[i].x >= snowCanvas.width + 25) {
            sf[i].x = -20;
        }
        if (sf[i].x <= -25) {
            sf[i].x = snowCanvas.width + 20;
        }

        snow.save();
        snow.translate(sf[i].x, sf[i].y);
        snow.scale(sf[i].size, sf[i].size);
        snow.globalAlpha = sf[i].opacity;
        snow.fill(sf[i].type);
        snow.restore();

        if (!snowEnabled) {
            sf[i].opacity *= 0.98;

            if (sf[i].opacity <= 0.01) {
                sf.splice(i, 1);
                i--;
                continue;
            }
        }

        if (sf[i].y >= snowCanvas.height + 20) {
            sf.splice(i, 1);
            i--;
        }
    }

    if (!document.hidden) {
        snowHidden = requestAnimationFrame(animatesf);
    } else {
        snowHidden = null;
    }
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        if (snowHidden !== null) {
            cancelAnimationFrame(snowHidden);
            snowHidden = null;
        }
    } else if (snowHidden === null) {
        snowHidden = requestAnimationFrame(animatesf);
    }
});

if (!document.hidden) {
    snowHidden = requestAnimationFrame(animatesf);
}




const snowToggle = document.querySelector("#snowToggle");
snowToggle.addEventListener("click", () => {
    snowEnabled = !snowEnabled;

    if(snowEnabled) {
        sf.length = 0;
    }

    snowToggle.textContent = snowEnabled
        ? "Выключить снег"
        : "Включить снег";
});



const soundToggle = document.querySelector(".soundToggle");
const soundIcon = document.querySelector(".soundIcon");
const arrowToggle = document.querySelector(".arrowToggle");
const soundList = document.querySelector(".soundList");
const soundButtons = document.querySelectorAll(".sound");

const sound = [
    "sound/Jingle Bell Rock.mp3",
    "sound/Let It Snow! Let It Snow! Let It Snow!.mp3",
    "sound/Rockin' Around the Christmas Tree.mp3",
    "sound/It's the Most Wonderful Time of the Year.mp3",
    "sound/Holly Jolly Christmas.mp3"
];

function randomSoundIndex() {
    let randomIndex;
    do {
        randomIndex = Math.floor(Math.random() * sound.length);
    } while (sound.length > 1 && randomIndex === lastSound);
    return randomIndex;
}

const audio = new Audio();

let soundEnabled = false;
let lastSound = -1;

function playSound(index) {
    lastSound = index;

    soundButtons.forEach(button => {
        button.classList.remove("playing");
    });

    const currentButton = document.querySelector(`.sound[data-sound="${index}"]`);
    if(currentButton) {
        currentButton.classList.add("playing");
    }

    audio.src = sound[index];
    audio.play();
}

soundToggle.addEventListener("click", () => {
    if (soundEnabled) {
        audio.pause();
        soundEnabled = false;
        soundIcon.src = "images/VolumeOff.png";
    } else {
        if (audio.src) {
            audio.play();
        } else {
            playSound(randomSoundIndex());
        }

        soundEnabled = true;
        soundIcon.src = "images/VolumeOn.png";
    }
});

arrowToggle.addEventListener("click", () => {
    soundList.classList.toggle("active");
});

audio.addEventListener("ended", () => {
    if (!soundEnabled) return;

    setTimeout(() => {
        if (!soundEnabled) return;

        playSound(randomSoundIndex());

    }, 3000);
});

soundButtons.forEach(button => {
    button.addEventListener("click", () => {
        const soundIndex = Number(button.dataset.sound);
        soundEnabled = true;
        soundIcon.src = "images/VolumeOn.png";
        playSound(soundIndex);

        soundList.classList.remove("active");
    });
});



const fireworksCanvas = document.querySelector("#fireworks");
const fw = fireworksCanvas.getContext("2d");

let fwWidth;
let fwHeight;

let fireworks = [];
let rockets = [];
let textParticles = [];
let fireworksStarted = false;
let fireworksStartTime = 0;
let lastFrameTime = 0;
let fireworksStage = 0;
let stageStartTime = 0;
let RocketTimer = null;
const fireworksDuration = 18000;

function resizeFireworks() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    fwWidth = window.innerWidth;
    fwHeight = window.innerHeight;

    fireworksCanvas.width = fwWidth * dpr;
    fireworksCanvas.height = fwHeight * dpr;

    fw.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeFireworks();
window.addEventListener("resize", resizeFireworks);

const fireworkColors = [
    [255, 205, 85],
    [255, 165, 45],
    [255, 235, 190],
    [220, 235, 255],
    [255, 55, 65],
    [220, 25, 65],
    [55, 125, 255],
    [65, 195, 255],
    [55, 220, 160],
    [65, 190, 95],
    [175, 85, 255],
    [245, 75, 190]
];

function randomFireworkColor() {
    const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
    return color;
}

function varyColor(color, amount = 18) {
    return color.map(channel => {
        return Math.max(0, Math.min(255, channel + (Math.random() * amount * 2 - amount)));
    });
}

const firstTextColors = [
    [255, 35, 45],
    [255, 45, 55],
    [255, 55, 65],
    [245, 35, 45],
    [250, 50, 60]
];

const secondTextColors = [
    [255, 195, 55],
    [255, 205, 65],
    [255, 215, 75],
    [250, 195, 55],
    [255, 210, 85]
];

const firstTextExplosionColors = [
    [255, 220, 45],
    [255, 200, 35],
    [255, 145, 20],
    [255, 105, 15],
    [255, 45, 35],
    [245, 25, 30]
];

function randomTextColor(palette) {
    const color = palette[Math.floor(Math.random() * palette.length)];
    return color;
}

function fireworkAnchor() {
    const timer = document.querySelector(".timer");
    if(fwWidth < 5024) {
        return {
            x: fwWidth * 0.5,
            y: fwHeight * 0.3
        }
    }
    const rect = timer.getBoundingClientRect();
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2 - 220
    };
}



function createRocket() {
    const margin = fwWidth * 0.10;
    const startX = margin + Math.random() * (fwWidth - margin * 2);
    const minHeight = fwHeight * 0.12;
    const maxHeight = fwHeight * 0.45;
    const targetY = minHeight + Math.random() * (maxHeight - minHeight);
    const direction = Math.random() < 0.5 ? -0.8 : 0.8;

    rockets.push({
        x: startX,
        startX: startX,

        y: fwHeight + 10,
        targetY: targetY,

        friction: 0.995,
        gravity: 0.015,

        speed: 8 + Math.random() * 8,
        direction: direction,
        curveStrength: 1 + Math.random() * 1,
        trail: []
    });
}

function createFirework(x, y) {
    const amount = 150 + Math.floor(Math.random() * 100);
    const baseColor = randomFireworkColor();

    for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3;

        fireworks.push({
            x,
            y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            gravity: 0.02 + Math.random() * 0.015,
            friction: 0.992,

            alpha: 1,
            decay: Math.random() * 0.003 + 0.001,

            size: Math.random() * 2 + 1,
            color: varyColor(baseColor, 18)
        });
    }
}


function explodeText() {
    for (const p of textParticles) {
        if(fwWidth > 2000) {
            if (Math.random() < 0.8) {
                continue;
            }
        }
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;

        fireworks.push({
            x: p.x,
            y: p.y,
            
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            gravity: 0.025,
            friction: 0.99,

            alpha: p.alpha,
            decay: 0.002,

            size: p.size,
            color: randomTextColor(firstTextExplosionColors)
        });
    }
    textParticles = [];
}




function textTargets(text, style) {
    const offscreen = document.createElement("canvas");
    const ctx = offscreen.getContext("2d");

    offscreen.width = fwWidth;
    offscreen.height = fwHeight;

    const anchor = fireworkAnchor();

    if (style === "text") {
        let fontSize = fwWidth * 0.08;

        ctx.font = `italic bold ${fontSize}px "Segoe Script", "Brush Script MT", cursive`;

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "white";

        if (fwWidth <= 768) {
            fontSize = fwWidth * 0.15;
            ctx.font = `italic bold ${fontSize}px "Segoe Script", "Brush Script MT", cursive`;

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "white";

            ctx.fillText("С НОВЫМ", anchor.x, anchor.y - fontSize * 0.6);
            ctx.fillText("ГОДОМ!", anchor.x, anchor.y + fontSize * 0.6);
        } else {
            ctx.fillText(text, anchor.x, anchor.y);
        }
    }

    if (style === "numbers") {
        let baseSize = fwWidth * 0.15;
        if(fwWidth <= 425) {
            baseSize = fwWidth * 0.25;
        } else if(fwWidth <= 768) {
            baseSize = fwWidth * 0.20;
        }
        const spacing = baseSize * 0.88;
        const characters = [...text].map((char, index, array) => {
            const positions = array.length === 4
                ? [
                    { y: -14, size: 1, angle: -0.1 },
                    { y: 12, size: 0.92, angle: 0.12 },
                    { y: -13, size: 1.04, angle: -0.12 },
                    { y: 9, size: 1.06, angle: 0.16 },
                ]
                : [];

            const position = positions[index];

            return {
                char,
                x: index - (array.length - 1) / 2,
                y: position.y,
                size: position.size,
                angle: position.angle
            };
        });
        
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "white";

        for (const item of characters) {
            ctx.save();
            ctx.translate(anchor.x + item.x * spacing, anchor.y + item.y);
            ctx.rotate(item.angle);
            ctx.font = `bold ${baseSize * item.size}px Arial`;
            ctx.fillText(item.char, 0, 0);
            ctx.restore();
        }
    }

    const imageData = ctx.getImageData(0, 0, fwWidth, fwHeight).data;
    const targets = [];
    const step = 4;

    for (let y = 0; y < fwHeight; y += step) {
        for (let x = 0; x < fwWidth; x += step) {
            const index = (y * fwWidth + x) * 4;

            if (imageData[index + 3] > 100) {
                targets.push({ x, y });
            }
        }
    }
    return targets;
}


function createText(text, style, appearDelay = 2000, appearSpeed = 0.025) {
    const targets = textTargets(text, style);

    for (let i = targets.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [targets[i], targets[j]] = [targets[j], targets[i]];
    }

    const palette = style === "text"
        ? firstTextColors
        : secondTextColors;

    for (const target of targets) {
        textParticles.push({
            x: target.x,
            y: target.y,

            vy: 0,

            alpha: 0,

            size: Math.random() * 1.3 + 1.5,
            color: varyColor(randomTextColor(palette), 12),

            appearStart: performance.now() + Math.random() * appearDelay, appearSpeed
        });
    }
}



function diffTimeRocket() {
    if (!fireworksStarted) return;

    const elapsed = performance.now() - fireworksStartTime;
    if (elapsed >= fireworksDuration) {
        RocketTimer = null;
        return;
    }
    createRocket();

    let delay = 400 + Math.random() * 400;
    if(fwWidth < 500) {
        delay = 500 + Math.random() * 400;
    }
    if(fwWidth >= 1920) {
        delay = 100 + Math.random() * 400;
    }

    RocketTimer = setTimeout(diffTimeRocket, delay);
}


function startNewYearFireworks() {
    if (fireworksStarted) return;
    if (RocketTimer) {
        clearTimeout(RocketTimer);
        RocketTimer = null;
    }
    fireworks = [];
    rockets = [];
    textParticles = [];
    fireworksStarted = true;
    fireworksStage = 1;
    fireworksStartTime = performance.now();
    stageStartTime = fireworksStartTime;
    lastFrameTime = fireworksStartTime;
    diffTimeRocket();
    requestAnimationFrame(animateFireworks);
}


function drawParticle(p) {
    fw.beginPath();
    fw.arc( p.x, p.y, p.size, 0, Math.PI * 2);
    fw.fillStyle = `rgba( ${p.color.join(",")}, ${Math.max(0, p.alpha)})`;
    fw.shadowBlur = 220;
    fw.shadowColor = `rgb(${p.color.join(",")})`;
    fw.fill();
    fw.shadowBlur = 6;
    fw.fill();
    fw.shadowBlur = 0;
}



function animateFireworks(now) {
    const delta = Math.min((now - lastFrameTime) / 16.67, 2);
    lastFrameTime = now;
    fw.clearRect(0, 0, fwWidth, fwHeight);

    for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];
        const lastPoint = rocket.trail[rocket.trail.length - 1];

        if (lastPoint) {
            const distance = Math.hypot(rocket.x - lastPoint.x, rocket.y - lastPoint.y);
            const steps = Math.ceil(distance / 2);

            for (let j = 1; j <= steps; j++) {
                const t = j / steps;
                
                rocket.trail.push({
                    x: lastPoint.x + (rocket.x - lastPoint.x) * t,
                    y: lastPoint.y + (rocket.y - lastPoint.y) * t
                });
            }
        } else {
            rocket.trail.push({ x: rocket.x, y: rocket.y });
        }

        while (rocket.trail.length > 35) {
            rocket.trail.shift();
        }

        rocket.speed *= Math.pow(rocket.friction, delta);
        rocket.y -= rocket.speed * delta;
        rocket.y += rocket.gravity * delta;

        const progress = Math.min((fwHeight + 10 - rocket.y) / (fwHeight + 10 - rocket.targetY), 1);
        const curve = Math.sin(progress * Math.PI * 0.85);

        rocket.x = rocket.startX + rocket.direction * rocket.curveStrength * 35 * curve;

        for (let j = 0; j < rocket.trail.length; j++) {
            const point = rocket.trail[j];

            fw.beginPath();
            fw.arc(point.x, point.y, (j / rocket.trail.length) * 2.5, 0, Math.PI * 1);
            fw.fillStyle = `rgba(255, 225, 170, ${j / rocket.trail.length})`;
            fw.fill();
        }

        if (rocket.y <= rocket.targetY) {
            createFirework(rocket.x, rocket.y);
            rockets.splice(i, 1);
        }
    }


    for (let i = fireworks.length - 1; i >= 0; i--) {
        const p = fireworks[i];

        p.vx *= Math.pow(p.friction, delta);
        p.vy *= Math.pow(p.friction, delta);
        p.vy += p.gravity * delta;

        p.x += p.vx * delta;
        p.y += p.vy * delta;

        p.alpha -= p.decay * delta;
        drawParticle(p);

        if (p.alpha <= 0) {
            fireworks.splice(i, 1);
        }
    }


    for (let i = 0; i < textParticles.length; i++) {
        const p = textParticles[i];

        if (p.alpha < 1 && now >= p.appearStart) {
            p.alpha = Math.min(p.alpha + p.appearSpeed * delta, 1);
        }
        const twinkle = 0.78 + Math.sin(now * 0.009 + i) * 0.22;

        fw.beginPath();
        fw.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fw.fillStyle = `rgba(${p.color.join(",")}, ${p.alpha * twinkle})`;
        fw.shadowBlur = 17;
        fw.shadowColor = `rgba(${p.color.join(",")}, 0.95)`;
        fw.fill();
        fw.shadowBlur = 0;
    }



    if (fireworksStage === 1 && now - stageStartTime > 1000) {
        createText("С НОВЫМ ГОДОМ!", "text");

        fireworksStage = 2;
        stageStartTime = now;
    }

    if (fireworksStage === 2 && now - stageStartTime > 5000) {
        explodeText();
        createText(`${new Date().getFullYear()}`, "numbers", 1000, 0.03);

        fireworksStage = 3;
        stageStartTime = now;
    }

    if (fireworksStage === 3 && now - stageStartTime > 6000) {
        fireworksStage = 4;
        stageStartTime = now;
    }

    if (fireworksStage === 4) {
        const fade = Math.min((now - stageStartTime) / 4000, 1);
        for (const p of textParticles) {
            p.alpha = 1 - fade;
            p.vy += 0.025 * delta;
            p.y += p.vy * 0.15 * delta;
        }

        if (fade >= 1) {
            textParticles = [];
            fireworksStage = 5;
        }
    }

    if (fireworksStage !== 5 || rockets.length > 0 || fireworks.length > 0 || textParticles.length > 0) {
        requestAnimationFrame(animateFireworks);
    } else {
        fireworksStarted = false;
        fireworksStage = 0;
        fireworks = [];
        rockets = [];
        textParticles = []
    }
}