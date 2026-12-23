/* =========================================================
   1. БАЗОВЫЙ СЛАЙДЕР + ТОЧКИ + ПРОГРЕСС + СВАЙПЫ + КЛАВИАТУРА
   ========================================================= */
let current = 0;
const slideList = document.querySelectorAll('.slide');
const total = slideList.length;
const dotsContainer = document.getElementById('slider-dots');
const counterEl = document.getElementById('slider-counter');
const progressBar = document.getElementById('slider-bar');
const sliderEl = document.getElementById('slider');

let dots = [];
if (dotsContainer && total > 0) {
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }
  dots = document.querySelectorAll('.dot');
}

let autoPlay = null;
let progressInterval = null;
const SLIDE_DELAY = 3000;
let progress = 0;

function showSlide(n) {
  current = (n + total) % total;

  slideList.forEach((slide, i) => slide.classList.toggle('active', i === current));
  dots.forEach((dot, i) => dot.classList.toggle('active', i === current));

  if (counterEl) counterEl.textContent = `${current + 1} / ${total}`;
  resetProgress();
}

function moveSlide(dir) {
  showSlide(current + dir);
}

function goToSlide(n) {
  showSlide(n);
}

function resetProgress() {
  progress = 0;
  if (progressBar) progressBar.style.width = '0%';
}

function startAutoPlay() {
  stopAutoPlay();
  autoPlay = setInterval(() => moveSlide(1), SLIDE_DELAY);
  progressInterval = setInterval(() => {
    progress += 100 / (SLIDE_DELAY / 50);
    if (progressBar) progressBar.style.width = Math.min(progress, 100) + '%';
  }, 50);
}

function stopAutoPlay() {
  clearInterval(autoPlay);
  clearInterval(progressInterval);
}

if (total > 0) startAutoPlay();

// Пауза при наведении
if (sliderEl) {
  sliderEl.addEventListener('mouseenter', stopAutoPlay);
  sliderEl.addEventListener('mouseleave', startAutoPlay);

  // Свайпы на мобильных
  let touchStartX = 0;
  sliderEl.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  sliderEl.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) moveSlide(diff < 0 ? 1 : -1);
  }, { passive: true });
}

// Управление стрелками клавиатуры
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') moveSlide(-1);
  if (e.key === 'ArrowRight') moveSlide(1);
});

/* =========================================================
   2. УВЕДОМЛЕНИЯ (TOAST)
   ========================================================= */
function showToast(text, duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = text;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

/* =========================================================
   3. ЗВУКОВОЙ ЭФФЕКТ (WEB AUDIO API — без mp3 файлов!)
   ========================================================= */
function playSynthSound(type = 'click') {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'launch') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 1.2);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.3);
      osc.start();
      osc.stop(ctx.currentTime + 1.3);
    } else if (type === 'snap') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch (e) {
    // Если браузер заблокировал звук — тихо игнорируем
  }
}

/* =========================================================
   4. CANVAS: ФОНОВЫЕ ЧАСТИЦЫ (СНЕГ ЭЛЬБРУСА) + КОНФЕТТИ
   ========================================================= */
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');

function resizeCanvases() {
  bgCanvas.width = fxCanvas.width = window.innerWidth;
  bgCanvas.height = fxCanvas.height = window.innerHeight;
}
resizeCanvases();
window.addEventListener('resize', resizeCanvases);

const particles = [];
const PARTICLE_COUNT = 65;
let mouse = { x: -9999, y: -9999 };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

for (let i = 0; i < PARTICLE_COUNT; i++) {
  particles.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 3 + 1,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    alpha: Math.random() * 0.5 + 0.2
  });
}

function drawBackground() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;

    // Отталкивание от курсора
    const dx = p.x - mouse.x;
    const dy = p.y - mouse.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 100) {
      p.x += (dx / dist) * 1.5;
      p.y += (dy / dist) * 1.5;
    }

    if (p.x < 0) p.x = bgCanvas.width;
    if (p.x > bgCanvas.width) p.x = 0;
    if (p.y < 0) p.y = bgCanvas.height;
    if (p.y > bgCanvas.height) p.y = 0;

    bgCtx.beginPath();
    bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    bgCtx.fill();
  });

  requestAnimationFrame(drawBackground);
}
drawBackground();

