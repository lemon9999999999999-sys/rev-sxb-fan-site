(function () {
  var cv = document.getElementById('pong'), ctx = cv.getContext('2d');
  var W = cv.width, H = cv.height, LIME = '#d7ff3d', WIN = 7;
  var PW = 14, PH = 100;
  var me, ai, ball, sc, state = 'idle', trail = [], keys = {}, target = null;
  var scoreEl = document.getElementById('score');

  function reset(dir) {
    var a = (Math.random() - .5) * .8;
    ball = { x: W / 2, y: H / 2, vx: 6.2 * (dir || 1), vy: 6.2 * Math.sin(a), r: 11 };
    trail = [];
  }
  function fresh() {
    me = { x: W - 34, y: H / 2 - PH / 2 };
    ai = { x: 20, y: H / 2 - PH / 2 };
    sc = [0, 0]; reset(1); showScore();
  }
  function showScore() { scoreEl.textContent = sc[1] + ' : ' + sc[0]; }
  function clamp(v) { return Math.max(0, Math.min(H - PH, v)); }

  function pointer(e) {
    var r = cv.getBoundingClientRect();
    target = (e.clientY - r.top) * (H / r.height) - PH / 2;
    if (state === 'idle') state = 'play';
    e.preventDefault();
  }
  cv.addEventListener('pointermove', pointer);
  cv.addEventListener('pointerdown', function (e) {
    pointer(e);
    if (state === 'over') { fresh(); state = 'play'; }
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      keys[e.key] = true; target = null;
      if (state === 'idle') state = 'play';
      if (document.activeElement === document.body) e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) { keys[e.key] = false; });

  function bounce(p, dir) {
    var rel = (ball.y - (p.y + PH / 2)) / (PH / 2);
    var sp = Math.min(Math.hypot(ball.vx, ball.vy) * 1.06, 15);
    var ang = rel * 0.9;
    ball.vx = Math.cos(ang) * sp * dir;
    ball.vy = Math.sin(ang) * sp;
  }

  function update() {
    if (keys.ArrowUp) me.y -= 9;
    if (keys.ArrowDown) me.y += 9;
    if (target !== null) me.y += (target - me.y) * 0.35;
    me.y = clamp(me.y);

    var aim = ball.vx < 0 ? ball.y - PH / 2 : H / 2 - PH / 2;
    ai.y = clamp(ai.y + Math.max(-5.4, Math.min(5.4, (aim - ai.y) * 0.12)));

    ball.x += ball.vx; ball.y += ball.vy;
    trail.push({ x: ball.x, y: ball.y }); if (trail.length > 14) trail.shift();
    if (ball.y < ball.r || ball.y > H - ball.r) { ball.vy *= -1; ball.y = Math.max(ball.r, Math.min(H - ball.r, ball.y)); }

    if (ball.vx > 0 && ball.x + ball.r > me.x && ball.x < me.x + PW && ball.y > me.y - 4 && ball.y < me.y + PH + 4) { ball.x = me.x - ball.r; bounce(me, -1); }
    if (ball.vx < 0 && ball.x - ball.r < ai.x + PW && ball.x > ai.x && ball.y > ai.y - 4 && ball.y < ai.y + PH + 4) { ball.x = ai.x + PW + ball.r; bounce(ai, 1); }

    if (ball.x < -20) { sc[0]++; point(-1); }
    if (ball.x > W + 20) { sc[1]++; point(1); }
  }
  function point(dir) {
    showScore();
    if (sc[0] >= WIN || sc[1] >= WIN) { state = 'over'; return; }
    reset(dir);
  }

  function draw() {
    ctx.fillStyle = '#08080c'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(244,244,238,.14)'; ctx.lineWidth = 3; ctx.setLineDash([14, 16]);
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
    trail.forEach(function (t, i) {
      ctx.fillStyle = 'rgba(215,255,61,' + (i / trail.length) * 0.35 + ')';
      ctx.beginPath(); ctx.arc(t.x, t.y, ball.r * (i / trail.length), 0, 7); ctx.fill();
    });
    ctx.fillStyle = '#f4f4ee';
    rr(ai.x, ai.y, PW, PH); rr(me.x, me.y, PW, PH);
    ctx.fillStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;

    if (state !== 'play') {
      ctx.fillStyle = 'rgba(8,8,12,.72)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = LIME; ctx.textAlign = 'center';
      ctx.font = '400 78px Lalezar, sans-serif';
      var msg = state === 'idle' ? 'جاهز؟' : (sc[0] >= WIN ? 'فزت!' : 'فاز بونق');
      ctx.fillText(msg, W / 2, H / 2 - 4);
      ctx.fillStyle = '#9b9ba8'; ctx.font = '500 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(state === 'idle' ? 'حرّك المؤشر أو المس الشاشة للبدء' : 'المس الشاشة لإعادة اللعب', W / 2, H / 2 + 46);
    }
  }
  function rr(x, y, w, h) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 7); else ctx.rect(x, y, w, h);
    ctx.fill();
  }

  var visible = true;
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
  var last = 0, acc = 0;
  function loop(t) {
    var dt = Math.min(t - last, 50); last = t; acc += dt;
    while (acc >= 16.67) { if (state === 'play' && visible) update(); acc -= 16.67; }
    if (visible) draw();
    requestAnimationFrame(loop);
  }
  fresh(); requestAnimationFrame(loop);
})();
