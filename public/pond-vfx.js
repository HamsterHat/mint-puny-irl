'use strict';

const PondVFX = (() => {
  const overlay = document.getElementById('ejection-overlay');
  const scene = overlay?.querySelector('.pond-scene');
  const player = document.getElementById('ejection-player');
  const text = document.getElementById('ejection-text');
  const canvas = document.getElementById('pond-vfx-canvas');

  let raf = null;
  let typeTimer = null;
  let hideTimer = null;
  let particles = [];
  let ripples = [];
  let streams = [];

  const reducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reset() {
    if (raf) cancelAnimationFrame(raf);
    if (typeTimer) clearInterval(typeTimer);
    if (hideTimer) clearTimeout(hideTimer);

    raf = null;
    typeTimer = null;
    hideTimer = null;
    particles = [];
    ripples = [];
    streams = [];

    player.classList.remove('plunging');
    player.hidden = true;
    scene.classList.remove('shake');
    text.textContent = '';
  }

  function sizeCanvas() {
    const ratio = window.devicePixelRatio || 1;

    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;

    canvas
      .getContext('2d')
      .setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function pondCenter() {
    const rect = canvas.getBoundingClientRect();

    return {
      x: rect.width / 2,
      y: rect.height * 0.855
    };
  }

  function drawPlayerPortrait(target) {
    player.replaceChildren();

    if (!target) return;

    // Если у тебя уже есть готовый canvas с игроком — просто вставь его.
    if (target instanceof HTMLCanvasElement) {
      const clone = target.cloneNode(true);

      clone.style.width = '100%';
      clone.style.height = '100%';

      player.appendChild(clone);
      return;
    }

    // Fallback: простой Пуня, пока не подключён композит из gun-vfx.
    const canvas = document.createElement('canvas');

    canvas.width = 96;
    canvas.height = 96;

    const context = canvas.getContext('2d');

    context.fillStyle = '#8ebda5';
    context.beginPath();
    context.arc(48, 48, 34, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#22352c';
    context.beginPath();
    context.arc(37, 42, 4, 0, Math.PI * 2);
    context.fill();

    context.beginPath();
    context.arc(59, 42, 4, 0, Math.PI * 2);
    context.fill();

    player.appendChild(canvas);
  }

  function spawnSplash(point) {
    const count = reducedMotion ? 10 : 28;

    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
      const speed = 180 + Math.random() * 260;

      particles.push({
        x: point.x,
        y: point.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 4,
        life: 0.7 + Math.random() * 0.5,
        age: 0
      });
    }

    const streamCount = reducedMotion ? 2 : 5;

    for (let i = 0; i < streamCount; i++) {
      streams.push({
        x: point.x + (Math.random() - 0.5) * 24,
        y: point.y,
        vx: (Math.random() - 0.5) * 40,
        vy: -(260 + Math.random() * 160),
        life: 0.55 + Math.random() * 0.3,
        age: 0
      });
    }

    const rippleCount = reducedMotion ? 1 : 3;

    for (let i = 0; i < rippleCount; i++) {
      ripples.push({
        x: point.x,
        y: point.y,
        radius: 8,
        growth: 110 + i * 45,
        life: 1.1 + i * 0.2,
        age: 0
      });
    }
  }

  function render(dt) {
    const context = canvas.getContext('2d');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    context.clearRect(0, 0, width, height);

    ripples = ripples.filter(ripple => {
      ripple.age += dt;
      ripple.radius += ripple.growth * dt;

      const alpha = Math.max(0, 1 - ripple.age / ripple.life);

      if (alpha <= 0) return false;

      context.strokeStyle = `rgba(232, 243, 236, ${alpha * 0.65})`;
      context.lineWidth = 2.5;

      context.beginPath();
      context.ellipse(
        ripple.x,
        ripple.y,
        ripple.radius,
        ripple.radius * 0.36,
        0,
        0,
        Math.PI * 2
      );

      context.stroke();

      return true;
    });

    particles = particles.filter(drop => {
      drop.age += dt;
      drop.vy += 760 * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;

      const alpha = Math.max(0, 1 - drop.age / drop.life);

      if (alpha <= 0 || drop.y > height + 30) return false;

      context.fillStyle = `rgba(198, 233, 213, ${alpha})`;

      context.beginPath();
      context.arc(drop.x, drop.y, drop.radius, 0, Math.PI * 2);
      context.fill();

      return true;
    });

    streams = streams.filter(stream => {
      stream.age += dt;
      stream.vy += 680 * dt;
      stream.x += stream.vx * dt;
      stream.y += stream.vy * dt;

      const alpha = Math.max(0, 1 - stream.age / stream.life);

      if (alpha <= 0) return false;

      context.strokeStyle = `rgba(232, 243, 236, ${alpha * 0.8})`;
      context.lineWidth = 3.5;
      context.lineCap = 'round';

      context.beginPath();
      context.moveTo(stream.x, stream.y);
      context.lineTo(
        stream.x - stream.vx * 0.035,
        stream.y - stream.vy * 0.035
      );

      context.stroke();

      return true;
    });

    if (
      particles.length ||
      ripples.length ||
      streams.length
    ) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = null;
    }
  }

  let lastTime = 0;

  function loop(time) {
    const dt = Math.min(0.05, (time - lastTime) / 1000);

    lastTime = time;

    render(dt);
  }

  function startRender() {
    if (raf) return;

    lastTime = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function typeText(message, speed = 45) {
    let index = 0;

    text.textContent = '';

    typeTimer = setInterval(() => {
      text.textContent = message.slice(0, ++index);

      if (index >= message.length) {
        clearInterval(typeTimer);
        typeTimer = null;
      }
    }, speed);
  }

  function playSplashSound() {
    const audio = window.GameAudio;

    if (!audio?.play) return;

    audio.play('splash');
  }

  function show({ playerName = null, duration = 4000 } = {}) {
    reset();

    overlay.hidden = false;

    requestAnimationFrame(() => {
      overlay.classList.add('visible');
    });

    sizeCanvas();

    const point = pondCenter();

    canvas.style.setProperty(
      '--pond-hit-y',
      `${point.y}px`
    );

    player.style.setProperty(
      '--pond-hit-y',
      `${point.y}px`
    );

    if (playerName) {
      drawPlayerPortrait(
        document.querySelector(
          `[data-player-name="${playerName}"] canvas`
        )
      );

      player.hidden = false;

      requestAnimationFrame(() => {
        player.classList.add('plunging');
      });

      setTimeout(() => {
        player.hidden = true;

        scene.classList.add('shake');

        spawnSplash(point);
        startRender();
        playSplashSound();

        setTimeout(() => {
          scene.classList.remove('shake');
        }, 240);

        typeText(`${playerName} отправляется в пруд`);
      }, 780);

      hideTimer = setTimeout(hide, duration);
    } else {
      typeText('Никто не был изгнан');
      hideTimer = setTimeout(hide, 3200);
    }
  }

  function hide() {
    overlay.classList.remove('visible');

    setTimeout(() => {
      overlay.hidden = true;
      reset();
    }, 220);
  }

  function preview(playerName) {
    show({ playerName });
  }

  return {
    show,
    hide,
    preview
  };
})();

window.PondVFX = PondVFX;