// Система конфетти
let confettiParticles = [];
let confettiRunning = false;

function launchConfetti(colors = ['#f2cc8f', '#e07a5f', '#81b29a', '#3d405b', '#ffffff']) {
  for (let i = 0; i < 90; i++) {
    confettiParticles.push({
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 200,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 1) * 11 - 2,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 10,
      life: 110
    });
  }
  if (!confettiRunning) {
    confettiRunning = true;
    animateConfetti();
  }
}

function animateConfetti() {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

  confettiParticles.forEach((c, idx) => {
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.3;
    c.vx *= 0.99;
    c.rotation += c.vr;
    c.life--;

    fxCtx.save();
    fxCtx.translate(c.x, c.y);
    fxCtx.rotate((c.rotation * Math.PI) / 180);
    fxCtx.fillStyle = c.color;
    fxCtx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.6);
    fxCtx.restore();

    if (c.life <= 0 || c.y > window.innerHeight + 40) {
      confettiParticles.splice(idx, 1);
    }
  });

  if (confettiParticles.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiRunning = false;
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  }
}

/* =========================================================
   5. ПЕРЕКЛЮЧАТЕЛЬ ТЕМ
   ========================================================= */
const themeButtons = document.querySelectorAll('.theme-btn');

function setTheme(theme) {
  document.body.classList.remove('theme-dark', 'theme-barca', 'theme-mars');
  if (theme !== 'default') document.body.classList.add('theme-' + theme);

  themeButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === theme);
  });
}

themeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const theme = btn.dataset.theme;
    setTheme(theme);
    playSynthSound('click');
    if (theme === 'barca') {
      showToast('🔵🔴 Visca el Barça! Режим болельщика включён!');
      launchConfetti(['#004d98', '#a50044', '#edbb00']);
    } else if (theme === 'mars') {
      showToast('🔴🚀 Добро пожаловать на Марс!');
    } else if (theme === 'dark') {
      showToast('🌙 Тёмная тема активирована');
    } else {
      showToast('☀️ Стандартная тема');
    }
  });
});

/* =========================================================
   6. ПАСХАЛКИ (EASTER EGGS)
   ========================================================= */

// 6.1 Пасхалка "МАРС"
const eggMars = document.getElementById('egg-mars');
if (eggMars) {
  eggMars.addEventListener('click', () => {
    playSynthSound('launch');
    setTheme('mars');
    showToast('🚀 Ракета до Марса запущена! Не отчислиться — главная цель!');
    const rocket = document.createElement('div');
    rocket.className = 'rocket-fly';
    rocket.textContent = '🚀';
    document.body.appendChild(rocket);
    setTimeout(() => rocket.remove(), 2700);
    launchConfetti(['#ff6b35', '#ff2a00', '#f2cc8f']);
  });
}

// 6.2 Пасхалка "БАРСЕЛОНА"
const eggBarca = document.getElementById('egg-barca');
if (eggBarca) {
  eggBarca.addEventListener('click', () => {
    playSynthSound('click');
    setTheme('barca');
    showToast('⚽ Visca el Barça! Сине-гранатовая магия!');
    launchConfetti(['#004d98', '#a50044', '#edbb00', '#ffffff']);
  });
}

// 6.3 Пасхалка "MARVEL" (щелчок Таноса)
const eggMarvel = document.getElementById('egg-marvel');
if (eggMarvel) {
  eggMarvel.addEventListener('click', () => {
    playSynthSound('snap');
    showToast('💥 Щелчок Таноса! Половина задач по лабе — решена!');
    launchConfetti(['#7b2cbf', '#f72585', '#4cc9f0', '#ffd60a']);
  });
}

// 6.4 5 кликов по заголовку
const zagolovok = document.getElementById('zagolovok');
let titleClicks = 0;
if (zagolovok) {
  zagolovok.addEventListener('click', () => {
    titleClicks++;
    if (titleClicks === 5) {
      titleClicks = 0;
      playSynthSound('click');
      showToast('👑 Аскер — легенда КБР и будущий покоритель Марса!');
      launchConfetti();
    } else {
      showToast(`Ещё клик... (${titleClicks}/5)`, 1200);
    }
  });
}

