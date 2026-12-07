
let isRunning = false;
let currentNumber = "00000";

let animationInterval = null;
let stopTimeout = null;
let ballAnimationFrame = null;

let balls = [];
let lastFrameTime = 0;

const machine = document.querySelector(".machine");
const drum = document.getElementById("glassDrum");
const ballContainer = document.getElementById("lotteryBalls");

const numberInput = document.getElementById("userNumber");
const digitDisplay = document.getElementById("digitDisplay");

const statusText = document.getElementById("status");
const statusLight = document.getElementById("statusLight");

const startButton = document.getElementById("startBtn");
const stopButton = document.getElementById("stopBtn");

// Ball colors
const ballColors = [
    "#e53935",
    "#2474d2",
    "#239b56",
    "#f1b82d",
    "#9b59b6",
    "#ed7d31",
    "#ec407a",
    "#00a6a6"
];

// Create lottery balls
function createBalls() {

    ballContainer.innerHTML = "";
    balls = [];

    const width = drum.clientWidth;
    const height = drum.clientHeight;

    const radius = 18;
    const centerX = width / 2;
    const centerY = height / 2;
    const boundary = Math.min(width, height) / 2 - radius - 5;

    for (let i = 1; i <= 24; i++) {

        const element = document.createElement("div");

        element.className = "ball";

        element.textContent = String(i).padStart(2, "0");

        const color = ballColors[
            Math.floor(Math.random() * ballColors.length)
        ];

        element.style.background = `
            radial-gradient(circle at 30% 25%,
            white, ${color} 65%, #333)
        `;

        let x;
        let y;
        let attempts = 0;

        do {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * boundary * 0.75;

            x = centerX + Math.cos(angle) * distance;
            y = centerY + Math.sin(angle) * distance;

            attempts++;

        } while (
            attempts < 30 &&
            balls.some(ball =>
                Math.hypot(ball.x - x, ball.y - y) < radius * 2.2
            )
        );

        const ball = {
            element,
            x,
            y,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            radius,
            angle: Math.random() * 360,
            rotation: (Math.random() - 0.5) * 8
        };

        balls.push(ball);
        ballContainer.appendChild(element);

        renderBall(ball);
    }

}

// Position balls
function renderBall(ball) {

    ball.element.style.left = ball.x + "px";
    ball.element.style.top = ball.y + "px";

    ball.element.style.transform = `
        translate(-50%, -50%)
        rotate(${ball.angle}deg)
    `;
}

// Ball physics and collisions
function animateBalls(timestamp) {

    if (!isRunning) return;

    const delta = lastFrameTime
        ? Math.min((timestamp - lastFrameTime) / 16.67, 2)
        : 1;

    lastFrameTime = timestamp;

    const width = drum.clientWidth;
    const height = drum.clientHeight;

    const centerX = width / 2;
    const centerY = height / 2;

    const boundary = Math.min(width, height) / 2 - 24;

    // Move balls
    balls.forEach(ball => {

        ball.x += ball.vx * delta;
        ball.y += ball.vy * delta;

        ball.angle += ball.rotation * delta;

        const dx = ball.x - centerX;
        const dy = ball.y - centerY;

        const distance = Math.hypot(dx, dy);

        // Bounce against circular glass boundary
        if (distance > boundary) {

            const nx = dx / distance;
            const ny = dy / distance;

            const velocity = ball.vx * nx + ball.vy * ny;

            if (velocity > 0) {

                ball.vx -= 1.85 * velocity * nx;
                ball.vy -= 1.85 * velocity * ny;

            }

            ball.x = centerX + nx * boundary;
            ball.y = centerY + ny * boundary;

        }

    });

    // Approximate ball-to-ball collisions
    for (let i = 0; i < balls.length; i++) {

        for (let j = i + 1; j < balls.length; j++) {

            const a = balls[i];
            const b = balls[j];

            const dx = b.x - a.x;
            const dy = b.y - a.y;

            const distance = Math.hypot(dx, dy);
            const minimumDistance = a.radius + b.radius;

            if (distance > 0 && distance < minimumDistance) {

                const nx = dx / distance;
                const ny = dy / distance;

                const overlap = minimumDistance - distance;

                a.x -= nx * overlap / 2;
                a.y -= ny * overlap / 2;

                b.x += nx * overlap / 2;
                b.y += ny * overlap / 2;

                const relativeVelocity =
                    (b.vx - a.vx) * nx +
                    (b.vy - a.vy) * ny;

                if (relativeVelocity < 0) {

                    const impulse = -relativeVelocity * 0.85;

                    a.vx -= impulse * nx;
                    a.vy -= impulse * ny;

                    b.vx += impulse * nx;
                    b.vy += impulse * ny;

                }

            }

        }

    }

    // Slight turbulence
    balls.forEach(ball => {

        ball.vx *= 0.997;
        ball.vy *= 0.997;

        const speed = Math.hypot(ball.vx, ball.vy);

        if (speed < 1.2) {

            ball.vx += (Math.random() - 0.5) * 0.5;
            ball.vy += (Math.random() - 0.5) * 0.5;

        }

        const maximumSpeed = 5;

        if (speed > maximumSpeed) {

            ball.vx *= maximumSpeed / speed;
            ball.vy *= maximumSpeed / speed;

        }

        renderBall(ball);

    });

    ballAnimationFrame = requestAnimationFrame(animateBalls);

}

