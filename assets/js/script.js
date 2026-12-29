'use strict';
const $ = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const lyricsData = [
    { time: 0, text: "🎶 お誕生日おめでとう" },
    { time: 6, text: "新しい一年の始まりだね 🎉" },
    { time: 11, text: "誕生日は生まれてきた事に感謝する日" },
    { time: 21, text: "歳が一つ増えても" },
    { time: 27, text: "今日まで生きてきた" },
    { time: 32, text: "あなたという証がここにある" },
    { time: 37, text: "とてもすごいこと" },
    { time: 44, text: "あなたがいるから助かっている人がいる" },
    { time: 55, text: "あなたがいるから感謝している人がいる" },
    { time: 67, text: "あなたの代わりはいないのです" },
    { time: 72, text: "いつもありがとう" },
    { time: 77, text: "今日は楽しく過ごそう😊" },
    { time: 83, text: "Happy birthday🎂🎉🎶" },
    { time: 88, text: "あなたにとって幸せな一年になりますように 🙏🎂💗" }
];
const song = $('birthdaySong');
const musicButton = $('musicButton');
function syncMusic() {
  const playing = !song.paused && !song.ended;
  musicButton.setAttribute('aria-pressed', String(playing));
  $('musicLabel').textContent = playing ? 'Pause music' : song.ended ? 'Replay music' : 'Play music';
}
function syncLyrics() {
  if (song.ended) { $('lyrics').textContent = ''; return; }
  const line = lyricsData.findLast(item => item.time <= song.currentTime);
  $('lyrics').textContent = line?.text || '';
}
musicButton.addEventListener('click', async () => {
  $('musicStatus').textContent = '';
  try {
    if (song.paused || song.ended) {
      if (song.ended) song.currentTime = 0;
      await song.play();
      syncLyrics();
    } else song.pause();
  } catch {
    $('musicStatus').textContent = 'Music could not play. Please try again.';
  }
  syncMusic();
});
for (const event of ['play', 'pause', 'ended']) song.addEventListener(event, syncMusic);
for (const event of ['timeupdate', 'seeked', 'ended']) song.addEventListener(event, syncLyrics);
song.addEventListener('error', () => { $('musicStatus').textContent = 'Music is unavailable right now.'; syncMusic(); });

function reveal(button, target, openedText, closedText, art) {
  const isOpen = target.hidden;
  target.hidden = !isOpen;
  button.setAttribute('aria-expanded', String(isOpen));
  button.textContent = isOpen ? openedText : closedText;
  if (art) art.classList.toggle('open', isOpen);
  return isOpen;
}
$('giftButton').addEventListener('click', () => {
  if (reveal($('giftButton'), $('giftMessage'), 'Close your gift', 'Unwrap your gift', $('gift'))) celebrate();
});
$('letterButton').addEventListener('click', () => reveal($('letterButton'), $('letter'), 'Close your letter', 'Open your letter'));
$('candleButton').addEventListener('click', () => {
  const out = $('cake').classList.toggle('out');
  $('candleButton').textContent = out ? 'Light candles again' : 'Blow out candles';
  $('candleStatus').textContent = out ? 'May your wish come true! ✨' : 'Make another wish.';
  if (out) celebrate();
});
$('fireworkButton').addEventListener('click', () => {
  celebrate();
  $('fireworkStatus').textContent = 'Happy Birthday! May all your dreams come true.';
});

const canvas = $('fireworks');
const ctx = canvas.getContext('2d');
let particles = [], frame = 0, stopAt = 0, nextBurst = 0, width = 0, height = 0;
const colors = ['#ffd19a','#ff9ecf','#c5a5ff','#ffffff','#f4a3a5'];
function resizeCanvas() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth; height = innerHeight;
  canvas.width = width * ratio; canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
function burst() {
  const x = width * (.15 + Math.random() * .7);
  const y = height * (.1 + Math.random() * .38);
  for (let i = 0; i < 64; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 4;
    particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1,color:colors[i % colors.length]});
  }
}
function clearFireworks() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0; particles = [];
  if (ctx) ctx.clearRect(0, 0, width, height);
}
function animate(now) {
  if (reducedMotion.matches || document.hidden) { clearFireworks(); return; }
  ctx.clearRect(0, 0, width, height);
  if (now < stopAt && now >= nextBurst) { burst(); nextBurst = now + 520; }
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.vy += .045; p.life -= .015;
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x,p.y,2,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  particles = particles.filter(p => p.life > 0);
  if (now < stopAt || particles.length) frame = requestAnimationFrame(animate);
  else clearFireworks();
}
function celebrate() {
  if (!ctx || reducedMotion.matches || document.hidden) return;
  if (!frame) { resizeCanvas(); nextBurst = 0; }
  stopAt = performance.now() + 2600;
  if (!frame) frame = requestAnimationFrame(animate);
}
addEventListener('resize', () => { if (frame) resizeCanvas(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) clearFireworks(); });

