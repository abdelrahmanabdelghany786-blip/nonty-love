
const $ = s => document.querySelector(s);

// Intro: reveal the site
$('#open').onclick = () => {
  $('#intro').classList.add('gone');
  $('#song').play().catch(() => {}); // the song starts with the surprise
  document.body.classList.remove('locked');
  scrollTo(0, 0);
  burst(innerWidth / 2, innerHeight / 2, 120);
};

// Show where the photo goes if it is missing
document.querySelectorAll('.photo').forEach(img => {
  const fail = () => {
    const note = document.createElement('div');
    note.className = 'missing';
    note.textContent = 'Missing photo: ' + img.getAttribute('src');
    img.replaceWith(note);
  };
  img.onerror = fail;
  if (img.complete && !img.naturalWidth) fail();
});

// Story: word-by-word typing (whole words keep Arabic letters joined)
let queue = 0;
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const p = e.target, start = Math.max(queue, Date.now());
  queue = start + p.children.length * 130;
  setTimeout(() => p.classList.add('on'), start - Date.now());
  seen.unobserve(p);
}), { threshold: .6 });
document.querySelectorAll('.type').forEach(p => {
  p.innerHTML = p.textContent.split(' ')
    .map((w, i) => `<span style="transition-delay:${i * .13}s">${w}</span>`).join(' ');
  seen.observe(p);
});

// Music player: starts with the surprise; the button pauses and resumes
const song = $('#song'), play = $('#play'), seek = $('#seek');
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const missingSong = () => $('#err').textContent = 'Couldn’t play the song. Put sahby.mp3 next to index.html.';
play.onclick = () => song.paused ? song.play().catch(missingSong) : song.pause();
song.onerror = missingSong;
const state = () => {
  $('.music').classList.toggle('playing', !song.paused);
  play.textContent = song.paused ? '▶' : '❚❚';
  play.ariaLabel = song.paused ? 'Play' : 'Pause';
};
song.onplay = song.onpause = state;
song.ontimeupdate = () => {
  if (song.duration) seek.value = song.currentTime / song.duration * 100;
  $('#time').textContent = clock(song.currentTime);
};
seek.oninput = () => { if (song.duration) song.currentTime = seek.value / 100 * song.duration; };

// Golden dust, confetti and fireworks
const dust = $('#dust'), fx = $('#fx'), d = dust.getContext('2d'), f = fx.getContext('2d');
const size = () => [dust, fx].forEach(c => { c.width = innerWidth; c.height = innerHeight; });
size(); addEventListener('resize', size);
const motes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .4, v: Math.random() * .0007 + .0002 }));
let bits = [];
function burst(x, y, n) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, s = Math.random() * 9 + 2;
    bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, life: 90 + Math.random() * 50,
      c: ['#ffe9a8', '#d9b45a', '#fff', '#79bde8'][i % 4] });
  }
}
(function frame() {
  d.clearRect(0, 0, dust.width, dust.height);
  d.fillStyle = '#e7c473aa';
  motes.forEach(m => {
    m.y = (m.y - m.v + 1) % 1;
    d.beginPath(); d.arc(m.x * dust.width, m.y * dust.height, m.r, 0, 7); d.fill();
  });
  f.clearRect(0, 0, fx.width, fx.height);
  bits = bits.filter(b => b.life-- > 0);
  bits.forEach(b => {
    b.vy += .12; b.vx *= .98; b.x += b.vx; b.y += b.vy;
    f.fillStyle = b.c; f.fillRect(b.x, b.y, 6, 4 + (b.life % 6));
  });
  requestAnimationFrame(frame);
})();

const fireworks = n => {
  for (let i = 0; i < n; i++)
    setTimeout(() => burst(Math.random() * innerWidth, Math.random() * innerHeight * .6, 90), i * 350);
};
$('#party').onclick = () => fireworks(8);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { fireworks(3); o.disconnect(); } }, { threshold: .5 }).observe($('.party'));

// Birthday card
$('#card').onclick = e => {
  const open = $('.letter').classList.toggle('open');
  e.target.setAttribute('aria-expanded', open);
  e.target.textContent = open ? '💌 اقفل الكارت' : '💌 افتح الكارت';
  if (open) burst(innerWidth / 2, innerHeight / 2, 100);
};