// Create mechanical wheels
function createWheel(id, labels) {

    const wheel = document.getElementById(id);

    wheel.innerHTML = "";

    const total = labels.length;

    labels.forEach((label, index) => {

        const angle = (360 / total) * index;

        const item = document.createElement("span");

        item.className = "wheel-label";
        item.textContent = label;

        item.style.transform = `
            translate(-50%, -50%)
            rotate(${angle}deg)
            translateY(-43px)
            rotate(-${angle}deg)
        `;

        wheel.appendChild(item);

    });

    const hub = document.createElement("div");

    hub.className = "wheel-hub";

    wheel.appendChild(hub);

}

// Update mechanical digit display
function updateDigits(number, animate = false) {

    digitDisplay.innerHTML = "";

    for (const digit of number) {

        const box = document.createElement("div");
        const span = document.createElement("span");

        box.className = "digit";
        span.textContent = digit;

        box.appendChild(span);
        digitDisplay.appendChild(box);

        if (animate) {

            box.classList.add("flipping");

            setTimeout(() => {
                box.classList.remove("flipping");
            }, 300);

        }

    }

}

// Random digit animation
function showRandomDigits() {

    let randomNumber = "";

    for (let i = 0; i < 5; i++) {

        randomNumber += Math.floor(Math.random() * 10);

    }

    updateDigits(randomNumber, true);

}

// Machine status
function setStatus(message, running = false) {

    statusText.textContent = message;

    statusLight.classList.toggle("running", running);

}

// Start machine
function startLottery() {

    if (isRunning) return;

    const number = numberInput.value.trim();

    if (!/^\d{5}$/.test(number)) {

        alert("Please enter exactly five numeric digits.");

        numberInput.focus();

        return;

    }

    currentNumber = number;

    isRunning = true;

    startButton.disabled = true;
    stopButton.disabled = false;
    numberInput.disabled = true;

    machine.classList.add("spinning");

    setStatus("LOTTERY MACHINE RUNNING...", true);

    lastFrameTime = 0;

    // Start natural ball movement
    ballAnimationFrame = requestAnimationFrame(animateBalls);

    // Flip digit windows
    animationInterval = setInterval(() => {

        showRandomDigits();

    }, 100);

    // Automatically stop after 7 seconds
    stopTimeout = setTimeout(() => {

        finishLottery();

    }, 7000);

}

// Stop machine
function finishLottery() {

    if (!isRunning) return;

    clearInterval(animationInterval);
    clearTimeout(stopTimeout);

    cancelAnimationFrame(ballAnimationFrame);

    animationInterval = null;
    stopTimeout = null;
    ballAnimationFrame = null;

    machine.classList.remove("spinning");

    // Exact number entered by the user
    updateDigits(currentNumber, true);

    setStatus("MACHINE STOPPED - NUMBER: " + currentNumber);

    isRunning = false;

    startButton.disabled = false;
    stopButton.disabled = true;
    numberInput.disabled = false;

}

// Manual stop
function stopLottery() {

    if (!isRunning) return;

    finishLottery();

}

// Reset machine
function resetLottery() {

    clearInterval(animationInterval);
    clearTimeout(stopTimeout);

    if (ballAnimationFrame !== null) {
        cancelAnimationFrame(ballAnimationFrame);
    }

    animationInterval = null;
    stopTimeout = null;
    ballAnimationFrame = null;

    isRunning = false;

    machine.classList.remove("spinning");

    currentNumber = "00000";

    updateDigits("00000");

    numberInput.value = "";
    numberInput.disabled = false;

    startButton.disabled = false;
    stopButton.disabled = true;

    lastFrameTime = 0;

    setStatus("MACHINE READY");

    createBalls();

}

// FULL SCREEN MODE
async function toggleFullscreen() {

    const page = document.getElementById("lotteryPage");

    try {

        if (!document.fullscreenElement) {

            await page.requestFullscreen();

            document.getElementById("fullscreenBtn").textContent =
                "✕ EXIT FULL SCREEN";

        } else {

            await document.exitFullscreen();

        }

    } catch (error) {

        console.error("Fullscreen error:", error);

        alert("Fullscreen mode is not available in this browser.");

    }

}

// Keep button text synchronized
document.addEventListener("fullscreenchange", () => {

    const button = document.getElementById("fullscreenBtn");

    button.textContent = document.fullscreenElement
        ? "✕ EXIT FULL SCREEN"
        : "⛶ FULL SCREEN";

});

// Initialize machine
document.addEventListener("DOMContentLoaded", () => {

    createBalls();

    createWheel(
        "numberWheel",
        ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]
    );

    createWheel(
        "alphabetWheel",
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
    );

    createWheel(
        "ballWheel",
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]
    );

    updateDigits("00000");

});

// Keep the input numeric
numberInput.addEventListener("input", () => {

    numberInput.value = numberInput.value.replace(/\D/g, "").slice(0, 5);

});
