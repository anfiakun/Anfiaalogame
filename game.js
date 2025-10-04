const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let keys = {};
let bullets = [];
let enemies = [];
let score = 0;
let highscore = parseInt(localStorage.getItem("shooterHS") || "0");
document.getElementById("highscore").textContent = highscore;

// Load logo untuk player
const playerImg = new Image();
playerImg.src = "logo.png";

// Player
const player = { x: 220, y: 580, w: 60, h: 60, speed: 5 };

// Controls (keyboard)
document.addEventListener("keydown", e => keys[e.code] = true);
document.addEventListener("keyup", e => keys[e.code] = false);

// Controls (tombol di layar)
function moveLeft() { player.x -= player.speed * 4; }
function moveRight() { player.x += player.speed * 4; }

// Shooting
function shoot(){
  bullets.push({x: player.x + player.w/2 - 4, y: player.y, w:8, h:16, speed:7});
}
setInterval(() => {
  if(keys["Space"]) shoot();
}, 250);

// Enemy spawn
setInterval(() => {
  const x = Math.random() * (canvas.width-40);
  enemies.push({x, y: -40, w:40, h:40, speed:2+Math.random()*2});
}, 1000);

function update(){
  // Move player keyboard
  if(keys["ArrowLeft"] || keys["KeyA"]) player.x -= player.speed;
  if(keys["ArrowRight"] || keys["KeyD"]) player.x += player.speed;
  if(keys["ArrowUp"] || keys["KeyW"]) player.y -= player.speed;
  if(keys["ArrowDown"] || keys["KeyS"]) player.y += player.speed;

  // Clamp
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.h, player.y));

  // Move bullets
  bullets.forEach(b => b.y -= b.speed);
  bullets = bullets.filter(b => b.y > -b.h);

  // Move enemies
  enemies.forEach(e => e.y += e.speed);
  enemies = enemies.filter(e => e.y < canvas.height + e.h);

  // Collision bullets vs enemies
  bullets.forEach((b, bi) => {
    enemies.forEach((e, ei) => {
      if(b.x < e.x+e.w && b.x+b.w > e.x && b.y < e.y+e.h && b.y+b.h > e.y){
        bullets.splice(bi,1);
        enemies.splice(ei,1);
        score += 10;
        document.getElementById("score").textContent = score;
      }
    });
  });

  // Collision player vs enemies (game over)
  enemies.forEach(e => {
    if(player.x < e.x+e.w && player.x+player.w > e.x && player.y < e.y+e.h && player.y+player.h > e.y){
      alert("Game Over! Score: "+score);
      if(score > highscore){
        highscore = score;
        localStorage.setItem("shooterHS", highscore);
      }
      document.getElementById("highscore").textContent = highscore;
      // reset
      score = 0;
      document.getElementById("score").textContent = score;
      enemies = [];
      bullets = [];
      player.x = 220; player.y = 580;
    }
  });
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // Player pakai logo
  ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);

  // Bullets
  ctx.fillStyle = "#facc15";
  bullets.forEach(b => ctx.fillRect(b.x,b.y,b.w,b.h));

  // Enemies
  ctx.fillStyle = "#ef476f";
  enemies.forEach(e => ctx.fillRect(e.x,e.y,e.w,e.h));
}

function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}
loop();