function parseBirthday(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y,m,d] = value.split('-').map(Number);
  if (y < 1900 || y > 9999) return null;
  const result = new Date(y,m-1,d);
  return result.getFullYear() === y && result.getMonth() === m-1 && result.getDate() === d ? result : null;
}
let countdownTimer = null;
function updateCountdown() {
  const target = parseBirthday($('birthdayDate').value);
  const now = new Date();
  if (!target) {
    $('countdown').hidden = true;
    $('countdownHint').textContent = 'Choose a birthday date to start the countdown.';
    return;
  }
  const ms = target.getTime() - now.getTime();
  $('countdown').hidden = false;
  const sameDay = target.toDateString() === now.toDateString();
  $('countdownHint').textContent = sameDay ? 'Happy Birthday! Today is your special day.' : ms < 0 ? 'This birthday has passed. Choose a new date.' : 'Counting down to your special day, in your local time.';
  let remaining = Math.max(0, Math.floor(ms / 1000));
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  ['days','hours','minutes','seconds'].forEach((id,i) => { $(id).textContent = String(values[i]).padStart(2,'0'); });
}
function startCountdown() {
  clearInterval(countdownTimer);
  updateCountdown();
  const target = parseBirthday($('birthdayDate').value);
  if (target && target > new Date()) countdownTimer = setInterval(() => {
    updateCountdown();
    if (target <= new Date()) clearInterval(countdownTimer);
  }, 1000);
}
$('birthdayDate').addEventListener('change', startCountdown);
function applyConfig(config) {
  if (typeof config.recipient === 'string' && config.recipient.trim()) $('recipient').textContent = config.recipient;
  if (typeof config.giftMessage === 'string' && config.giftMessage.trim()) $('giftMessage').textContent = config.giftMessage;
  if (parseBirthday(config.birthdayDate) && !$('birthdayDate').value) {
    $('birthdayDate').value = config.birthdayDate; startCountdown();
  }
  // Only explicit, repository-local images are permitted. No third-party trackers.
  if (config.gallery?.enabled === true && Array.isArray(config.gallery.photos)) {
    for (const photo of config.gallery.photos.slice(0,24)) {
      if (!photo || typeof photo.src !== 'string' || !/^assets\/img\/[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp|avif)$/i.test(photo.src)) continue;
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = photo.src; img.alt = typeof photo.alt === 'string' ? photo.alt : 'Birthday memory';
      img.loading = 'lazy'; img.decoding = 'async';
      img.addEventListener('error', () => { figure.remove(); if (!$('gallery').children.length) $('gallerySection').hidden = true; }, {once:true});
      const photoButton = document.createElement('button');
      photoButton.type = 'button'; photoButton.setAttribute('aria-label', 'View photo: ' + img.alt);
      photoButton.append(img);
      photoButton.addEventListener('click', () => openAlbum(figure));
      figure.append(photoButton);
      if (typeof photo.caption === 'string' && photo.caption) {
        const caption = document.createElement('figcaption'); caption.textContent = photo.caption; figure.append(caption);
      }
      $('gallery').append(figure);
    }
    $('gallerySection').hidden = !$('gallery').children.length;
  }
}
fetch('config/birthday.json', {cache:'no-cache'}).then(response => {
  if (!response.ok) throw new Error('Configuration unavailable');
  return response.json();
}).then(config => { if (config && typeof config === 'object') applyConfig(config); }).catch(() => {
  // The original greeting and interactive features work without configuration.
});

// View portraits without cropping; keyboard and optional slideshow controls.
const album = $('albumViewer');
let albumIndex = 0, albumTimer = null, albumOpener = null;
function albumPhotos() { return Array.from($('gallery').querySelectorAll('figure')); }
function showAlbumPhoto() {
  const photos = albumPhotos();
  if (!photos.length) { if (album.open) album.close(); return; }
  albumIndex = (albumIndex + photos.length) % photos.length;
  const figure = photos[albumIndex], image = figure.querySelector('img');
  $('albumImage').src = image.src; $('albumImage').alt = image.alt;
  $('albumCaption').textContent = figure.querySelector('figcaption')?.textContent || '';
  $('albumPosition').textContent = (albumIndex + 1) + ' / ' + photos.length;
  for (const id of ['albumPrev', 'albumNext', 'albumPlay']) $(id).disabled = photos.length < 2;
}
function openAlbum(figure) {
  albumIndex = albumPhotos().indexOf(figure);
  albumOpener = figure.querySelector('button');
  showAlbumPhoto(); album.showModal(); $('albumClose').focus();
}
function shiftAlbum(direction) { albumIndex += direction; showAlbumPhoto(); }
function stopAlbum() {
  if (albumTimer !== null) clearInterval(albumTimer);
  albumTimer = null;
  $('albumPlay').textContent = 'Play slideshow';
  $('albumPlay').setAttribute('aria-pressed', 'false');
}
$('albumClose').addEventListener('click', () => album.close());
$('albumPrev').addEventListener('click', () => shiftAlbum(-1));
$('albumNext').addEventListener('click', () => shiftAlbum(1));
$('albumPlay').addEventListener('click', () => {
  if (albumTimer !== null) { stopAlbum(); return; }
  albumTimer = setInterval(() => shiftAlbum(1), 4000);
  $('albumPlay').textContent = 'Pause slideshow';
  $('albumPlay').setAttribute('aria-pressed', 'true');
});
album.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault(); shiftAlbum(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
album.addEventListener('close', () => { stopAlbum(); albumOpener?.focus(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAlbum(); });
