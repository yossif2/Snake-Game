const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ضبط حجم الكانفس
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

let score = 0;
let level = 1;
let player = { x: 50, y: canvas.height - 100, width: 40, height: 40, speed: 5 };
let obstacles = [];
let stars = [];

// التحكم باللمس
let touchControls = {
    up: false,
    left: false,
    down: false,
    right: false
};

function move(dir) {
    touchControls[dir] = true;
}

function stop(dir) {
    touchControls[dir] = false;
}

function startGame() {
    document.getElementById("start-screen").classList.add("hidden");
    document.getElementById("game-container").classList.remove("hidden");
    resetGame();
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    document.getElementById("end-screen").classList.add("hidden");
    startGame();
}

function resetGame() {
    score = 0;
    level = 1;
    player.x = 50;
    player.y = canvas.height - 100;
    obstacles = [];
    stars = [];
    generateObstacles(level);
    generateStars(level);
}

function generateObstacles(level) {
    obstacles = [];
    for (let i = 0; i < 3 + level * 2; i++) {
        obstacles.push({
            x: Math.random() * (canvas.width - 40),
            y: Math.random() * (canvas.height - 300),
            width: 40,
            height: 40,
            speed: 1 + Math.random() * 2
        });
    }
}

function generateStars(level) {
    stars = [];
    for (let i = 0; i < 5 + level * 2; i++) {
        stars.push({
            x: Math.random() * (canvas.width - 30),
            y: Math.random() * (canvas.height - 300),
            width: 30,
            height: 30
        });
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    // التحكم باللمس
    if (touchControls.up && player.y > 0) player.y -= player.speed;
    if (touchControls.down && player.y < canvas.height - player.height) player.y += player.speed;
    if (touchControls.left && player.x > 0) player.x -= player.speed;
    if (touchControls.right && player.x < canvas.width - player.width) player.x += player.speed;

    // حركة العقبات
    obstacles.forEach(e => {
        e.x -= e.speed;
        if (e.x < -e.width) e.x = canvas.width;
    });

    checkCollisions();
}

function checkCollisions() {
    // مع العقبات
    obstacles.forEach((e, ei) => {
        if (
            player.x < e.x + e.width &&
            player.x + player.width > e.x &&
            player.y < e.y + e.height &&
            player.y + player.height > e.y
        ) {
            showEndScreen();
        }
    });

    // مع النجوم
    stars.forEach((f, fi) => {
        if (
            player.x < f.x + f.width &&
            player.x + player.width > f.x &&
            player.y < f.y + f.height &&
            player.y + player.height > f.y
        ) {
            stars.splice(fi, 1);
            score++;
            if (stars.length === 0) {
                level++;
                generateObstacles(level);
                generateStars(level);
                document.getElementById("level").textContent = "🗺️ المستوى: " + level;
            }
        }
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // رسم اللاعب
    ctx.fillStyle = "#4a90e2";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // رسم العقبات
    ctx.fillStyle = "#e74c3c";
    obstacles.forEach(e => {
        ctx.fillRect(e.x, e.y, e.width, e.height);
    });

    // رسم النجوم
    ctx.fillStyle = "#f1c40f";
    stars.forEach(f => {
        ctx.beginPath();
        ctx.moveTo(f.x + 15, f.y);
        ctx.lineTo(f.x + 19, f.y + 12);
        ctx.lineTo(f.x + 31, f.y + 12);
        ctx.lineTo(f.x + 21, f.y + 19);
        ctx.lineTo(f.x + 25, f.y + 31);
        ctx.lineTo(f.x + 15, f.y + 24);
        ctx.lineTo(f.x + 5, f.y + 31);
        ctx.lineTo(f.x + 9, f.y + 19);
        ctx.lineTo(f.x, f.y + 12);
        ctx.lineTo(f.x + 12, f.y + 12);
        ctx.closePath();
        ctx.fill();
    });

    // تحديث الشاشة
    document.getElementById("score").textContent = "⭐ النقاط: " + score;
}

function showEndScreen() {
    document.getElementById("end-screen").classList.remove("hidden");
    document.getElementById("final-score").textContent = "جمعت: " + score + " نجمة ⭐";
}