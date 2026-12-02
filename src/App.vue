<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

const guestName = ref('');
const reply = ref('Chắc chắn mình sẽ đến!');
const transport = ref('Tự đi đến');
const message = ref('');
const submitted = ref(false);
const submitting = ref(false);
const submitError = ref('');
const activePage = ref(0);
const pageHeading = ref(null);
const entranceButton = ref(null);
const entranceVisible = ref(true);
const entranceOpening = ref(false);
const siteRevealed = ref(false);
const siteInteractionEnabled = ref(false);
const starTrail = ref([]);
const inviteCard = ref(null);
const starCanvas = ref(null);
const mapUrl = 'https://maps.app.goo.gl/hiutpiepV77BgCFP6';
const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(mapUrl)}`;
const dustLayer = ref(null);
const dustParticles = ref([]);
let revealObserver;
let lastParticleCount = 0;
let pointerFrame = 0;
let reduceMotionQuery;
let lastInkPoint = null;
let lastInkTime = 0;
let nextInkId = 0;
let starFrame = 0;
let stars = [];
let starContext;
let starMotionQuery;
let starCanvasWidth = 0;
let starCanvasHeight = 0;
let entranceTimer;
let previousBodyOverflow = '';
let previousRootOverflow = '';
const starColors = ['#FFFDF5', '#FFF8E7', '#FFF9EC'];
const entranceStars = [
  { x: 41, y: 45, size: 12, delay: 220 },
  { x: 47, y: 39, size: 10, delay: 460 },
  { x: 54, y: 46, size: 14, delay: 180 },
  { x: 59, y: 40, size: 9, delay: 620 },
  { x: 45, y: 54, size: 9, delay: 720 },
  { x: 56, y: 56, size: 12, delay: 380 },
];

const dustColors = ['#e8d9b8', '#e2d1aa', '#f1e4c8', '#eadbbd'];

function createDustParticle() {
  const duration = 4 + Math.random() * 4;
  const isLeftSide = Math.random() < 0.5;

  return {
    id: Math.random().toString(36).slice(2),
    x: isLeftSide ? Math.random() * 24 : 76 + Math.random() * 24,
    y: Math.random() * 100,
    size: 3 + Math.random() * 3,
    opacity: 0.12 + Math.random() * 0.1,
    duration,
    delay: -Math.random() * duration,
    drift: (Math.random() - 0.5) * 90,
    rise: 70 + Math.random() * 150,
    blur: Math.random() * 0.35,
    color: dustColors[Math.floor(Math.random() * dustColors.length)],
  };
}

function updateDustParticles() {
  const isMobile = window.matchMedia('(max-width: 640px)').matches;
  const nextCount = isMobile ? 12 : 42;
  if (nextCount === lastParticleCount) return;

  lastParticleCount = nextCount;
  dustParticles.value = Array.from({ length: nextCount }, createDustParticle);
}

function updateDustParallax(event) {
  if (!dustLayer.value || reduceMotionQuery?.matches || pointerFrame) return;

  const x = ((event.clientX / window.innerWidth) - 0.5) * 10;
  const y = ((event.clientY / window.innerHeight) - 0.5) * 10;
  pointerFrame = window.requestAnimationFrame(() => {
    dustLayer.value?.style.setProperty('--parallax-x', `${x}px`);
    dustLayer.value?.style.setProperty('--parallax-y', `${y}px`);
    pointerFrame = 0;
  });
}

function resetDustParallax() {
  if (pointerFrame) {
    window.cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
  }
  dustLayer.value?.style.setProperty('--parallax-x', '0px');
  dustLayer.value?.style.setProperty('--parallax-y', '0px');
}

function addStarTrail(event) {
  if (reduceMotionQuery?.matches || !inviteCard.value) return;

  const bounds = inviteCard.value.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  const now = performance.now();
  const distance = lastInkPoint ? Math.hypot(x - lastInkPoint.x, y - lastInkPoint.y) : Infinity;

  if (distance < 24 && now - lastInkTime < 90) return;

  lastInkPoint = { x, y };
  lastInkTime = now;
  starTrail.value.push({
    id: nextInkId++,
    x,
    y,
    size: 24 + Math.random() * 8,
    rotation: Math.random() * 360,
    opacity: 0.55 + Math.random() * 0.25,
    color: Math.random() < 0.5 ? '#FFFDF5' : '#FFF8E7',
  });

  if (starTrail.value.length > 24) starTrail.value.shift();
}

function clearStarTrail() {
  lastInkPoint = null;
}

function seedStars() {
  const canvas = starCanvas.value;
  if (!canvas) return;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const inviteBounds = inviteCard.value?.getBoundingClientRect();
  const isMobile = window.matchMedia('(max-width: 640px)').matches;
  const sideWidth = Math.max(0, Math.min(inviteBounds?.left ?? width * 0.18, width * 0.18));
  const leftRange = isMobile
    ? [20, Math.max(24, width * 0.1)]
    : sideWidth > 28
    ? [12, sideWidth - 12]
    : [12, Math.max(18, width * 0.16)];
  const rightRange = isMobile
    ? [Math.min(width - 24, width * 0.9), width - 20]
    : null;
  const rightStart = inviteBounds && width - inviteBounds.right > 28
    ? inviteBounds.right + 12
    : width * 0.84;
  const resolvedRightRange = rightRange ?? [Math.min(rightStart, width - 18), width - 12];
  const count = isMobile ? 12 : 32;

  starCanvasWidth = width;
  starCanvasHeight = height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  starContext = canvas.getContext('2d');
  starContext?.setTransform(dpr, 0, 0, dpr, 0, 0);

  stars = Array.from({ length: count }, (_, index) => {
    const range = index % 2 === 0 ? leftRange : resolvedRightRange;
    const minX = Math.min(range[0], range[1]);
    const maxX = Math.max(range[0], range[1]);
    return {
      x: minX + Math.random() * (maxX - minX),
      y: Math.random() * height,
      size: 20,
      phase: Math.random(),
      opacity: 0.45 + Math.random() * 0.1,
      color: starColors[Math.floor(Math.random() * starColors.length)],
    };
  });
}

function drawFourPointStar(context, star, scale, alpha) {
  const radius = star.size * 0.5 * scale;
  const inner = radius * 0.3;
  context.save();
  context.translate(star.x, star.y);
  context.globalCompositeOperation = 'source-over';
  context.globalAlpha = alpha;
  context.fillStyle = star.color;
  context.beginPath();
  context.moveTo(0, -radius);
  context.quadraticCurveTo(inner * 0.75, -inner * 0.75, radius, 0);
  context.quadraticCurveTo(inner * 0.75, inner * 0.75, 0, radius);
  context.quadraticCurveTo(-inner * 0.75, inner * 0.75, -radius, 0);
  context.quadraticCurveTo(-inner * 0.75, -inner * 0.75, 0, -radius);
  context.fill();
  context.restore();
}

function renderStars(timestamp = performance.now()) {
  const context = starContext;
  if (!context || !starCanvas.value) return;

  context.clearRect(0, 0, starCanvasWidth, starCanvasHeight);
  const reducedMotion = starMotionQuery?.matches;
  stars.forEach((star) => {
    const phase = reducedMotion ? 0.72 : ((timestamp / 3000 + star.phase) % 1);
    const twinkle = reducedMotion ? 0.8 : Math.sin(Math.PI * phase);
    const fade = 0.18 + Math.pow(Math.max(0, twinkle), 0.72) * 0.82;
    const scale = reducedMotion ? 0.92 : 0.78 + fade * 0.26;
    drawFourPointStar(context, star, scale, star.opacity * fade);
  });

  if (!reducedMotion && !document.hidden) {
    starFrame = window.requestAnimationFrame(renderStars);
  }
}

function startStarAnimation() {
  if (starFrame) window.cancelAnimationFrame(starFrame);
  starFrame = 0;
  renderStars();
}

function handleStarMotionChange() {
  startStarAnimation();
}

function handleStarVisibilityChange() {
  if (document.hidden) {
    if (starFrame) window.cancelAnimationFrame(starFrame);
    starFrame = 0;
  } else {
    startStarAnimation();
  }
}

function handleStarResize() {
  seedStars();
  startStarAnimation();
}

onMounted(() => {
  reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  starMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  previousBodyOverflow = document.body.style.overflow;
  previousRootOverflow = document.documentElement.style.overflow;
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
  nextTick(() => entranceButton.value?.focus({ preventScroll: true }));
  updateDustParticles();
  seedStars();
  startStarAnimation();
  window.addEventListener('resize', updateDustParticles, { passive: true });
  window.addEventListener('resize', handleStarResize, { passive: true });
  window.addEventListener('pointermove', updateDustParallax, { passive: true });
  window.addEventListener('blur', resetDustParallax);
  document.addEventListener('visibilitychange', handleStarVisibilityChange);
  starMotionQuery.addEventListener?.('change', handleStarMotionChange);
  reduceMotionQuery.addEventListener?.('change', resetDustParallax);

});

onBeforeUnmount(() => {
  if (entranceTimer) window.clearTimeout(entranceTimer);
  document.body.style.overflow = previousBodyOverflow;
  document.documentElement.style.overflow = previousRootOverflow;
  window.removeEventListener('resize', updateDustParticles);
  window.removeEventListener('resize', handleStarResize);
  window.removeEventListener('pointermove', updateDustParallax);
  window.removeEventListener('blur', resetDustParallax);
  document.removeEventListener('visibilitychange', handleStarVisibilityChange);
  starMotionQuery?.removeEventListener?.('change', handleStarMotionChange);
  reduceMotionQuery?.removeEventListener?.('change', resetDustParallax);
  revealObserver?.disconnect();
  if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
  if (starFrame) window.cancelAnimationFrame(starFrame);
});

function goToPage(index) {
  if (index < 0 || index > 2 || index === activePage.value) return;

  revealObserver?.disconnect();
  revealObserver = undefined;
  activePage.value = index;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}

function onPageEntered() {
  pageHeading.value?.focus({ preventScroll: true });
  if (activePage.value !== 1) return;

  const detailSection = document.getElementById('idetails');
  const revealItems = detailSection?.querySelectorAll('[data-reveal]') ?? [];
  if (reduceMotionQuery?.matches || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
}

function openEntrance() {
  if (entranceOpening.value) return;

  entranceOpening.value = true;
  siteRevealed.value = true;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  entranceTimer = window.setTimeout(() => {
    entranceVisible.value = false;
  }, reduceMotion ? 0 : 2350);
}

function finishEntrance() {
  document.body.style.overflow = previousBodyOverflow;
  document.documentElement.style.overflow = previousRootOverflow;
  siteInteractionEnabled.value = true;
  window.scrollTo({ top: 0, behavior: 'auto' });
  pageHeading.value?.focus({ preventScroll: true });
}

async function submitRSVP() {
  if (submitting.value) return;

  submitting.value = true;
  submitError.value = '';

  try {
    const response = await fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestName: guestName.value,
        reply: reply.value,
        transport: transport.value,
        message: message.value,
      }),
    });

    if (!response.ok) throw new Error('RSVP request failed');
    submitted.value = true;
  } catch {
    submitError.value = 'Chưa gửi được xác nhận. Vui lòng thử lại sau.';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div ref="dustLayer" class="gold-dust" aria-hidden="true">
    <div class="gold-dust__parallax">
      <span
        v-for="particle in dustParticles"
        :key="particle.id"
        class="gold-dust__particle"
        :style="{
          left: `${particle.x}%`,
          top: `${particle.y}%`,
          '--particle-size': `${particle.size}px`,
          '--particle-opacity': particle.opacity,
          '--particle-duration': `${particle.duration}s`,
          '--particle-delay': `${particle.delay}s`,
          '--particle-drift': `${particle.drift}px`,
          '--particle-rise': `${-particle.rise}px`,
          '--particle-blur': `${particle.blur}px`,
          '--particle-color': particle.color,
        }"
      ></span>
    </div>
  </div>
  <canvas ref="starCanvas" class="golden-star-canvas" aria-hidden="true"></canvas>
  <main
    id="invite"
    ref="inviteCard"
    :class="{ 'is-revealing': siteRevealed }"
    :inert="!siteInteractionEnabled"
    :aria-hidden="siteInteractionEnabled ? undefined : 'true'"
    @pointermove.capture="addStarTrail"
    @pointerleave="clearStarTrail"
  >
    <div class="star-trail" aria-hidden="true">
      <span
        v-for="star in starTrail"
        :key="star.id"
        class="star-trail__star"
        :style="{
          left: `${star.x}px`,
          top: `${star.y}px`,
          '--trail-size': `${star.size}px`,
          '--trail-rotation': `${star.rotation}deg`,
          '--trail-opacity': star.opacity,
          '--trail-color': star.color,
        }"
      >
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <path d="M50 0 C56 37 63 44 100 50 C63 56 56 63 50 100 C44 63 37 56 0 50 C37 44 44 37 50 0Z" />
        </svg>
      </span>
    </div>
    <Transition name="page-turn" mode="out-in" @after-enter="onPageEntered">
    <section v-if="activePage === 0" key="invitation" class="hero">
      <div class="frame"></div>
      <div class="tiny">You are invited</div>
      <svg class="glasses" width="100" height="70" viewBox="0 0 100 70" fill="none" stroke="#8d4e55" stroke-width="1.2" aria-hidden="true">
        <path d="M18 10L23 31Q34 45 45 31L50 10ZM34 38V60M22 60H46M52 10L57 31Q68 45 79 31L84 10ZM68 38V60M56 60H80" />
        <path d="M22 24H46M56 24H80" />
        <path class="spark" d="M48 0V8M44 4H52M91 14V22M87 18H95" />
      </svg>
      <h1 ref="pageHeading" tabindex="-1">Intimate<br /><i>Party.</i></h1>
      <div class="script">Một hành trình khởi đầu mới của tụi mình</div>
      <p>Không cần một dịp thật đặc biệt.<br />Chỉ cần những người thật đặc biệt.</p>
      <button type="button" @click="goToPage(1)">MỞ LỜI MỜI &nbsp; ↓</button>
    </section>

    <section v-else-if="activePage === 1" id="idetails" key="event-details" class="details">
      <span class="paper-corner paper-corner--top-left" aria-hidden="true"></span>
      <span class="paper-corner paper-corner--top-right" aria-hidden="true"></span>
      <span class="paper-corner paper-corner--bottom-left" aria-hidden="true"></span>
      <span class="paper-corner paper-corner--bottom-right" aria-hidden="true"></span>

      <header class="details-heading" data-reveal>
        <div class="editorial-label">A gathering of love</div>
        <div class="ornament-divider" aria-hidden="true"><span>✦</span></div>
        <h2 ref="pageHeading" tabindex="-1" class="family-heading"><span>From two homes</span><i>to one family</i></h2>
        <p class="description">Một cuộc gặp gỡ không chỉ để thêm hiểu nhau, mà còn để đón nhận nhau như những người thân trong gia đình.</p>
      </header>

      <div class="event-calendar" data-reveal aria-label="Thứ Bảy, ngày 2 tháng 1 năm 2027 lúc 8 giờ">
        <div class="calendar-side calendar-side--left">
          <span>Thứ Bảy</span>
          <span>8:00</span>
        </div>
        <div class="calendar-day">02</div>
        <div class="calendar-side calendar-side--right">
          <span>Tháng 01</span>
          <span>2027</span>
        </div>
      </div>

      <article class="location-card" data-reveal>
        <div class="location-title">
          <svg class="location-icon" viewBox="0 0 24 28" fill="none" aria-hidden="true">
            <path d="M20.5 11.5c0 6.3-8.5 14-8.5 14s-8.5-7.7-8.5-14a8.5 8.5 0 1 1 17 0Z" />
            <circle cx="12" cy="11.5" r="2.8" />
          </svg>
          <h3>Địa điểm tổ chức</h3>
        </div>
        <a
          class="route-button"
          :href="mapUrl"
          target="_blank"
          rel="noopener noreferrer"
        >Xem đường đi ↗</a>
        <div class="map-qr">
          <img :src="qrImageUrl" alt="Mã QR mở địa điểm trên Google Maps" width="176" height="176" loading="lazy" />
        </div>
      </article>

      <div class="dress-code-section" data-reveal>
        <div class="ornament-divider ornament-divider--small" aria-hidden="true"><span>♡</span></div>
        <div class="tiny">Dress code</div>
        <div class="dress-code" aria-label="Màu trang phục gợi ý">
          <span title="Trắng" class="swatch swatch-white"></span>
          <span title="Be" class="swatch swatch-beige"></span>
          <span title="Đỏ rượu vang" class="swatch swatch-wine"></span>
          <span title="Nâu trầm" class="swatch swatch-brown"></span>
        </div>
      </div>
      <nav class="page-controls" aria-label="Điều hướng trang sự kiện">
        <button type="button" class="page-controls__back" @click="goToPage(0)">← Lời mời</button>
        <button type="button" class="page-controls__next" @click="goToPage(2)">Xác nhận →</button>
      </nav>
    </section>

    <div v-else key="rsvp" class="rsvp-page">
    <section class="rsvp">
      <div class="tiny">Kindly reply</div>
      <h2 ref="pageHeading" tabindex="-1">Hẹn gặp bạn nhé!</h2>
      <p>Sự có mặt của bạn sẽ làm buổi gặp gỡ này thêm trọn vẹn.</p>
      <form v-if="!submitted" @submit.prevent="submitRSVP">
        <label class="form-field" for="guest-name">
          <span>Tên của bạn</span>
          <input id="guest-name" v-model.trim="guestName" autocomplete="name" maxlength="120" placeholder="Mình nên gọi bạn là gì nhỉ?" required />
        </label>
        <label class="form-field" for="attendance-reply">
          <span>Bạn có thể tham dự không?</span>
          <select id="attendance-reply" v-model="reply">
            <option>Chắc chắn mình sẽ đến!</option>
            <option>Tiếc quá, mình không tham dự được</option>
          </select>
        </label>
        <label class="form-field" for="guest-transport">
          <span>Bạn di chuyển thế nào?</span>
          <select id="guest-transport" v-model="transport">
            <option>Liên hệ Chúc</option>
            <option>Tự đi đến</option>
          </select>
        </label>
        <label class="form-field" for="guest-message">
          <span>Lời nhắn</span>
          <textarea id="guest-message" v-model="message" rows="3" maxlength="1000" placeholder="Một lời nhắn nhỏ"></textarea>
        </label>
        <p v-if="submitError" class="form-error" role="alert">{{ submitError }}</p>
        <button type="submit" :disabled="submitting" :aria-busy="submitting">
          {{ submitting ? 'ĐANG GỬI…' : 'GỬI XÁC NHẬN ♡' }}
        </button>
      </form>
      <div v-else class="thanks" role="status">
        Cảm ơn {{ guestName }}! ♡ Đã hoàn thành xác nhận thử nghiệm.
      </div>
    </section>

    <div class="foot">Good food. Good friends. Good memories.</div>
    <nav class="page-controls page-controls--rsvp" aria-label="Điều hướng trang xác nhận">
      <button type="button" class="page-controls__back" @click="goToPage(1)">← Chi tiết sự kiện</button>
    </nav>
    </div>
    </Transition>
  </main>

  <Transition name="entrance-overlay" @after-leave="finishEntrance">
    <section
      v-if="entranceVisible"
      class="entrance-screen"
      :class="{ 'is-opening': entranceOpening }"
      aria-label="Màn hình mở đầu thiệp mời"
    >
      <div class="entrance-surface" aria-hidden="true"></div>
      <div class="entrance-light" aria-hidden="true"></div>
      <div class="entrance-stars" aria-hidden="true">
        <span
          v-for="(star, index) in entranceStars"
          :key="index"
          class="entrance-star"
          :style="{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            '--star-delay': `${star.delay}ms`,
          }"
        >
          <svg viewBox="0 0 100 100" focusable="false">
            <path d="M50 0 C56 37 63 44 100 50 C63 56 56 63 50 100 C44 63 37 56 0 50 C37 44 44 37 50 0Z" />
          </svg>
        </span>
      </div>
      <div class="entrance-doorway" aria-hidden="true">
        <div class="entrance-doorway__column entrance-doorway__column--left"></div>
        <div class="entrance-doorway__column entrance-doorway__column--right"></div>
        <svg class="entrance-doorway__crown" viewBox="0 0 120 44" fill="none" aria-hidden="true">
          <path d="M4 37h27c14 0 18-8 24-19 3-6 4-10 5-12 1 2 2 6 5 12 6 11 10 19 24 19h27M18 33h24m36 0h24M60 5c-5 4-8 8-7 12 1 4 5 5 7 1 2 4 6 3 7-1 1-4-2-8-7-12Zm0 13v17" stroke="#ad8546" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M48 22c-5 1-8 4-8 8 4-1 7-3 8-8Zm24 0c5 1 8 4 8 8-4-1-7-3-8-8ZM20 33l4-4 4 4m68 0 4-4 4 4" stroke="#c6a15e" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <div class="entrance-door entrance-door--left">
          <div class="entrance-door__panel entrance-door__panel--upper"></div>
          <div class="entrance-door__panel entrance-door__panel--lower"></div>
          <span class="entrance-door__handle"></span>
        </div>
        <div class="entrance-door entrance-door--right">
          <div class="entrance-door__panel entrance-door__panel--upper"></div>
          <div class="entrance-door__panel entrance-door__panel--lower"></div>
          <span class="entrance-door__handle"></span>
        </div>
      </div>
      <div class="entrance-copy">
        <button
          ref="entranceButton"
          class="entrance-open-button"
          :class="{ 'is-opening': entranceOpening }"
          type="button"
          aria-label="Mở cửa và xem thiệp mời"
          @click="openEntrance"
        >
          <svg class="royal-key-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
            <circle cx="16" cy="15" r="9.25" stroke="currentColor" stroke-width="1.8" />
            <circle cx="16" cy="15" r="4" stroke="currentColor" stroke-width="1.5" />
            <path d="M22.7 21.7 39 38m-5.1-5.1 4.1-4.1m-8.5-.2 4.1-4.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <path d="m11.2 15 3.1 3.1 6.1-6.3" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>MỞ CỬA</span>
        </button>
      </div>
    </section>
  </Transition>
</template>