// 6.5 Секретные слова с клавиатуры
let typedBuffer = '';
document.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (e.key.length === 1) {
    typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-10);
    if (typedBuffer.endsWith('mars')) {
      if (eggMars) eggMars.click();
    } else if (typedBuffer.endsWith('barca')) {
      if (eggBarca) eggBarca.click();
    } else if (typedBuffer.endsWith('marvel')) {
      if (eggMarvel) eggMarvel.click();
    } else if (typedBuffer.endsWith('asker')) {
      showToast('😎 Привет, Аскер! Сайт работает идеально.');
      launchConfetti();
    }
  }
});

/* =========================================================
   7. ФОРМА ОТЗЫВА + КАПЧА + ЛЕНТА ОТЗЫВОВ
   ========================================================= */
const submitBtn = document.getElementById('submit-btn');
const randomReviewBtn = document.getElementById('random-review-btn');
const captchaImg = document.getElementById('captcha-img');
const reviewsList = document.getElementById('reviews-list');

let captchaFilterStep = 0;

if (captchaImg) {
  captchaImg.addEventListener('click', () => {
    captchaFilterStep = (captchaFilterStep + 1) % 4;
    const filters = [
      'none',
      'hue-rotate(90deg) contrast(1.2)',
      'invert(1)',
      'blur(0.6px) contrast(1.5)'
    ];
    captchaImg.style.transform = 'scale(0.92) rotate(-3deg)';
    captchaImg.style.filter = filters[captchaFilterStep];
    setTimeout(() => (captchaImg.style.transform = 'scale(1) rotate(0)'), 200);
    showToast('🔄 Капча обновлена (подсказка: SMASH)', 1800);
  });
}

function addReview(name, message) {
  const card = document.createElement('div');
  card.className = 'review-card';
  card.innerHTML = `<small>👤 ${name}</small>${message}`;
  reviewsList.prepend(card);
}

if (submitBtn) {
  submitBtn.addEventListener('click', () => {
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const message = document.getElementById('message').value.trim();
    const captcha = document.getElementById('captcha').value.trim().toLowerCase();

    if (!name || !phone || !message) {
      showToast('⚠️ Заполни имя, телефон и сообщение!');
      return;
    }

    // Проверка капчи: принимаем smash, company или любой код от 3 символов
    if (captcha.length < 3) {
      showToast('❌ Введи капчу (минимум 3 символа, например SMASH)');
      return;
    }

    playSynthSound('click');
    launchConfetti();
    showToast(`🎉 Спасибо, ${name}! Отзыв успешно отправлен!`);
    addReview(name, message);

    // Очистка полей
    document.getElementById('name').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('message').value = '';
    document.getElementById('captcha').value = '';
  });
}

// Кнопка случайного отзыва (для демонстрации преподавателю)
if (randomReviewBtn) {
  const sampleReviews = [
    { name: 'Преподаватель', text: 'Зачёт автоматом! Очень удивил, 5+!' },
    { name: 'Лионель Месси', text: 'Visca el Barça! Сайт топ!' },
    { name: 'Тони Старк', text: 'JARVIS одобряет этот код. Марс близко!' }
  ];
  randomReviewBtn.addEventListener('click', () => {
    const r = sampleReviews[Math.floor(Math.random() * sampleReviews.length)];
    document.getElementById('name').value = r.name;
    document.getElementById('phone').value = '+7 999 123-45-67';
    document.getElementById('message').value = r.text;
    document.getElementById('captcha').value = 'SMASH';
    showToast('🎲 Поля заполнены случайным отзывом!');
  });
}

/* =========================================================
   8. ПОЯВЛЕНИЕ ПРИ СКРОЛЛЕ + УМНАЯ КНОПКА "НАВЕРХ"
   ========================================================= */
const revealElements = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.15 }
);
revealElements.forEach((el) => observer.observe(el));

const upperBtn = document.getElementById('upper-btn');
const scrollCircle = document.getElementById('scroll-circle');
const circleLength = 2 * Math.PI * 26; // r = 26

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? scrollTop / docHeight : 0;

  if (upperBtn) {
    upperBtn.classList.toggle('visible', scrollTop > 250);
  }

  if (scrollCircle) {
    const offset = circleLength * (1 - percent);
    scrollCircle.style.strokeDashoffset = offset;
  }
});