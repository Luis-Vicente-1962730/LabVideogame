const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const menu = document.getElementById("menu");
const gameOverScreen = document.getElementById("gameOver");
const scoreText = document.getElementById("scoreText");

document.getElementById("startBtn")
.addEventListener("click", startGame);

document.getElementById("restartBtn")
.addEventListener("click", startGame);

function resizeCanvas(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

let player;
let enemies;
let running;
let score;
let startTime;

const tips = [
    "Usar protección reduce riesgos.",
    "Las ITS pueden afectar a cualquier persona.",
    "Realizarse pruebas ayuda a detectarlas.",
];

let currentTip = "";
let tipTimer = 0;
let targetX;
let targetY;

function startGame(){

    menu.classList.add("hidden");
    gameOverScreen.classList.add("hidden");

    player = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        radius: 18
    };

    targetX = player.x;
    targetY = player.y;

    enemies = [];
    running = true;
    score = 0;
    startTime = Date.now();

    spawnEnemy();

    requestAnimationFrame(gameLoop);
}

function updatePlayer(){

    player.x += (targetX - player.x) * 0.12;
    player.y += (targetY - player.y) * 0.12;
}

function spawnEnemy(){

    if(!running) return;

    let side = Math.floor(Math.random() * 4);

    const mobileFactor = canvas.width < 700 ? 0.65 : 1;

    let enemy = {
        radius: 20,
        speed: (1.5 + Math.random() * 2) * mobileFactor
    };

    switch(side){

        case 0:
            enemy.x = Math.random() * canvas.width;
            enemy.y = -30;
            break;

        case 1:
            enemy.x = canvas.width + 30;
            enemy.y = Math.random() * canvas.height;
            break;

        case 2:
            enemy.x = Math.random() * canvas.width;
            enemy.y = canvas.height + 30;
            break;

        case 3:
            enemy.x = -30;
            enemy.y = Math.random() * canvas.height;
            break;
    }

    enemies.push(enemy);

    let delay = Math.max(400, 1500 - score * 10);

    setTimeout(spawnEnemy, delay);
}

function updateEnemies(){

    enemies.forEach(enemy => {

        let dx = player.x - enemy.x;
        let dy = player.y - enemy.y;

        let dist = Math.hypot(dx, dy);

        enemy.x += (dx / dist) * enemy.speed;
        enemy.y += (dy / dist) * enemy.speed;

        if(dist < player.radius + enemy.radius){
            gameOver();
        }
    });
}

function drawPlayer(){

    ctx.beginPath();
    ctx.arc(
        player.x,
        player.y,
        player.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#38bdf8";
    ctx.fill();
}

function drawEnemy(enemy){

    ctx.save();

    ctx.translate(enemy.x, enemy.y);

    for(let i=0;i<10;i++){

        let angle = i * (Math.PI * 2 / 10);

        let x1 = Math.cos(angle) * 18;
        let y1 = Math.sin(angle) * 18;

        let x2 = Math.cos(angle) * 28;
        let y2 = Math.sin(angle) * 28;

        ctx.beginPath();
        ctx.moveTo(x1,y1);
        ctx.lineTo(x2,y2);
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0,0,18,0,Math.PI*2);
    ctx.fillStyle = "#16a34a";
    ctx.fill();

    ctx.restore();
}

function drawScore(){

    ctx.fillStyle = "white";
    ctx.font = "22px Arial";

    ctx.fillText(
        `Tiempo: ${score}s`,
        20,
        40
    );
}

function drawTip(){

    if(tipTimer <= 0) return;

    ctx.fillStyle = "rgba(0,0,0,.7)";
    ctx.fillRect(
        20,
        60,
        canvas.width - 40,
        60
    );

    ctx.fillStyle = "white";
    ctx.font = "18px Arial";

    ctx.fillText(
        currentTip,
        35,
        98
    );
}

function gameLoop(){

    if(!running) return;

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    score = Math.floor(
        (Date.now() - startTime) / 1000
    );

    if(score > 0 && score % 10 === 0){

        if(tipTimer <= 0){

            currentTip =
                tips[Math.floor(Math.random()*tips.length)];

            tipTimer = 120;
        }
    }

    if(tipTimer > 0){
        tipTimer--;
    }

    updatePlayer();

    updateEnemies();

    drawPlayer();

    enemies.forEach(drawEnemy);

    drawScore();

    drawTip();

    requestAnimationFrame(gameLoop);
}

function gameOver(){

    running = false;

    let best =
        Number(localStorage.getItem("virusBest")) || 0;

    if(score > best){

        best = score;

        localStorage.setItem(
            "virusBest",
            score
        );
    }

    scoreText.innerHTML =
        `
        Tiempo: ${score} segundos<br>
        Récord: ${best} segundos
        `;

    gameOverScreen.classList.remove("hidden");
}

function movePlayer(x,y){

    targetX = x;
    targetY = y;
}

canvas.addEventListener("touchmove",(e)=>{

    e.preventDefault();

    if(!running) return;

    const touch = e.touches[0];

    movePlayer(
        touch.clientX,
        touch.clientY - 80
    );

},{passive:false});

canvas.addEventListener("mousemove",(e)=>{

    if(!running) return;

    movePlayer(
        e.clientX,
        e.clientY
    );
});