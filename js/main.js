import { drawSubramani, drawSubramaniLabel, updateSubramani, moveSubramani } from './subramani-original.js';
// Load the cloud SDK independently of the first visual frame.
let cloudModule;
const loadCloud = () => cloudModule ||= import('./firestore.js');
const saveWish = async (...args) => (await loadCloud()).saveWish(...args);
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const pond = $('#pond'), canvas = $('#water'), ctx = canvas.getContext('2d'), colors = { pink: '#F4B6D5', periwinkle: '#AEBEFF', mint: '#A5E3DC', lavender: '#D6B9FA', rose: '#F5A7AC' };
  let W = innerWidth, H = innerHeight, dpr = devicePixelRatio || 1, frame = 0, lastTime = performance.now(), lastRipple = 0, drag = null, selectedColor = 'pink', soundOn = localStorage.getItem('pondSound') !== 'off';
  const current = { x: 0, y: 0 };
  let cat = { x: .5, y: .54, tx: .5, ty: .54, face: 'right', moving: false, p: 0, onArrive: null, speed: 1 }; let hover = null;
  let remoteWishes = [], wishes = [];
  let pads = [{ x: .05, y: .08, s: 92, r: -18 }, { x: .31, y: .1, s: 110, r: 16 }, { x: .58, y: .2, s: 56, r: 11 }, { x: .92, y: .29, s: 96, r: -14 }, { x: .08, y: .43, s: 87, r: 12 }, { x: .62, y: .48, s: 90, r: 12 }, { x: .91, y: .73, s: 96, r: -12 }, { x: .39, y: .88, s: 112, r: 4 }, { x: .07, y: .86, s: 66, r: -10 }, { x: .76, y: .9, s: 78, r: 20 }, { x: .44, y: .32, s: 56, r: -4 }].map((p, i) => ({ ...p, ax: p.x, ay: p.y, phase: i * 1.73, drift: i % 2 ? 0.8 : -.7 }));
  const fortunes = [
    "Someone remembers a tiny detail about you that you have already forgotten.",
    "Not every closed door needs to be scratched open. Trust me. I'm a cat.",
    "You will survive another embarrassing memory. Unfortunately, it may visit you at 2 AM.",
    "Someone smiles when your name pops up on their phone.",
    "Your next favourite song is waiting to be discovered.",
    "You deserve a nap. I take seven a day.",
    "Someone is glad they met you this year.",
    "Good food and good gossip are coming your way.",
    "You will soon laugh so hard that your stomach hurts.",
    "Someone thinks you're cooler than you think you are.",
    "I see a long nap in your future. You're welcome.",
    "You look like someone who deserves an extra scoop of ice cream.",
    "May your headphones never get tangled again.",
    "Someone has a favourite memory with you in it.",
    "You will find money in a pocket you forgot about.",
    "Whatever happens, please don't forget to feed the cats.",
    "May your food arrive before you get angry.",
    "You are someone's favourite notification.",
    "Your next good hair day is closer than you think.",
    "You deserve the bigger half of the chocolate.",
    "May your alarm accidentally be unnecessary tomorrow.",
    "Someone misses your annoying little jokes.",
    "A really good hug is waiting for you.",
    "I would share my fish with you. That's a big deal.",
    "May your favourite person always have time for you.",
    "You have officially received one invisible forehead kiss from a cat.",
    "You will take a blurry photo that becomes your favourite.",
    "The world needs more people who stop to pet cats.",
    "You will hear some good news soon. I have my sources.",
    "You made it through another year. Have a little treat.",
    "Someone secretly enjoys listening to your endless stories.",
    "May your pillow always be cold on both sides.",
    "Your next plate of fries will have extra fries.",
    "Someone thinks your laugh is contagious.",
    "If you needed a sign to buy that little thing, meow.",
    "You will soon receive a message that makes you smile.",
    "Somewhere, someone is telling a funny story about you.",
    "May your favourite shop always have your size.",
    "You are officially approved by the cat council.",
    "Your next unexpected plan might become your favourite memory.",
    "May your phone battery survive the entire outing.",
    "Someone likes the way you explain things.",
    "I hope your next cup of coffee is perfect.",
    "You deserve a day with absolutely no alarms.",
    "Someone is happy you exist.",
    "May your screenshots never be accidentally exposed.",
    "You will discover a food you wish you had tried sooner.",
    "I believe in you. Now, where are my treats?",
    "Someone remembers the first time they met you.",
    "May your next online order look exactly like the picture.",
    "You will soon find a really comfortable pair of shoes.",
    "Someone loves your weird side.",
    "You deserve flowers for absolutely no reason.",
    "May your Wi-Fi never betray you during an important moment.",
    "You have excellent taste in cats.",
    "Your next random conversation might last for hours.",
    "Someone thinks you give the best hugs.",
    "May your favourite show never get cancelled.",
    "You will have a day worth taking lots of pictures of.",
    "I have decided that you are my favourite human for today.",
    "May your sleeves never get wet while washing your hands.",
    "Someone appreciates the little things you do.",
    "A delicious dessert is somewhere in your future.",
    "You deserve breakfast in bed. Preferably with a cat beside you.",
    "Someone probably has a funny nickname for you.",
    "May your next sneeze happen at an appropriate time.",
    "Your future holds at least one excellent road trip.",
    "Someone is grateful for that conversation you barely remember.",
    "I hope your next photo requires no retakes.",
    "You are a good human. Slightly suspicious, but good.",
    "May your favourite pen never disappear.",
    "Someone thinks your sleepy voice is adorable.",
    "Your next spontaneous purchase might actually be worth it.",
    "May your next group photo have everyone looking good.",
    "You deserve a little more cheese on your pizza.",
    "Someone wishes you lived a little closer.",
    "Your next favourite memory hasn't happened yet.",
    "I have no life advice. I chase my own tail.",
    "May you always find a comfortable sleeping position.",
    "Someone enjoys sitting quietly beside you.",
    "You will soon have a very satisfying meal.",
    "May your favourite outfit always be clean when you need it.",
    "Someone thinks you make ordinary days more fun.",
    "You deserve the last slice of cake.",
    "I hope a friendly cat chooses to sit beside you soon.",
    "May your next movie be worth the ticket price.",
    "Someone is waiting to tell you something exciting.",
    "Your next silly decision might make a great story.",
    "May your food never look better on someone else's plate.",
    "You have earned one guilt-free lazy afternoon.",
    "Someone remembers your favourite colour.",
    "May your next trip have a beautiful sunset.",
    "You will find something you thought you had lost.",
    "If anyone annoys you today, hiss responsibly.",
    "Someone thinks your terrible jokes are actually funny.",
    "May your next birthday cake taste as good as it looks.",
    "You deserve a surprise that doesn't involve extra work.",
    "Someone enjoys hearing about your day.",
    "May you never accidentally like a three-year-old photo.",
    "I hope your next window seat has a lovely view.",
    "You will soon laugh at something you probably shouldn't.",
    "Someone thinks you have a beautiful smile.",
    "May your snacks last longer than five minutes.",
    "You are allowed to do absolutely nothing sometimes.",
    "I recommend a nap. I recommend it for everything.",
    "Someone is happy to call you their friend.",
    "May your next voice note be heard at the correct volume.",
    "You will have another one of those unforgettable late-night conversations.",
    "Someone remembers a compliment you gave them.",
    "May your favourite song play at exactly the right moment.",
    "You deserve a little gift from yourself.",
    "Someone thinks your excitement is adorable.",
    "May your charger always reach your bed.",
    "A small surprise will make an ordinary day better.",
    "You may pet me. This is a rare honour.",
    "Someone likes you even when you're being a little annoying.",
    "May your next haircut turn out exactly as planned.",
    "Your next laugh might be louder than necessary.",
    "Someone remembers a song because of you.",
    "You deserve a weekend that actually feels like a weekend.",
    "May your next parcel arrive earlier than expected.",
    "Someone is probably saving a meme to send you.",
    "You will discover another reason to love your favourite person.",
    "I hope you find a really good bakery.",
    "May your next outfit have proper pockets.",
    "Someone enjoys your company more than they say.",
    "You deserve a meal you don't have to share.",
    "May your next adventure involve very little walking.",
    "Someone has a picture of you that they really like.",
    "You will soon laugh until you forget what you were laughing about.",
    "May you always find the perfect spot under the blanket.",
    "I would let you sit in my cardboard box. That's friendship.",
    "Someone is proud of you for something small.",
    "May your next cup of tea never get cold before you drink it.",
    "You deserve a random Tuesday that feels like a holiday.",
    "Someone likes the way your face lights up when you're excited.",
    "May your favourite restaurant never run out of your usual order.",
    "Your next year deserves more cake and fewer headaches.",
    "Someone remembers your kindness.",
    "If you see a cat today, tell them I said meow.",
    "May your next misunderstanding turn into a funny story.",
    "You deserve friends who send you pictures of random cats.",
    "Someone thinks you're a little ridiculous, in the best way.",
    "May your next year have more saved memories than saved screenshots.",
    "You will have a moment when you wish time would slow down.",
    "Someone is lucky to have met you.",
    "I hope you receive a gift that makes you say, \"How did you know?\"",
    "May next year be kinder to you.",
    "Thank you for visiting my pond. I was getting bored.",
    "Out of all the humans who could have visited my pond today, I'm glad it was you."
  ];
  const FORTUNE_BAG_KEY = 'pondFortuneBag';
  let fortuneDeck = [], lastFortuneIndex = -1;
  function loadFortuneState() { try { const raw = JSON.parse(localStorage.getItem(FORTUNE_BAG_KEY) || 'null'); if (raw && Array.isArray(raw.deck)) { const seen = new Set(); fortuneDeck = raw.deck.filter(i => Number.isInteger(i) && i >= 0 && i < fortunes.length && !seen.has(i) && (seen.add(i), true)); lastFortuneIndex = Number.isInteger(raw.last) && raw.last >= 0 && raw.last < fortunes.length ? raw.last : -1 } } catch { fortuneDeck = []; lastFortuneIndex = -1 } }
  function saveFortuneState() { try { localStorage.setItem(FORTUNE_BAG_KEY, JSON.stringify({ deck: fortuneDeck, last: lastFortuneIndex })) } catch { } }
  function refillFortuneDeck() { fortuneDeck = Array.from({ length: fortunes.length }, (_, i) => i); for (let i = fortuneDeck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[fortuneDeck[i], fortuneDeck[j]] = [fortuneDeck[j], fortuneDeck[i]] } if (fortuneDeck.length > 1 && fortuneDeck[fortuneDeck.length - 1] === lastFortuneIndex) { const swapIdx = Math.floor(Math.random() * (fortuneDeck.length - 1));[fortuneDeck[fortuneDeck.length - 1], fortuneDeck[swapIdx]] = [fortuneDeck[swapIdx], fortuneDeck[fortuneDeck.length - 1]] } }
  function nextFortune() { if (!fortuneDeck.length) refillFortuneDeck(); let idx = fortuneDeck.pop(); if (fortunes.length > 1 && idx === lastFortuneIndex) { if (!fortuneDeck.length) refillFortuneDeck(); const alt = fortuneDeck.pop(); fortuneDeck.unshift(idx); idx = alt } lastFortuneIndex = idx; saveFortuneState(); return fortunes[idx] }
  loadFortuneState();
  let fortune = '';
  const backgroundMusic = new Audio(), meowAudio = new Audio();
  backgroundMusic.preload = 'none'; backgroundMusic.src = 'assets/audio/turning_pages-airy-garden-flute-hook-567073.mp3'; backgroundMusic.loop = true; backgroundMusic.volume = .25;
  meowAudio.preload = 'metadata'; meowAudio.src = 'assets/audio/dragon-studio-cat-meow-401729.mp3'; meowAudio.volume = .32;
  // No splash.mp3 is shipped: avoid repeated requests for a missing asset.
  let musicPlayId = 0, musicPlayPending = false, lastMeow = 0;
  backgroundMusic.addEventListener('error', () => console.warn('Background music unavailable at assets/audio/turning_pages-airy-garden-flute-hook-567073.mp3'));
  meowAudio.addEventListener('error', () => console.warn('Meow audio unavailable at assets/audio/dragon-studio-cat-meow-401729.mp3'));
  function startMusic() { if (!soundOn || !backgroundMusic.paused || musicPlayPending) return; const id = ++musicPlayId; musicPlayPending = true; const attempt = backgroundMusic.play(); if (attempt && typeof attempt.then === 'function') { attempt.then(() => { if (!soundOn || id !== musicPlayId) backgroundMusic.pause() }, () => { }).finally(() => { if (id === musicPlayId) musicPlayPending = false }) } else { musicPlayPending = false } }
  function pauseMusic() { musicPlayId++; musicPlayPending = false; backgroundMusic.pause() }
  function setSoundEnabled(enabled) { soundOn = enabled; localStorage.setItem('pondSound', soundOn ? 'on' : 'off'); $('#soundToggle').textContent = soundOn ? '♪ Sound on' : '♪ Sound off'; $('#soundToggle').setAttribute('aria-pressed', String(soundOn)); if (soundOn) startMusic(); else { pauseMusic() } }

  function stablePosition(id, index) { let hash = 0; for (const char of String(id)) { hash = ((hash << 5) - hash) + char.charCodeAt(0); hash |= 0 } return { x: .13 + ((Math.abs(hash) % 700) / 1000), y: .18 + ((Math.abs(hash >> 8) % 560) / 1000), phase: (Math.abs(hash >> 16) % 628) / 100 } }
  function applyRemoteWishes(next) { const unique = new Map(next.map(w => [w.id, w])); remoteWishes = [...unique.values()]; wishes = remoteWishes.slice(); renderLilies() }
  function handleRemoteError(error) { console.error('Firestore lily synchronization failed', error?.code || 'unknown'); remoteWishes = []; wishes = []; renderLilies() }

  const mobileHint = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  let economy = mobileHint, rafId = 0, resizeTimer = 0, slowFrames = 0, lastRendered = 0;
  function resize() {
    W = Math.max(1, innerWidth); H = Math.max(1, innerHeight);
    dpr = economy ? Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(1200000 / (W * H))) : devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); clearSprites(); refResize();
    $('#pads').style.display = 'none'; $('#lilies').style.display = 'none'; renderPads(); renderLilies(); positionCat();
  }

  function field(x, y, t) { const flowX = x + t * .000055, a = Math.sin(y * 4.3 + flowX * 1.7) + Math.cos(flowX * 3.7), b = Math.cos(flowX * 5.1) - Math.sin(y * 3.2); return { x: (a * .55 + b * .22), y: (b * .5 - a * .18) } }
  function paintWater(t) { refWater(t) }
  const refLeaves = [[.05, .10, 38], [.34, .09, 48], [.56, .22, 35], [.94, .33, 45], [.11, .49, 47], [.65, .77, 44], [.06, .88, 35], [.49, .87, 38], [.92, .84, 42], [.39, .36, 31]], refCurrents = Array.from({ length: 260 }, (_, i) => ({ x: (i * 37 % 100) / 100, y: (i * 61 % 100) / 100, l: 12 + (i * 17 % 65), v: 8 + (i * 13 % 24), a: .05 + (i % 16) / 100, p: (i % 628) / 100 })); let refTex = document.createElement('canvas'), refTexCtx = refTex.getContext('2d'), refDensity = 1;
  function refResize() { refTex.width = W + 100; refTex.height = H + 100; const q = () => Math.random(), g = refTexCtx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#16434e'); g.addColorStop(.32, '#285b87'); g.addColorStop(.66, '#102a46'); g.addColorStop(1, '#285b55'); refTexCtx.fillStyle = g; refTexCtx.fillRect(0, 0, refTex.width, refTex.height); const cs = ['#6c93ad', '#386b92', '#17344e', '#52877f', '#254d78', '#527e69', '#83b2b9', '#0d2937', '#315a5e', '#657ea3']; for (let i = 0; i < (economy ? Math.max(2800, Math.min(9000, Math.round(W * H * .017))) : Math.max(8500, Math.round(W * H * .043))); i++) { let x = q() * refTex.width, y = q() * refTex.height, l = 5 + q() * 40; refTexCtx.beginPath(); refTexCtx.moveTo(x, y); refTexCtx.bezierCurveTo(x + l * .35, y - 4, x + l * .65, y + 6, x + l, y + (q() - .5) * 9); refTexCtx.strokeStyle = cs[Math.floor(q() * cs.length)]; refTexCtx.globalAlpha = .08 + q() * .28; refTexCtx.lineWidth = 1 + q() * 5; refTexCtx.lineCap = 'round'; refTexCtx.stroke() } refTexCtx.globalAlpha = 1 }
  function refWater(t) { const strip = economy ? 8 : 3; for (let y = 0; y < H; y += strip) { let dx = Math.sin(y * .035 + t * .0014) * 9 + Math.sin(y * .016 - t * .0008) * 6, dy = Math.sin(y * .026 + t * .001) * 4; ctx.drawImage(refTex, 25 + dx, 25 + y + dy, W, strip + 1, 0, y, W, strip + 1) } for (let i = 0; i < refCurrents.length; i += economy ? 2 : 1) { const s = refCurrents[i]; let x = ((s.x * W + t * .001 * s.v) % (W + 100)) - 50, y = s.y * H + Math.sin(t * .0011 + s.p) * 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + s.l * .35, y - 2, x + s.l * .7, y + 3, x + s.l, y); ctx.strokeStyle = `rgba(193,230,237,${s.a * (.65 + .35 * Math.sin(t * .001 + s.p))})`; ctx.lineWidth = 1.5; ctx.stroke() } }
  function refFloat(x, y, t) { return { x: x * W + Math.sin(t * .00026 + y * 9) * 12, y: y * H + Math.cos(t * .00029 + x * 9) * 6 } }
  function refFlowerSize(f) { return (f.s || 40) * Math.max(.48, Math.min(2.35, Math.sqrt(W * H / (450 * 440)))) * refDensity }
  function refClamp(a, m) { return { x: Math.max(m, Math.min(W - m, a.x)), y: Math.max(m, Math.min(H - m, a.y)) } }
  function refLeaf(p, t) { let a = refFloat(p[0], p[1], t), s = p[2] * Math.max(.48, Math.min(2.35, Math.sqrt(W * H / (450 * 440)))) * (.65 + .35 * refDensity); ctx.save(); a = refClamp(a, s * .85); ctx.translate(a.x, a.y); ctx.rotate(Math.sin(t * .00035 + p[0] * 5) * .18 + p[1] * 2); if (economy) drawSprite('leaf', s, '', false); else paintLeaf(ctx, s); ctx.restore() }
  function paintLeaf(ctx, s) { ctx.beginPath(); ctx.moveTo(-s * .07, 0); ctx.bezierCurveTo(s * .32, -s * .35, s * .5, -s * .62, s * .72, -s * .47); ctx.bezierCurveTo(s * 1.15, -s * .2, s * 1.06, s * .4, s * .64, s * .57); ctx.bezierCurveTo(s * .12, s * .79, -s * .73, s * .63, -s * .96, s * .19); ctx.bezierCurveTo(-s * 1.18, -s * .32, -s * .49, -s * .8, s * .24, -s * .64); ctx.bezierCurveTo(s * .32, -s * .61, s * .12, -s * .23, -s * .07, 0); ctx.closePath(); let g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#93ac83'); g.addColorStop(.42, '#508778'); g.addColorStop(1, '#1f4953'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#b2c5a555'; ctx.lineWidth = 1.3; ctx.stroke(); ctx.clip(); for (let i = 0; i < 8; i++) { let ang = .45 + i * .8; ctx.beginPath(); ctx.moveTo(-s * .07, 0); ctx.quadraticCurveTo(Math.cos(ang) * s * .4, Math.sin(ang) * s * .3, Math.cos(ang) * s, Math.sin(ang) * s * .65); ctx.strokeStyle = '#acc8aa55'; ctx.lineWidth = .8; ctx.stroke() }  }
  function refPos(f, t) { if (drag?.w === f) return { x: f.x * W, y: f.y * H }; return refClamp(refFloat(f.x, f.y, t), refFlowerSize(f) + 3) }
  function refLily(f, t) { let a = refPos(f, t), s = refFlowerSize(f), active = hover && Math.hypot(hover.x - a.x, hover.y - a.y) < s; ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.sin(t * .0004 + f.x) * .08); ctx.scale(active ? 1.07 : 1, active ? 1.07 : 1); const c = colors[f.color] || f.c || colors.pink; if (economy) drawSprite('lily', s, c, !!active); else paintLily(ctx, s, c, active); ctx.restore() }
  function paintLily(ctx, s, c, active) { let h = ctx.createRadialGradient(0, 0, 2, 0, 0, s * (active ? 2.4 : 1.7)); h.addColorStop(0, c + 'aa'); h.addColorStop(.4, c + (active ? '88' : '25')); h.addColorStop(1, c + '00'); ctx.fillStyle = h; ctx.fillRect(-s * 3, -s * 3, s * 6, s * 6); ctx.shadowColor = c; ctx.shadowBlur = active ? 30 : 10; for (let j = 0; j < 3; j++) { let n = j ? 6 : 9; for (let i = 0; i < n; i++) { ctx.save(); ctx.rotate(i * 6.283 / n + j * .48); let l = s * [.96, .72, .45][j], w = s * [.25, .22, .16][j], g = ctx.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, c); g.addColorStop(.45, c); g.addColorStop(1, '#fff8ff'); ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(-w, -l * .34, -w * 1.3, -l * .74, 0, -l); ctx.bezierCurveTo(w, -l * .91, w * 1.25, -l * .48, 0, 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#ffffff33'; ctx.lineWidth = .6; ctx.stroke(); ctx.restore() } } ctx.shadowBlur = 0; ctx.beginPath(); ctx.arc(0, 0, s * .11, 0, 6.283); ctx.fillStyle = '#ffdfa1'; ctx.fill();  }
  // Keep a bounded raster cache of the original artwork, not simplified icons.
  const spriteCache = new Map(); let spriteBytes = 0;
  function clearSprites() { spriteCache.clear(); spriteBytes = 0 }
  function drawSprite(kind, size, color, active) {
    const unit = Math.max(2, Math.round(size / 2) * 2), scale = Math.min(dpr, 1.25), key = `${kind}:${unit}:${color}:${active}:${scale}`;
    let entry = spriteCache.get(key);
    if (!entry) {
      const extent = Math.ceil(unit * (kind === 'lily' ? 2.5 : 1.25) + 34), sprite = document.createElement('canvas');
      sprite.width = sprite.height = Math.ceil(extent * 2 * scale);
      const g = sprite.getContext('2d'); g.setTransform(scale, 0, 0, scale, sprite.width / 2, sprite.height / 2);
      if (kind === 'lily') paintLily(g, unit, color, active); else paintLeaf(g, unit);
      entry = { sprite, extent: sprite.width / scale / 2, bytes: sprite.width * sprite.height * 4 };
      while (spriteCache.size && (spriteCache.size >= 48 || spriteBytes + entry.bytes > 16 * 1024 * 1024)) { const k = spriteCache.keys().next().value; spriteBytes -= spriteCache.get(k).bytes; spriteCache.delete(k) }
      if (entry.bytes <= 16 * 1024 * 1024) { spriteCache.set(key, entry); spriteBytes += entry.bytes }
    } else { spriteCache.delete(key); spriteCache.set(key, entry) }
    const r = entry.extent * size / unit;
    ctx.drawImage(entry.sprite, -r, -r, 2 * r, 2 * r);
  }
  function refHit(p, t) { return [...wishes].reverse().find(f => Math.hypot(refPos(f, t).x - p.x, refPos(f, t).y - p.y) < refFlowerSize(f)) }
  function currentField(x, y, t) { const sx = Math.sin((x * 2.7 + y * 1.9) + t * .00008), sy = Math.cos((y * 3.1 - x * 1.5) - t * .00007); return { x: .000009 * (.7 * sx + .3 * sy), y: .000008 * (.8 * sy - .25 * sx) } }
  function updateCurrent(dt, t) { const v = currentField(.5, .5, t); current.x += (v.x - current.x) * Math.min(1, dt * .001); current.y += (v.y - current.y) * Math.min(1, dt * .001) }
  function renderPads() { const root = $('#pads'); root.innerHTML = ''; pads.forEach((p, i) => { const el = document.createElement('i'); el.className = 'pad'; el.dataset.i = i; el.style.cssText = `--size:${p.s}px;left:${p.x * 100}%;top:${p.y * 100}%;--rot:${p.r}deg`; root.append(el) }) }
  function flowerMarkup() { return Array.from({ length: 16 }, () => '<i class="petal"></i>').join('') }
  function previewLily(canvas, color) { const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height; c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); const s = Math.min(w, h) * .31, halo = c.createRadialGradient(0, 0, 0, 0, 0, s * 1.55); halo.addColorStop(0, color + '99'); halo.addColorStop(1, color + '00'); c.fillStyle = halo; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = color; c.shadowBlur = 13; for (let j = 0; j < 3; j++) { const n = j ? 6 : 9; for (let i = 0; i < n; i++) { c.save(); c.rotate(i * 6.283 / n + j * .48); const l = s * [.96, .72, .45][j], b = s * [.25, .22, .16][j], g = c.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, color); g.addColorStop(.45, color); g.addColorStop(1, '#fff8ff'); c.beginPath(); c.moveTo(0, 2); c.bezierCurveTo(-b, -l * .34, -b * 1.3, -l * .74, 0, -l); c.bezierCurveTo(b, -l * .91, b * 1.25, -l * .48, 0, 2); c.fillStyle = g; c.fill(); c.restore() } } c.shadowBlur = 0; c.beginPath(); c.arc(0, 0, s * .11, 0, 6.283); c.fillStyle = '#ffdfa1'; c.fill(); c.restore() }
  function renderLilies() { const root = $('#lilies'); root.innerHTML = ''; wishes.forEach((w, i) => { if (w.x == null || w.y == null) { const p = stablePosition(w.id, i); w.x = p.x; w.y = p.y; w.phase = w.phase ?? p.phase } w.ax = w.ax ?? w.x; w.ay = w.ay ?? w.y; w.phase = w.phase ?? i * 1.2; w.r = w.r ?? 0; const raft = document.createElement('div'); raft.className = 'flower-raft'; raft.dataset.id = w.id; const flower = document.createElement('button'); flower.className = 'flower'; flower.type = 'button'; flower.dataset.color = w.color; flower.setAttribute('aria-label', `Lily from ${w.name || w.sender || 'Anonymous'}`); flower.style.setProperty('--flower', colors[w.color]); flower.innerHTML = flowerMarkup(); raft.append(flower); root.append(raft); flower.addEventListener('pointerdown', e => startDrag(e, raft, w)); flower.addEventListener('click', () => { if (raft.dataset.moved === '1') { raft.dataset.moved = '0'; return } selectFlower(w) }) }) }
  function updateObjects(dt, t) { pads.forEach((p, i) => { const swayX = Math.sin(t * .00018 + p.phase) * .018, swayY = Math.cos(t * .00014 + p.phase) * .014; p.x = p.ax + swayX; p.y = p.ay + swayY; p.r = (p.r * .92) + Math.sin(t * .00016 + p.phase) * .18; const el = $(`#pads .pad[data-i="${i}"]`); if (el) el.style.cssText = `--size:${p.s}px;left:${p.x * 100}%;top:${p.y * 100}%;--rot:${p.r}deg` }); wishes.forEach(w => { if (w !== drag?.w) { w.x = w.ax + Math.sin(t * .0002 + w.phase) * .014; w.y = w.ay + Math.cos(t * .00016 + w.phase) * .012; w.r = Math.sin(t * .00018 + w.phase) * 3; const raft = $(`.flower-raft[data-id="${w.id}"]`); if (raft) { raft.style.left = w.x * 100 + '%'; raft.style.top = w.y * 100 + '%'; raft.style.transform = `translate(-50%,-50%) rotate(${w.r}deg)` } } }) }
  function startDrag(e, raft, w) { drag = { raft, w, startX: e.clientX, startY: e.clientY, moved: false }; raft.classList.add('dragging'); raft.setPointerCapture(e.pointerId); raft.addEventListener('pointermove', dragMove); raft.addEventListener('pointerup', endDrag, { once: true }) } function dragMove(e) { if (!drag) return; const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY; if (Math.hypot(dx, dy) > 7) drag.moved = true; if (!drag.moved) return; const rect = pond.getBoundingClientRect(); drag.w.x = Math.max(.065, Math.min(.935, (e.clientX - rect.left) / rect.width)); drag.w.y = Math.max(.13, Math.min(.85, (e.clientY - rect.top) / rect.height)); drag.raft.style.left = drag.w.x * 100 + '%'; drag.raft.style.top = drag.w.y * 100 + '%'; drag.raft.dataset.moved = '1'; if (performance.now() - lastRipple > 100) { ripple(e.clientX, e.clientY, .55); lastRipple = performance.now() } } function endDrag() { if (!drag) return; drag.w.ax = drag.w.x; drag.w.ay = drag.w.y; drag.raft.classList.remove('dragging'); drag = null }
  function ripple(x, y, power = 1) { const r = document.createElement('i'); r.className = 'ripples'; r.style.cssText = `left:${x}px;top:${y}px;--power:${power}`; $('#ripples').append(r); setTimeout(() => r.remove(), 1900) }
  function setFace(dx, dy) { cat.face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'back' : 'front'); $('#cat').className = 'cat face-' + cat.face }
  function positionCat() { }
  function positionLabel() { }
  function commandCat(x, y, callback) { cat.target = { x: Math.max(.08, Math.min(.92, x)), y: Math.max(.12, Math.min(.84, y)), callback }; cat.state = 'travelling'; cat.phase = 0; setFace(cat.target.x - cat.x, cat.target.y - cat.y); meow() }
  function updateCat(dt, t) { const el = $('#cat'); if (cat.state === 'travelling' && cat.target) { const dx = cat.target.x - cat.x, dy = cat.target.y - cat.y, d = Math.hypot(dx, dy); if (d < .012) { cat.x = cat.target.x; cat.y = cat.target.y; cat.state = 'idle'; el.classList.remove('hopping'); ripple(cat.x * W, cat.y * H, 1.4); splash(); cat.target.callback?.() } else { cat.phase += dt * .012; const hop = Math.max(0, Math.sin(cat.phase)) * 13; el.style.setProperty('--hop', -hop + 'px'); el.classList.add('hopping'); cat.x += dx / d * .00048 * dt; cat.y += dy / d * .00048 * dt; positionCat() } } else { el.style.setProperty('--hop', '0px') } if (t > cat.blinkAt) { el.querySelectorAll('.eye').forEach(x => x.classList.add('blink')); setTimeout(() => el.querySelectorAll('.eye').forEach(x => x.classList.remove('blink')), 130); cat.blinkAt = t + 3200 + Math.random() * 3000 } positionLabel() }
  function commandCat(x, y, callback) { cat.speed = cat.speed || 1; cat.onArrive = callback; moveSubramani(cat, W, H, x * W, y * H); if (Math.hypot((cat.tx - cat.x) * W, (cat.ty - cat.y) * H) > 2) meow() }
  function updateCat(dt, t) { updateSubramani(cat, W, H, dt, (x, y) => { ripple(x, y, .55); splash() }, () => { const cb = cat.onArrive; cat.onArrive = null; cb?.() }) }
  function drawCat(t) { catCtx.clearRect(0, 0, W, H); drawSubramani(catCtx, cat, W, H, t); drawSubramaniLabel(catCtx, cat, W, H, t, hover) }
  function referenceFrame(t, dt) { refDensity += (Math.min(1, Math.sqrt(4 / Math.max(4, wishes.length))) - refDensity) * (1 - Math.exp(-dt / 500)); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); refWater(t); for (const p of refLeaves) refLeaf(p, t); for (const f of wishes) { if (!drag || drag.w !== f) refLily(f, t) } for (let remaining = dt; remaining > 0 && cat.moving; remaining -= 16.67) updateCat(Math.min(remaining, 16.67), t); drawSubramani(ctx, cat, W, H, t); drawSubramaniLabel(ctx, cat, W, H, t, hover) }
  function loop(t) {
    rafId = 0;
    if (document.hidden) return;
    const interval = economy ? 1000 / 30 : 0;
    if (!lastRendered || t - lastRendered >= interval - 1) {
      const elapsed = lastRendered ? t - lastRendered : 16.67;
      const dt = Math.min(100, elapsed); lastRendered = t; frame++;
      const start = performance.now(); referenceFrame(t, dt);
      const cost = performance.now() - start;
      if (!economy) {
        slowFrames = (cost > 24 || elapsed > 40) ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames >= 45) { economy = true; resize(); slowFrames = 0 }
      }
    }
    rafId = requestAnimationFrame(loop);
  }
  function resumeLoop() { if (!document.hidden && !rafId) { lastRendered = 0; rafId = requestAnimationFrame(loop) } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (rafId) cancelAnimationFrame(rafId); rafId = 0; lastRendered = 0 } else resumeLoop() });
  function meow() { const now = performance.now(); if (now - lastMeow < 120) return; lastMeow = now; try { meowAudio.currentTime = 0 } catch { } meowAudio.play().catch(() => { }) } function splash() { /* Optional sound asset is not present in this project. */ }
  function selectFlower(w) { const a = refPos(w, performance.now()); openWish(w); commandCat(a.x / W, a.y / H) }
  function cornerArt(kind, where) { const read = kind === 'read', color = read ? '#465b91' : '#bd657f', pale = read ? '#9caace' : '#e9b1b6', green = read ? '#6c8270' : '#758b53'; const leaf = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 Q-10 -8 0 -22 Q10 -9 0 0" fill="${green}" opacity=".86"/><path d="M0 -2V-18" stroke="#e2e2ba" stroke-width=".6"/></g>`; const bloom = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${Array.from({ length: read ? 5 : 6 }, (_, i) => `<g transform="rotate(${i * 360 / (read ? 5 : 6)})"><path d="M0 0 C-8 -6 -9 -17 -1 -21 C6 -19 9 -9 0 0Z" fill="${pale}" stroke="${color}" stroke-width=".7"/><path d="M0 -2Q-2 -10 -1 -17" stroke="${color}" stroke-width=".6" fill="none"/></g>`).join('')}<circle r="3" fill="#c6a45e"/></g>`; return `<svg class="corner-art ${where}" viewBox="0 0 120 80" aria-hidden="true"><path d="M8 74C16 34 46 14 111 8M18 50Q43 56 66 28" fill="none" stroke="${green}" stroke-width="1.2"/>${leaf(22, 44, -40)}${leaf(38, 30, 50)}${leaf(65, 19, -55)}${leaf(81, 13, 48)}${bloom(15, 57, .65)}${bloom(51, 23, .76)}${read ? '<path d="M85 29q15 -16 22 1q-14 12 -22 -1" fill="none" stroke="#a6a56d" stroke-width=".8"/>' : bloom(96, 10, .46)}</svg>` }
  function dedicationInfo(raw) { try { const u = new URL(raw); if (!['http:', 'https:'].includes(u.protocol)) return null; const host = u.hostname.toLowerCase().replace(/^www\./, ''); const yt = host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com'), sp = host === 'spotify.com' || host.endsWith('.spotify.com'); return { href: u.href, host, title: yt ? 'Watch on YouTube' : sp ? 'Listen on Spotify' : 'Visit link', type: yt ? 'video' : sp ? 'music' : 'link' } } catch { return null } }
  function setStatus(message) { const form = $('#wishForm'); if (form) form.dataset.status = message || '' }
  function openWish(w) { const content = $('#messageContent'); content.innerHTML = `<div class="reading-decoration-top" aria-hidden="true">${cornerArt('read', 'top')}</div><div class="reading-content"><h2 class="reading-name"></h2><p class="reading-message"></p><a class="dedication reading-link" hidden target="_blank" rel="noopener noreferrer"><span class="dedication-icon" aria-hidden="true"></span><span class="dedication-text"><strong></strong><small></small></span><span class="dedication-arrow" aria-hidden="true">↗</span></a></div><div class="reading-decoration-bottom" aria-hidden="true">${cornerArt('read', 'bottom')}</div>`; const h = content.querySelector('.reading-name'), p = content.querySelector('.reading-message'), a = content.querySelector('.reading-link'); if (w.private || w.isPrivate) { h.remove(); p.textContent = 'This lily holds a private wish, just for Kanika.' } else { h.textContent = w.name || w.sender || 'Anonymous'; p.textContent = w.message || ''; const info = dedicationInfo(w.dedicationUrl || w.url); if (info) { a.href = info.href; a.querySelector('strong').textContent = info.title; a.querySelector('small').textContent = info.host; a.querySelector('.dedication-icon').innerHTML = info.type === 'video' ? '<svg viewBox="0 0 24 24"><path d="M8 5L19 12 8 19Z" fill="currentColor"/></svg>' : info.type === 'music' ? '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13M9 8l11-2" fill="none" stroke="currentColor" stroke-width="1.7"/><ellipse cx="6" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="16" rx="3" ry="2.5" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 14l4-4M8 16l-1 1a4 4 0 01-6-6l5-5a4 4 0 016 0M16 8l1-1a4 4 0 016 6l-5 5a4 4 0 01-6 0" transform="translate(1 0) scale(.92)"/></svg>'; a.hidden = false } } $('#messageModal').classList.add('active') }
  function esc(s) { return String(s).replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c])) } function safe(s) { try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : '#' } catch { return '#' } } function linkLabel(s) { return /spotify/i.test(s) ? 'Listen on Spotify' : /youtu/i.test(s) ? 'Watch on YouTube' : 'Open dedication' } function open(id) { $(id).classList.add('active') } function close(id) { $(id).classList.remove('active') }
  function preview(color) { previewLily($('#previewLily'), colors[color]) }
  $('#previewLily').setAttribute('data-color', 'pink'); preview('pink'); document.querySelectorAll('[data-corner]').forEach(slot => { const [kind, where] = slot.dataset.corner.split('-'); slot.innerHTML = cornerArt(kind, where) }); $('#cat')?.remove(); $('#farewellCat .cat')?.remove(); $('#lilies').addEventListener('click', e => { const raft = e.target.closest('.flower-raft'); if (!raft || raft.dataset.moved === '1') return; const w = wishes.find(x => x.id === raft.dataset.id); if (w) selectFlower(w) });
  $('#wishForm').addEventListener('submit', async e => { e.preventDefault(); const submit = $('#wishForm .submit'), message = $('#message').value.trim(), rawUrl = $('#url').value.trim(), dedicationUrl = rawUrl ? safe(rawUrl) : '', isPrivate = $('#private').checked; if (!message && !rawUrl) { $('#message').focus(); return } if (rawUrl && !dedicationUrl || dedicationUrl === '#') { setStatus('Please enter a valid HTTP or HTTPS link.'); $('#url').focus(); return } submit.disabled = true; try { const saved = await saveWish({ name: $('#sender').value.trim() || 'Anonymous', message, dedicationUrl, color: selectedColor }, isPrivate); applyRemoteWishes([...remoteWishes.filter(w => w.id !== saved.id), saved]); close('#postcard'); const p = refPos(saved, performance.now()); ripple(p.x, p.y, 1.8); setStatus(''); open('#wishSuccess'); $('#collectSurprise').focus({ preventScroll: true }) } catch (error) { console.error('Wish submission failed', error); setStatus('Your wish could not be saved. Please try again.') } finally { submit.disabled = false } });
  function dismissWishSuccess() { close('#wishSuccess'); $('#leaveButton').focus({ preventScroll: true }) }
  $('#surpriseClose').addEventListener('click', dismissWishSuccess);
  $('#dismissSurprise').addEventListener('click', dismissWishSuccess);
  $('#collectSurprise').addEventListener('click', () => { close('#wishSuccess'); $('#exitButton').click() });
  $('#wishSuccess').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); dismissWishSuccess() } });
  $$('.swatch').forEach(b => b.addEventListener('click', () => { $$('.swatch').forEach(x => x.classList.remove('selected')); b.classList.add('selected'); selectedColor = b.dataset.color; preview(selectedColor) })); $('#leaveButton').addEventListener('click', () => { startMusic(); open('#postcard') }); $('#soundToggle').addEventListener('click', () => setSoundEnabled(!soundOn)); document.addEventListener('pointerdown', e => { if (!e.target?.closest?.('#soundToggle')) startMusic() }, { passive: true, capture: true }); document.addEventListener('keydown', e => { if (!e.target?.closest?.('#soundToggle')) startMusic() }, { passive: true });
  $$('.close,.reading-close').forEach(b => b.addEventListener('click', () => { close('#' + b.dataset.close); if (b.dataset.close === 'welcome') { pond.classList.remove('welcome-pending'); startMusic(); $('#leaveButton').focus({ preventScroll: true }) } })); $('#soundToggle').textContent = soundOn ? '♪ Sound on' : '♪ Sound off'; $('#soundToggle').setAttribute('aria-pressed', String(soundOn));
  function catHit(x, y) { const k = Math.max(.85, Math.min(1.84, Math.min(W, H) / 520 * 1.6)); return Math.hypot(x - cat.x * W, y - cat.y * H) < 55 * k }
  pond.addEventListener('pointermove', e => { hover = { x: e.clientX, y: e.clientY }; if (e.target.closest('.flower-raft,.control,.leave-button,.overlay')) return; if (performance.now() - lastRipple > 135) { ripple(e.clientX, e.clientY, .45); lastRipple = performance.now() } }); pond.addEventListener('pointerleave', () => { hover = null }); pond.addEventListener('pointerdown', e => { if (e.target.closest('.flower-raft,.control,.leave-button,.overlay')) return; if (catHit(e.clientX, e.clientY)) { meow(); return } ripple(e.clientX, e.clientY, 1.25); commandCat(e.clientX / W, e.clientY / H) });
  function refPoint(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  canvas.onpointerdown = e => { e.stopPropagation(); const p = refPoint(e), now = performance.now(); if (catHit(p.x, p.y)) { cat.blinkUntil = now + 180; meow(); return } const f = refHit(p, now); if (f) { drag = { w: f, startX: p.x, startY: p.y, moved: false, offset: { x: 0, y: 0 } }; f.x = refPos(f, now).x / W; f.y = refPos(f, now).y / H; canvas.setPointerCapture(e.pointerId) } else { ripple(p.x, p.y, 1.25); commandCat(p.x / W, p.y / H) } };
  canvas.onpointermove = e => { e.stopPropagation(); const p = refPoint(e), now = performance.now(); hover = p; if (drag) { if (Math.hypot(p.x - drag.startX, p.y - drag.startY) > 7) drag.moved = true; drag.w.x = Math.max(.08, Math.min(.92, p.x / W)); drag.w.y = Math.max(.1, Math.min(.84, p.y / H)); if (now - lastRipple > 100) { ripple(p.x, p.y, .45); lastRipple = now } } else if (now - lastRipple > 135) { ripple(p.x, p.y, .45); lastRipple = now } };
  function releaseRef(e) { e.stopPropagation(); if (!drag) return; const f = drag.w; if (!drag.moved) { drag = null; selectFlower(f); return } drag = null }
  canvas.onpointerup = releaseRef; canvas.onpointercancel = releaseRef; canvas.onpointerleave = () => { hover = null };
  function resetFarewell() { close('#farewell'); close('#goodbyeScreen'); $('#goodbyeScreen').hidden = true; $('#fortuneWrap').hidden = true; $('#gift').hidden = true; $('#gift').classList.remove('open'); $('#leaveButton').hidden = false; cat.speed = 1; cat.onArrive = null; cat.moving = false; cat.tx = cat.x; cat.ty = cat.y; $('#farewell .farewell-title').style.visibility = 'hidden'; drag = null; hover = null }
  $('#exitButton').addEventListener('click', () => { close('#messageModal'); close('#goodbyeScreen'); $('#goodbyeScreen').hidden = true; $('#fortuneWrap').hidden = true; $('#gift').hidden = true; $('#gift').classList.remove('open'); $('#leaveButton').hidden = true; $('#farewell .farewell-title').textContent = 'Subramani has something for you.'; $('#farewell .farewell-title').style.visibility = 'hidden'; open('#farewell'); cat.speed = 2.5; commandCat(.5, .53, () => { cat.face = 'front'; cat.speed = 1; $('#farewell .farewell-title').style.visibility = 'visible'; setTimeout(() => $('#gift').hidden = false, 180) }) }); $('#gift').addEventListener('click', () => { const g = $('#gift'); if (g.classList.contains('open')) return; g.classList.add('open'); fortune = nextFortune(); setTimeout(() => { g.hidden = true; $('#farewell .farewell-title').style.visibility = 'hidden'; $('#fortuneText').textContent = fortune; $('#fortuneText').classList.toggle('long', fortune.length > 90); $('#fortuneWrap').hidden = false }, 650) }); $('#returnPond').addEventListener('click', resetFarewell); $('#goodbye').addEventListener('click', () => { $('#farewell').classList.remove('active'); $('#goodbyeScreen').hidden = false }); $('#comeBack').addEventListener('click', resetFarewell);
  function fortuneCatSvg() { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 145"><ellipse cx="125" cy="127" rx="49" ry="6" fill="#8ba69a" opacity=".16"/><g transform="translate(125 77) scale(1.55)" fill="#11172f"><path d="M0 12C-29 15-28-8-18-19" stroke="#11172f" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cy="1" rx="15" ry="20"/><ellipse cx="-9" cy="19" rx="6" ry="8"/><ellipse cx="9" cy="19" rx="6" ry="8"/><ellipse cy="-17" rx="17" ry="14"/><path d="M-5-25L-14-38L-17-16Z M5-25L14-38L17-16Z"/><ellipse cx="-7" cy="-17" rx="3.5" ry="4.3" fill="#e6d9ad"/><ellipse cx="7" cy="-17" rx="3.5" ry="4.3" fill="#e6d9ad"/><circle cx="-7" cy="-17" r="1.4"/><circle cx="7" cy="-17" r="1.4"/><ellipse cy="-10" rx="2" ry="1.5" fill="#ca96a0"/><rect x="-14" y="1" width="28" height="19" rx="1" fill="#f8e8c8" stroke="#b5a17a" stroke-width=".7"/><path d="M-13 2L0 12L13 2 M-13 19L-5 9 M13 19L5 9" fill="none" stroke="#b5a17a" stroke-width=".8"/><ellipse cx="-13" cy="11" rx="4" ry="6"/><ellipse cx="13" cy="11" rx="4" ry="6"/></g></svg>` }
  function downloadFortune() {
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = 960;
    x.font = '400 44px Georgia, "Cormorant Garamond", serif';
    const words = fortune.split(' '), lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (x.measureText(test).width > 740 && line) { lines.push(line); line = word } else line = test;
    }
    if (line) lines.push(line);
    const textStartY = 505, lineHeight = 66, lastLineY = textStartY + (lines.length - 1) * lineHeight;
    const sigY = Math.max(660, lastLineY + 115), H = sigY + 88;
    c.width = W; c.height = H;
    x.fillStyle = '#F4EEDF'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#AEBCA6'; x.lineWidth = 2;
    if (typeof x.roundRect === 'function') { x.beginPath(); x.roundRect(28, 28, W - 56, H - 56, 8); x.stroke() } else x.strokeRect(28, 28, W - 56, H - 56);
    const img = new Image();
    img.onload = () => {
      const cx = W / 2, heading = 'A LITTLE SOMETHING FOR 2027', track = 4;
      x.fillStyle = '#6E826A'; x.font = '500 24px "DM Sans", sans-serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      const chars = [...heading], trackedW = chars.reduce((s, ch) => s + x.measureText(ch).width, 0) + track * (chars.length - 1);
      let hx = cx - trackedW / 2;
      for (const ch of chars) { x.fillText(ch, hx, 102); hx += x.measureText(ch).width + track }
      x.drawImage(img, (W - 430) / 2, 134, 430, 249);
      x.strokeStyle = '#B2BFA9'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(cx - 140, 412); x.lineTo(cx - 16, 412); x.moveTo(cx + 16, 412); x.lineTo(cx + 140, 412); x.stroke();
      x.save(); x.translate(cx, 412); x.rotate(Math.PI / 4); x.fillStyle = '#8FA288'; x.fillRect(-5, -5, 10, 10); x.restore();
      x.fillStyle = '#344F3D'; x.textAlign = 'center'; x.font = '400 44px Georgia, "Cormorant Garamond", serif';
      lines.forEach((ln, i) => x.fillText(ln, cx, textStartY + i * lineHeight));
      x.textAlign = 'right'; x.font = 'italic 400 31px Georgia, "Cormorant Garamond", serif'; x.fillStyle = '#52694F';
      x.fillText('With love, Subramani', W - 88, sigY);
      c.toBlob(blob => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.download = 'kanikas-2027-fortune.png'; a.href = url; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500) }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fortuneCatSvg());
  } $('#downloadFortune').addEventListener('click', downloadFortune);
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150) });
  resize(); resumeLoop();
  loadCloud().then(async cloud => { await cloud.ensureAnonymousVisitor(); cloud.subscribeToLilies(applyRemoteWishes, handleRemoteError) }).catch(error => { console.error('Anonymous Firebase authentication failed', error?.code || 'unknown'); handleRemoteError(error) });
  function steerObjects(dt) { pads.forEach(p => { if (p.x < .1) p.x += .000035 * dt; if (p.x > .9) p.x -= .000035 * dt; if (p.y < .1) p.y += .00003 * dt; if (p.y > .9) p.y -= .00003 * dt }); wishes.forEach(w => { if (w === drag?.w) return; if (w.x < .11) w.x += .00004 * dt; if (w.x > .89) w.x -= .00004 * dt; if (w.y < .16) w.y += .000035 * dt; if (w.y > .83) w.y -= .000035 * dt }) }
})();
