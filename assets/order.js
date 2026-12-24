// 注文フォーム：入力 → 確認 → Stripeの支払い画面へ
(function () {
  const K = window.KIT;
  const $ = id => document.getElementById(id);
  const form = $('order-form');
  const confirmBox = $('confirm');
  const STORE = 'kit-order-draft';
  const HIRA = /^[ぁ-ゖー]+$/;
  const KANA = /^[ぁ-ゖァ-ヺー]+$/;
  const labelOf = key => (K.SPOTS.find(s => s.key === key) || {}).label || key;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  // ほかの通販サイト（BOOTHなど）で買った人の引き換え：?redeem=booth のとき、支払いのかわりに注文番号とメールを入れる
  const RD_KEY = new URLSearchParams(location.search).get('redeem') || '';
  const RD = (K.REDEEM || {})[RD_KEY] || null;
  const rdNo = () => {
    const v = $('redeem-no').value.trim().replace(/[Ａ-Ｚａ-ｚ０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[#＃\s]/g, '');
    return RD && RD.code ? v.toUpperCase().replace(/[ー－―‐]/g, '-') : v;  // 3回分セットのコードは 英字も使う
  };
  const RD_RE = new RegExp((RD && RD.re) || '^[0-9]{5,12}$');
  const rdEmail = () => $('redeem-email').value.trim();

  // ── お話 ──
  K.STORIES.forEach(s => {
    const open = K.inSeason(s.occasions);
    const soon = (K.SEASONS[s.occasions[0]] || {}).soon || '';
    const el = document.createElement('label');
    el.className = 'story-opt';
    el.innerHTML = `<input type="radio" name="story" value="${esc(s.key)}"${open ? '' : ' disabled'}>`
      + `<span><img src="img/stories/${esc(s.key)}.webp" alt="" loading="lazy"><b>${K.rubyOf(s)}</b>`
      + `<small>${open ? esc(s.host) : esc(soon) + '販売'}</small></span>`;
    $('story-list').appendChild(el);
  });
  const story = () => (form.querySelector('input[name="story"]:checked') || {}).value || '';
  const occasion = () => (form.querySelector('input[name="occasion"]:checked') || {}).value || '';

  $('story-change').addEventListener('click', () => {
    $('story-list').classList.remove('is-picked');
    $('story-hint').textContent = 'どのお話で遊びますか。';
    $('story-hint').hidden = false;
    $('story-change').hidden = true;
  });

  // ── 選んだお話の「ひと目で分かる」まとめ（2026-12-23）：年齢・遊ぶ時間・刷る枚数・届くまで・手紙の見本 ──
  // 引き換え（支払い済み）の人には出さない。前に開いた古い config.js が残っている人にも出さない（注文は止めない）
  const sheets = () => (document.getElementById('kd-on').checked && !document.getElementById('kd-box').hidden ? 9 : K.SHEETS);
  function refreshSum() {
    try {
      const s = !RD && K.sampleLink && K.storyOf(story());
      let box = $('story-sum');
      if (!s) { if (box) box.remove(); return; }
      if (!box) {
        box = document.createElement('div');
        box.id = 'story-sum';
        box.className = 'story-sum';
        $('story-change').before(box);
      }
      box.innerHTML = K.sampleLink(s) + '<dl>'
        + [['年齢', K.AGE_LABEL], ['遊ぶ時間', K.PLAY_TIME], ['印刷', `A4で${sheets()}枚`], ['届くまで', K.ARRIVE]]
          .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>';
      if (getComputedStyle(box).display !== 'grid') box.remove();  // 古い style.css が残っているときは、形がくずれるので出さない
    } catch (err) { /* まとめが出せなくても、注文は止めない */ }
  }

  // ── いつ遊ぶか（お話で選べるものが変わる） ──
  function refreshOccasions() {
    const st = K.storyOf(story());
    const prev = occasion();
    const list = st ? st.occasions : ['birthday', 'everyday'];
    $('occasion-list').innerHTML = list.map(o =>
      `<label><input type="radio" name="occasion" value="${o}"><span>${esc(K.OCCASIONS[o].label)}</span></label>`).join('');
    const keep = form.querySelector(`input[name="occasion"][value="${prev}"]`);
    const pick = keep || (list.length === 1 ? form.querySelector('input[name="occasion"]') : null);
    if (pick) pick.checked = true;
    refreshOccasionNote();
  }
  function refreshOccasionNote() {
    const o = occasion();
    $('occasion-hint').textContent = o ? K.OCCASIONS[o].note : 'おたんじょうび用は、手紙にお祝いの言葉が入ります。';
    refreshBirthday();
  }

  // ── 名前（1〜4人。お正月など names_max のある用途はその人数まで） ──
  const namesMax = () => ((K.OCCASIONS[occasion()] || {}).names_max || K.NAMES_MAX);
  function nameRow(v = {}) {
    const row = document.createElement('div');
    row.className = 'name-row';
    row.innerHTML = `<input type="text" class="kid-name" inputmode="kana" autocomplete="off" placeholder="ゆうき" maxlength="16" aria-label="お子さまの名前">`
      + `<div class="seg seg-sm" role="radiogroup" aria-label="呼び方">`
      + ['くん', 'ちゃん', ''].map(s => `<label><input type="radio" value="${s}"><span>${s || 'なし'}</span></label>`).join('')
      + `</div><button type="button" class="name-del" aria-label="この名前を消す">×</button>`;
    const uid = 'suf' + Math.random().toString(36).slice(2, 8);
    row.querySelectorAll('input[type="radio"]').forEach(r => { r.name = uid; });
    row.querySelector('.kid-name').value = v.name || '';
    (row.querySelector(`input[type="radio"][value="${v.suffix === undefined ? 'くん' : v.suffix}"]`) || row.querySelector('input[type="radio"]')).checked = true;
    row.querySelector('.kid-name').addEventListener('blur', e => { e.target.value = toHira(e.target.value.trim().replace(/\s/g, '')); });
    row.querySelector('.name-del').addEventListener('click', () => { row.remove(); refreshNames(); });
    $('name-rows').appendChild(row);
    refreshNames();
    return row;
  }
  const names = () => Array.from(document.querySelectorAll('.name-row')).map(r => ({
    name: toHira(r.querySelector('.kid-name').value.trim().replace(/\s/g, '')),
    suffix: (r.querySelector('input[type="radio"]:checked') || {}).value || '',
  }));
  function refreshNames() {
    const rows = document.querySelectorAll('.name-row');
    rows.forEach((r, i) => { r.querySelector('.name-del').hidden = rows.length === 1; r.dataset.n = i + 1; });
    $('add-name').hidden = rows.length >= namesMax();
    $('age-multi').hidden = rows.length < 2;
    refreshBirthday();
    if (typeof refreshKd === 'function') refreshKd();
  }
  $('add-name').addEventListener('click', () => { nameRow().querySelector('.kid-name').focus(); });

  // ── 年齢 ──
  // 9〜12さいは「なぞときチャレンジ」（値段が別）。引き換え（ほかの通販サイトで買った人）は 8さいまで
  const ageItem = a => `<label><input type="radio" name="age" value="${a}"><span>${a}さい</span></label>`;
  const AGES = RD ? K.AGES.filter(a => a < K.OLDER_AGE) : K.AGES;
  $('age-list').innerHTML = AGES.filter(a => a < K.OLDER_AGE).map(ageItem).join('')
    + (AGES.some(a => a >= K.OLDER_AGE)
      ? `<span class="age-older-label">${K.OLDER_NAME}（漢字にふりがな・むずかしい暗号）${K.PRICE_OLDER.toLocaleString('ja-JP')}円</span>`
        + AGES.filter(a => a >= K.OLDER_AGE).map(ageItem).join('') : '');
  for (let a = 1; a <= 15; a++) $('bday-age').insertAdjacentHTML('beforeend', `<option value="${a}">${a}さい</option>`);
  const age = () => Number((form.querySelector('input[name="age"]:checked') || {}).value || 0);

  // ── きょうだい版（2026-10-28）：名前が2人以上のとき選べる。下の子用（●）の手紙とカードを足す（＋300円）。引き換えでは選べない ──
  const KD = K.KYOUDAI || { PLUS: 300, AGES: [3, 4, 5, 6, 7, 8] };
  document.querySelectorAll('[data-kit="kd_plus"]').forEach(el => { el.textContent = KD.PLUS.toLocaleString('ja-JP'); });
  $('age2-list').innerHTML = KD.AGES.map(a => `<label><input type="radio" name="age2" value="${a}"><span>${a}さい</span></label>`).join('');
  const kdOn = () => !RD && !$('kd-box').hidden && $('kd-on').checked;
  const age2 = () => (kdOn() ? Number((form.querySelector('input[name="age2"]:checked') || {}).value || 0) : 0);

  // ── むずかしさ（謎だけ1さい上・下にずらす。3〜8におさめる） ──
  $('level-list').innerHTML = K.LEVELS.map(l => `<label><input type="radio" name="level" value="${l.key}"${l.key === 'normal' ? ' checked' : ''}><span>${l.label}</span></label>`).join('');
  const levelOf = key => K.LEVELS.find(l => l.key === key) || K.LEVELS[1];
  const level = () => (form.querySelector('input[name="level"]:checked') || {}).value || 'normal';
  // 3〜8さい と 9〜12さい（なぞときチャレンジ）は 別の商品なので、むずかしさで またがない
  const band = a => K.AGES.filter(x => (x >= K.OLDER_AGE) === (a >= K.OLDER_AGE));
  const ageMin = a => Math.min(...band(a)), ageMax = a => Math.max(...band(a));
  const puzzleAgeOf = (a, lv) => (a ? Math.min(Math.max(a + levelOf(lv).shift, ageMin(a)), ageMax(a)) : 0);
  const isOlder = a => a >= K.OLDER_AGE;
  const priceOf = a => (isOlder(a) ? K.PRICE_OLDER : K.PRICE) + (kdOn() ? KD.PLUS : 0);
  // 値段の表示（確認画面・支払いボタン）を年齢に合わせる
  function refreshPrice() {
    const a = age();
    document.querySelectorAll('#confirm [data-kit="price"]').forEach(el => { el.textContent = priceOf(a).toLocaleString('ja-JP'); });
    const nm = $('summary-older');
    if (nm) nm.textContent = isOlder(a) ? ' ' + K.OLDER_NAME : '';
    const kd = $('summary-kd');
    if (kd) kd.textContent = kdOn() ? `＋きょうだい版（下の子用の手紙とカード ${KD.PLUS.toLocaleString('ja-JP')}円）` : '';
  }
  const puzzleAge = () => puzzleAgeOf(age(), level());
  const need = () => (puzzleAge() && puzzleAge() <= K.LITTLE_AGE ? 4 : 5);
  // 3さいの「やさしめ」、8さいの「むずかしめ」は変わらないので選べなくする
  function refreshLevel() {
    const a = age();
    form.querySelectorAll('input[name="level"]').forEach(i => {
      i.disabled = !!a && i.value !== 'normal' && puzzleAgeOf(a, i.value) === a;
      if (i.disabled && i.checked) form.querySelector('input[name="level"][value="normal"]').checked = true;
    });
    const p = puzzleAge();
    const kind = p && p <= K.LITTLE_AGE ? '（字を読まない絵のなぞ・隠し場所4か所）'
      : p >= K.OLDER_AGE ? '（漢字にふりがなの手紙・むずかしい暗号・隠し場所5か所）' : '（文字の暗号・隠し場所5か所）';
    $('level-note').textContent = !a ? 'やさしめは1さい下、むずかしめは1さい上の謎になります。'
      : `${levelOf(level()).label}：${p}さい向けの謎${kind}になります。`
        + (a === ageMin(a) ? `${a}さいは、${isOlder(a) ? K.OLDER_NAME + 'の' : 'いまの版の'}いちばんやさしい謎です。` : '')
        + (a === ageMax(a) ? `${a}さいは、${isOlder(a) ? K.OLDER_NAME + 'の' : '3〜8さい版の'}いちばんむずかしい謎です。` : '');
  }
  refreshLevel();
  // きょうだい版の欄：名前2人以上で出す。下の子は上の子より下の年齢だけ。上の子の謎が字を読まない版なら選べない
  function refreshKd() {
    const multi = document.querySelectorAll('.name-row').length > 1;
    $('kd-box').hidden = !!RD || !multi;
    const a = age(), p = puzzleAge();
    const tooYoung = !!p && p <= K.LITTLE_AGE;
    $('kd-on').disabled = tooYoung;
    if (tooYoung) $('kd-on').checked = false;
    $('kd-age-box').hidden = !kdOn();
    form.querySelectorAll('input[name="age2"]').forEach(i => {
      i.disabled = !!a && Number(i.value) >= a;
      if (i.disabled && i.checked) i.checked = false;
    });
    const y = age2();
    $('age2-note').textContent = !y ? '下の子用は、4さい以下なら字を読まない絵のなぞ、5さい以上ならその年齢の文字の暗号です。'
      : y <= K.LITTLE_AGE ? `下の子用は ${y}さい向けの絵のなぞ（字を読まない版）です。` : `下の子用は ${y}さい向けの文字の暗号です。`;
    if (tooYoung && multi) $('age2-note').textContent = 'きょうだい版は、上の子の謎が5さい以上（字を読む版）のときに選べます。';
    refreshPrice();
    const n = sheets(), yen = (n * 60).toLocaleString('ja-JP');
    document.querySelectorAll('.ph-cost').forEach(el => { el.textContent = `カラー${n}枚で${yen}円くらい`; });
    if ($('sum-sheets')) { $('sum-sheets').textContent = n; $('sum-cost').textContent = yen; }  // 引き換えのときは この欄がない
    refreshSum();
  }
  $('kd-on').addEventListener('change', refreshKd);
  // おたんじょうびで2人以上のときだけ、おたんじょうびの子の年齢をたずねる（1人なら年齢と同じ）
  function refreshBirthday() {
    const multi = document.querySelectorAll('.name-row').length > 1;
    $('bday-note').hidden = !(occasion() === 'birthday' && multi);
    $('bday-age-box').hidden = !(occasion() === 'birthday' && multi);
    if (age() && !$('bday-age').dataset.touched) $('bday-age').value = String(age());
  }
  $('bday-age').addEventListener('change', () => { $('bday-age').dataset.touched = '1'; });

  // ── 隠し場所 ──
  function spotItem(s, type, name) {
    const wrap = document.createElement('label');
    wrap.className = 'spot' + (type === 'radio' ? ' treasure-spot' : '');
    wrap.innerHTML = `<input type="${type}" name="${name}" value="${s.key}"><span><b>${s.label}</b><small>${s.tip}</small></span>`;
    return wrap;
  }
  K.SPOTS.forEach(s => {
    $('treasure-list').appendChild(spotItem(s, 'radio', 'treasure'));
    $('card-list').appendChild(spotItem(s, 'checkbox', 'cards'));
  });
  const treasure = () => (form.querySelector('input[name="treasure"]:checked') || {}).value || '';
  const cards = () => Array.from(form.querySelectorAll('input[name="cards"]:checked')).map(i => i.value);

  // プレゼントの場所はカードの場所に選べない。必要な数を選んだら残りは選べない（3〜4さいは4つ、5さい以上は5つ）
  function refreshSpots() {
    const t = treasure();
    const n = need();
    form.querySelectorAll('input[name="cards"]').forEach(i => { if (i.value === t && i.checked) i.checked = false; });
    let now = cards();
    if (now.length > n) {  // 年齢を下げて、数が多くなったときは後ろから外す
      Array.from(form.querySelectorAll('input[name="cards"]:checked')).slice(n).forEach(i => { i.checked = false; });
      now = cards();
    }
    form.querySelectorAll('input[name="cards"]').forEach(i => { i.disabled = i.value === t || (!i.checked && now.length >= n); });
    $('need-n').textContent = n;
    const left = n - now.length;
    const c = $('card-counter');
    c.textContent = left > 0 ? `あと${left}つ選んでください` : `${n}つ選びました`;
    c.classList.toggle('done', left === 0);
  }

  form.addEventListener('change', e => {
    const nm = e.target.name;
    if (nm === 'story') { refreshOccasions(); refreshSum(); }
    if (nm === 'occasion') { refreshOccasionNote(); refreshNames(); }
    if (nm === 'age') { refreshBirthday(); refreshLevel(); refreshSpots(); refreshKd(); refreshPrice(); }
    if (nm === 'level') { refreshLevel(); refreshSpots(); refreshKd(); }
    if (nm === 'age2') refreshKd();
    if (nm === 'treasure' || nm === 'cards') refreshSpots();
  });
  $('likes').addEventListener('blur', () => { $('likes').value = $('likes').value.trim().replace(/\s/g, ''); });
  // 手紙の差出人（2026-10-27）：「そのほか」のときだけ入力欄を出す
  const SENDER_RE = /^[ぁ-ゖァ-ヺー・]+( [ぁ-ゖァ-ヺー・]+)*$/;
  const senderPick = () => (form.querySelector('input[name="sender"]:checked') || {}).value || '';
  const sender = () => senderPick() === '*'
    ? $('sender-other').value.replace(/[\s\u3000]+/g, ' ').trim()
    : senderPick();
  const refreshSender = () => { $('sender-other-box').hidden = senderPick() !== '*'; };
  form.addEventListener('change', e => { if (e.target.name === 'sender') refreshSender(); });

  // ── 入力のチェック ──
  function showErr(id, msg, input) {
    const el = $(id);
    el.textContent = msg || '';
    el.hidden = !msg;
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function collect() {
    const ns = names();
    const multi = ns.length > 1;
    return {
      story: story(),
      occasion: occasion(),
      names: ns,
      age: age(),
      level: level(),
      birthday_age: occasion() === 'birthday' ? (multi ? Number($('bday-age').value) : age()) : age(),
      likes: $('likes').value.trim().replace(/\s/g, ''),
      sender: sender(),
      treasure: treasure(),
      card_spots: cards(),
      ...(kdOn() ? { age2: age2() } : {}),
    };
  }

  function validate(o) {
    let first = null;
    const bad = (id, msg, input) => { showErr(id, msg, input); if (msg && !first) first = input || $(id); };
    if (RD) {
      bad('redeem-no-err', RD_RE.test(rdNo()) ? '' : (RD.bad || RD.label + 'の注文番号を、数字で入れてください'), $('redeem-no'));
      bad('redeem-email-err', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rdEmail()) ? '' : 'PDFを受け取るメールアドレスを入れてください', $('redeem-email'));
    }
    bad('story-err', o.story ? '' : 'お話を選んでください', form.querySelector('input[name="story"]:not(:disabled)'));
    bad('occasion-err', o.occasion ? '' : 'いつ遊ぶかを選んでください', form.querySelector('input[name="occasion"]'));
    const nameInputs = Array.from(document.querySelectorAll('.kid-name'));
    let nameMsg = '', nameInput = null;
    o.names.forEach((n, i) => {
      const msg = !n.name ? 'お子さまの名前を入れてください'
        : !HIRA.test(n.name) ? '名前は、ひらがなで入れてください（漢字は使えません）'
        : n.name.length > K.NAME_MAX ? `名前は${K.NAME_MAX}文字までです` : '';
      nameInputs[i].setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !nameMsg) { nameMsg = (o.names.length > 1 ? `${i + 1}人目：` : '') + msg; nameInput = nameInputs[i]; }
    });
    if (!nameMsg && o.names.length > namesMax()) { nameMsg = `この用途では、名前は${namesMax()}人までです`; nameInput = nameInputs[nameInputs.length - 1]; }
    bad('name-err', nameMsg, nameInput);
    bad('age-err', o.age ? '' : '年齢を選んでください', form.querySelector('input[name="age"]'));
    if (kdOn()) bad('age2-err', !o.age2 ? '下の子の年齢を選んでください' : o.age && o.age2 >= o.age ? '下の子の年齢は、上の子より下を選んでください' : '',
      form.querySelector('input[name="age2"]:not(:disabled)') || $('kd-on'));
    else showErr('age2-err', '');
    bad('likes-err', !o.likes ? '' : !KANA.test(o.likes) ? '好きなものは、ひらがな・カタカナで入れてください'
      : o.likes.length > K.LIKES_MAX ? `好きなものは${K.LIKES_MAX}文字までです` : '', $('likes'));
    bad('sender-err', senderPick() === '*' && !o.sender ? '差出人の名前を入れてください（例：おばあちゃん）'
      : !o.sender ? '' : !SENDER_RE.test(o.sender) ? '差出人は、ひらがな・カタカナで入れてください'
      : o.sender.length > K.SENDER_MAX ? `差出人は${K.SENDER_MAX}文字までです` : '', senderPick() === '*' ? $('sender-other') : form.querySelector('input[name="sender"]'));
    bad('treasure-err', o.treasure ? '' : 'プレゼントを隠す場所を選んでください', form.querySelector('input[name="treasure"]'));
    const n = need();
    bad('cards-err', o.card_spots.length === n ? '' : `カードを隠す場所を${n}つ選んでください（いま${o.card_spots.length}つ）`, form.querySelector('input[name="cards"]:not(:disabled)'));
    bad('agree-err', $('agree').checked ? '' : '返品・キャンセルについて確認のうえ、チェックを入れてください', $('agree'));
    return first;
  }

  // 一度「確認へ進む」を押したあとは、直したそばからエラー表示を消す
  let tried = false;
  const recheck = () => { if (tried) validate(collect()); };
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);

  // ── 入力 → 確認 ──
  let current = null;
  form.addEventListener('submit', e => {
    e.preventDefault();
    tried = true;
    const o = collect();
    document.querySelectorAll('.kid-name').forEach((el, i) => { el.value = o.names[i].name; });
    const first = validate(o);
    if (first) {  // 赤い字が画面のまん中に来るように動かす
      const er = first.closest('.field') && first.closest('.field').querySelector('.err:not([hidden])');
      first.focus({ preventScroll: true });
      (er || first).scrollIntoView({ block: 'center' });
      return;
    }
    current = o;
    try { sessionStorage.setItem(STORE, JSON.stringify(o)); } catch (err) { /* 保存できなくても続ける */ }
    const st = K.storyOf(o.story);
    const who = o.names.map(n => n.name + n.suffix).join('、');
    const rows = [
      ['お話', st.name],
      ['いつ遊ぶか', K.OCCASIONS[o.occasion].label],
      ['お子さまの名前', who],
      ['年齢', o.age + 'さい' + (o.age2 ? '（上の子）' : o.names.length > 1 ? '（むずかしさ）' : '') + (o.level !== 'normal' ? '・' + levelOf(o.level).label : '')
        + (puzzleAgeOf(o.age, o.level) <= K.LITTLE_AGE ? '・字を読まない版' : '')],
    ];
    if (o.age2) rows.push(['きょうだい版', `下の子 ${o.age2}さい${o.age2 <= K.LITTLE_AGE ? '（字を読まない絵のなぞ）' : ''}・＋${KD.PLUS.toLocaleString('ja-JP')}円`]);
    if (o.occasion === 'birthday' && o.names.length > 1) rows.push(['おたんじょうび', `${o.names[0].name}${o.names[0].suffix}・${o.birthday_age}さい`]);
    rows.push(['好きなもの', o.likes || '（なし）'], ['手紙の差出人', o.sender ? o.sender + '（と お話の案内役）' : 'お話の案内役'], ['プレゼントの場所', labelOf(o.treasure)], ['カードの場所', o.card_spots.map(labelOf).join('、')]);
    if (RD) rows.unshift([RD.field || RD.label + 'の注文番号', rdNo()], ['PDFの届け先', rdEmail()]);
    $('summary-order').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    if ($('summary-story')) $('summary-story').textContent = st.name;  // 引き換えのときは この欄がない
    refreshPrice();
    form.hidden = true;
    confirmBox.hidden = false;
    if ($('order-lead')) $('order-lead').hidden = true;
    $('step-input').removeAttribute('aria-current');
    $('step-confirm').setAttribute('aria-current', 'step');
    showErr('submit-err', '');
    window.scrollTo({ top: 0 });
    $('confirm-title').setAttribute('tabindex', '-1');
    $('confirm-title').focus();
  });

  $('back-btn').addEventListener('click', () => {
    confirmBox.hidden = true;
    form.hidden = false;
    if ($('order-lead')) $('order-lead').hidden = !!RD;
    $('step-confirm').removeAttribute('aria-current');
    $('step-input').setAttribute('aria-current', 'step');
    window.scrollTo({ top: 0 });
  });

  // ── 確認 → 支払い画面 ──
  $('pay-btn').addEventListener('click', async () => {
    if (!current) return;
    if (RD) { redeem(); return; }
    const btn = $('pay-btn');
    btn.disabled = true;
    const label = btn.innerHTML;
    btn.textContent = '支払い画面を用意しています…';
    showErr('submit-err', '');
    try {
      const res = await fetch(K.API_URL, { method: 'POST', body: JSON.stringify({ action: 'order', from: K.cameFrom, order: current }) });
      const data = await res.json();
      if (!data.ok || !data.url) throw new Error(data.error || '支払い画面を用意できませんでした');
      window.location.href = data.url;
    } catch (err) {
      showErr('submit-err', (err && err.message && !/fetch|network/i.test(err.message) ? err.message : '通信がうまくいきませんでした。電波のよい所で、もう一度お試しください。'));
      btn.disabled = false;
      btn.innerHTML = label;
    }
  });

  // ── 確認 → 引き換えの受付（支払いはなし） ──
  async function redeem() {
    const btn = $('pay-btn');
    btn.disabled = true;
    const label = btn.innerHTML;
    btn.textContent = '受け付けています…';
    showErr('submit-err', '');
    try {
      const res = await fetch(K.API_URL, { method: 'POST', body: JSON.stringify({ action: 'redeem', channel: RD_KEY, channel_order: rdNo(), email: rdEmail(), order: current }) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || '受け付けられませんでした');
      try { sessionStorage.removeItem(STORE); } catch (err) { /* 何もしない */ }
      confirmBox.hidden = true;
      $('redeem-done').hidden = false;
      $('redeem-done-id').textContent = data.order_id;
      $('redeem-done-msg').textContent = data.pending
        ? `${RD.label}のご注文を確かめています。確かめられたら、すぐにキットを作って ${data.email} にPDFをお送りします（ふつうは10〜20分ほど）。`
        : `キットを作っています。ふつうは数分で ${data.email} にPDFが届きます。`
          + (typeof data.remaining === 'number' ? `${RD.label}の残りは あと${data.remaining}回です。` : '');
      document.querySelectorAll('.steps li').forEach(li => li.removeAttribute('aria-current'));
      document.querySelector('.steps li:last-child').setAttribute('aria-current', 'step');
      window.scrollTo({ top: 0 });
      $('redeem-done-title').focus();
    } catch (err) {
      showErr('submit-err', (err && err.message && !/fetch|network/i.test(err.message) ? err.message : '通信がうまくいきませんでした。電波のよい所で、もう一度お試しください。'));
      btn.disabled = false;
      btn.innerHTML = label;
    }
  }

  // 引き換えのときは、支払いの説明を引き換えの説明に入れかえる
  if (RD) {
    document.title = document.title.replace('注文する', '引き換える');
    $('redeem-field').hidden = false;
    if ($('order-lead')) $('order-lead').hidden = true;
    $('redeem-legend').textContent = RD.legend || RD.label + 'で買った方';
    $('redeem-hint').textContent = RD.where + ' 名前などは、このページで入れてください。お支払いは' + RD.label + 'で済んでいるので、ここではかかりません。';
    document.querySelector('.page-title').textContent = RD.title || '名前入りキットに引き換える';
    document.querySelector('.steps li:last-child').textContent = '3 お届け';
    if (RD.code) {  // 3回分セット：引き換えコード（英数字）。メールのリンクから来たら、コードを入れておく
      const lab = document.querySelector('label[for="redeem-no"]');
      if (lab) lab.textContent = RD.field;
      $('redeem-no').setAttribute('inputmode', 'text');
      $('redeem-no').setAttribute('placeholder', RD.placeholder);
      $('redeem-no').setAttribute('autocapitalize', 'characters');
      const c = new URLSearchParams(location.search).get('code');
      if (c && !$('redeem-no').value) $('redeem-no').value = c;
    }
    const pay = $('pay-btn').closest('section').querySelectorAll('.summary')[1];
    pay.innerHTML = RD.code
      ? `<h2>お届け</h2><dl><dt>お支払い</dt><dd>${esc(RD.label)}で済んでいます</dd>`
        + '<dt>お届け</dt><dd>すぐにキットを作り、ふつうは数分で名前入りのPDFをメールでお送りします</dd>'
        + `<dt>引き換え</dt><dd>1回につき1つ。${esc(RD.label)}の残りの回数が1つへります</dd></dl>`
      : `<h2>お届け</h2><dl><dt>お支払い</dt><dd>${esc(RD.label)}で済んでいます</dd>`
        + `<dt>お届け</dt><dd>${esc(RD.label)}のご注文を確かめてから、名前入りのPDFをメールでお送りします（ふつうは10〜20分ほど。遅くとも24時間以内）</dd>`
        + '<dt>引き換え</dt><dd>1つの注文番号につき1回です</dd></dl>';
    const note = $('pay-btn').closest('section').querySelector(':scope > .hint');
    if (note) note.remove();
    document.querySelectorAll('#pay-anshin, #komatta').forEach(el => { el.hidden = true; });
    $('pay-btn').textContent = 'この内容で作る';
  }

  // ── お知らせ（準備中／支払いを中断して戻ってきた） ──
  const notice = (cls, text) => { $('notice-area').innerHTML = `<p class="notice ${cls}">${text}</p>`; };
  if (!K.API_URL) {
    notice('notice-info', 'ただいま販売の準備中です。入力と確認まではお試しいただけます。');
    $('pay-btn').disabled = true;
  }

  function restore(o) {
    const s = form.querySelector(`input[name="story"][value="${o.story}"]:not(:disabled)`);
    if (s) s.checked = true;
    refreshOccasions();
    const oc = form.querySelector(`input[name="occasion"][value="${o.occasion}"]`);
    if (oc) oc.checked = true;
    $('name-rows').innerHTML = '';
    (o.names && o.names.length ? o.names : [{}]).slice(0, Math.max(K.NAMES_MAX, (K.OCCASIONS[o.occasion] || {}).names_max || 0)).forEach(n => nameRow(n));
    const a = form.querySelector(`input[name="age"][value="${o.age}"]`);
    if (a) a.checked = true;
    const lv = form.querySelector(`input[name="level"][value="${o.level || 'normal'}"]`);
    if (lv) lv.checked = true;
    refreshLevel();
    if (o.birthday_age) { $('bday-age').value = String(o.birthday_age); $('bday-age').dataset.touched = '1'; }
    if (o.age2) {
      $('kd-on').checked = true;
      refreshKd();
      const a2 = form.querySelector(`input[name="age2"][value="${o.age2}"]`);
      if (a2) a2.checked = true;
    }
    refreshKd();
    $('likes').value = o.likes || '';
    const preset = form.querySelector(`input[name="sender"][value="${o.sender || ''}"]`);
    if (preset) preset.checked = true;
    else if (o.sender) { form.querySelector('input[name="sender"][value="*"]').checked = true; $('sender-other').value = o.sender; }
    refreshSender();
    const t = form.querySelector(`input[name="treasure"][value="${o.treasure}"]`);
    if (t) t.checked = true;
    refreshSpots();
    (o.card_spots || []).forEach(k => {
      const c = form.querySelector(`input[name="cards"][value="${k}"]`);
      if (c && !c.disabled) c.checked = true;
      refreshSpots();
    });
    refreshOccasionNote();
  }

  // はじめの状態：トップページで選んだお話（?story=）を選んでおく
  const params = new URLSearchParams(location.search);
  let saved = null;
  if (params.get('canceled')) {
    notice('notice-warn', 'お支払いは完了していません。内容を確かめて、もう一度お進みください。');
    try { saved = JSON.parse(sessionStorage.getItem(STORE) || 'null'); } catch (err) { /* 何もしない */ }
  }
  if (saved) {
    restore(saved);
  } else {
    const want = K.storyOf(params.get('story') || '');
    const s = want && form.querySelector(`input[name="story"][value="${want.key}"]:not(:disabled)`);
    if (s) {
      s.checked = true;
      // リンクで選んで来た人には、そのお話だけを出す。ほかのお話は「かえる」を押すと全部出る（2026-12-23）
      $('story-list').classList.add('is-picked');
      s.closest('.story-opt').classList.add('is-pick');
      $('story-hint').textContent = 'このお話で作ります。';
      $('story-change').hidden = false;
    } else if (want) {
      const soon = (K.SEASONS[want.occasions[0]] || {}).soon || '';
      notice('notice-info', `「${esc(want.name)}」は、いまの時期は販売していません（${esc(soon)}販売）。ほかのお話からお選びください。`);
    }
    refreshOccasions();
    let tryName = {};
    try { tryName = JSON.parse(sessionStorage.getItem('kit-try-name') || '{}'); } catch (err) { /* 何もしない */ }
    nameRow(tryName.name ? tryName : {});
    refreshSpots();
  }
  refreshSum();
  $('story-hint').hidden = !!$('story-sum') && $('story-list').classList.contains('is-picked');  // まとめが出ているときは、1行へらして入力欄を上に寄せる
})();
