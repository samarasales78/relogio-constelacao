const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const audio = document.getElementById("audio");
const digitalClock = document.getElementById("digital-clock");

let width, height, cx, cy, radius; // variáveis para dimensões e posições
const starPositions = [];

// estrelas pequenas de fundo
const backgroundStars = [];
const numBackgroundStars = 150;

// cometas
const comets = [];
const numComets = 4;

function resizeCanvas() { // tamanho do canvas igual a janela do navegador
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  cx = width / 2;
  cy = height / 2;
  radius = Math.min(cx, cy) * 0.4;

  backgroundStars.length = 0; // inicializa estrelas aeatoriamente
  for (let i = 0; i < numBackgroundStars; i++) {
    backgroundStars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.5,
      opacity: Math.random(),
      opacitySpeed: (Math.random() * 0.01 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
    });
  }

  comets.length = 0; // inicializa cometas aleatoriamente
  for (let i = 0; i < numComets; i++) {
    comets.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.5,
      length: Math.random() * 80 + 50,
      speedX: (Math.random() * 2 + 1),
      speedY: (Math.random() * 1 - 0.5),
      trail: [],
    });
  }
}
resizeCanvas(); // escuta ciques no canvas
window.addEventListener("resize", resizeCanvas);

canvas.addEventListener("click", (e) => {
  const xClick = e.clientX;
  const yClick = e.clientY;

  if (audio.paused) {
    audio.play().catch(() => {});
  }

// verifica se clicou próximo de alguma estrela do relógio
  for (let i = 0; i < starPositions.length; i++) {
    const { x, y } = starPositions[i];
    const dist = Math.hypot(xClick - x, yClick - y);
    if (dist < 12) {
      alert(`Essa é a estrela das ${i === 0 ? '12' : i} horas.`);
      break;
    }
  }
});

// configura cor do tema de acordo com o turno
function getTimePeriodColor(hour) {
  if (hour >= 6 && hour < 12) return "#88ccff";     // manhã
  if (hour >= 12 && hour < 18) return "#ffd27f";    // tarde
  return "#c699ff";                                 // noite
}

function drawBackgroundStars() {
  for (const star of backgroundStars) {
    star.opacity += star.opacitySpeed;
    if (star.opacity <= 0) {
      star.opacity = 0;
      star.opacitySpeed *= -1; // de escurecer para clarear
    } else if (star.opacity >= 1) {
      star.opacity = 1;
      star.opacitySpeed *= -1; // de clarear para escurecer
    }
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, 2 * Math.PI);
    ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
    ctx.fill();
  }
}

function drawComets() { // desenha cometas e seus rastros
  for (const comet of comets) {
    // atualiza posição
    comet.x += comet.speedX;
    comet.y += comet.speedY;

    // guarda posição atual ao rastro
    comet.trail.push({ x: comet.x, y: comet.y });

    // limita tamanho do rastro
    if (comet.trail.length > 40) comet.trail.shift();

    // se sair da tela, reaparece na esquerda
    if (comet.x - comet.length > width || comet.y < 0 || comet.y > height) {
      comet.x = -comet.length;
      comet.y = Math.random() * height * 0.5;
      comet.trail.length = 0; // reseta o rastro para o novo cometa
    }

    // desenha rastro (degradê transparente)
    for (let i = 0; i < comet.trail.length; i++) {
      const pos = comet.trail[i];
      const alpha = i / comet.trail.length;
      const size = (1 - alpha) * 3;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
      ctx.arc(pos.x, pos.y, size, 0, 2 * Math.PI);
      ctx.fill();
    }

    // desenha a cabeça brilhante do cometa
    ctx.beginPath();
    ctx.fillStyle = "white";
    ctx.shadowColor = "white";
    ctx.shadowBlur = 15;
    ctx.arc(comet.x, comet.y, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0; // reseta sombra
  }
}

function drawClock() { // desenha o relógio
  ctx.clearRect(0, 0, width, height);

  drawBackgroundStars();
  drawComets();

  const now = new Date(); // pega hora atual
  const hour = now.getHours();
  const hour12 = hour % 12; // converte para formato 12h
  const minute = now.getMinutes();
  const second = now.getSeconds();

  const themeColor = getTimePeriodColor(hour); // cor do tema de acordo com hora

  // atualizar relógio digital
  digitalClock.textContent = `Agora são ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}.`;

  starPositions.length = 0;
  for (let i = 0; i < 12; i++) { // 12 estrelas do relógio
    const angle = (i / 12) * 2 * Math.PI - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    starPositions.push({ x, y });

    const pulse = Math.abs(Math.sin(Date.now() / 500 + i)) * 3 + 4;
    const isHour = i === hour12; // identifica qual estrela é da hora atual

    ctx.beginPath();
    ctx.arc(x, y, isHour ? 10 : pulse, 0, 2 * Math.PI);
    ctx.fillStyle = isHour ? themeColor : "#555";
    ctx.shadowBlur = isHour ? 15 : 0;
    ctx.shadowColor = isHour ? themeColor : "black";
    ctx.fill();
    ctx.closePath();

    ctx.fillStyle = "#aaa"; // o número da hora encima da estrela
    ctx.font = "16px monospace";
    ctx.textAlign = "center";
    ctx.fillText(i === 0 ? "12" : i.toString(), x, y - 15);
  }

  ctx.strokeStyle = "#333"; // linhas que ligam as estrelas
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const current = starPositions[i];
    const next = starPositions[(i + 1) % 12]; // próxima estrela
    ctx.beginPath();
    ctx.moveTo(current.x, current.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
  }

  const minAngle = (minute / 60) * 2 * Math.PI - Math.PI / 2;
  const minX = cx + radius * Math.cos(minAngle);
  const minY = cy + radius * Math.sin(minAngle);
  ctx.beginPath(); // ponteiro dos minutos
  ctx.moveTo(cx, cy);
  ctx.lineTo(minX, minY);
  ctx.strokeStyle = "#ffaa00";
  ctx.lineWidth = 2;
  ctx.stroke();

  const hourAngle = (hour12 / 12 + minute / 720) * 2 * Math.PI - Math.PI / 2;
  const hourX = cx + (radius * 0.6) * Math.cos(hourAngle);
  const hourY = cy + (radius * 0.6) * Math.sin(hourAngle);
  ctx.beginPath(); // ponteiro das horas
  ctx.moveTo(cx, cy);
  ctx.lineTo(hourX, hourY);
  ctx.strokeStyle = themeColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  requestAnimationFrame(drawClock); // loop
}

drawClock();
