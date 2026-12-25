// 販売サイトの設定。商品名・価格・お話の一覧はここだけ書きかえればサイト全体に反映される
window.KIT = {
  PRODUCT_NAME: 'おうちクエスト',
  SHOP_NAME: 'ひなた あそび工房',
  PRICE: 980,
  // 9〜12さい「なぞときチャレンジ」（漢字にふりがな・9さい以上の むずかしい暗号）。2026-10-27 決定。受付の CONFIG.OLDER_AGE・PRICE_OLDER_JPY と同じ
  OLDER_AGE: 9,
  PRICE_OLDER: 1280,
  OLDER_NAME: 'なぞときチャレンジ',
  SELLER: '髙木大資',
  CONTACT: 'hawkwood3838@gmail.com',
  // 受付の仕組み（Apps Script ウェブアプリ）のURL。空のあいだは支払いボタンが「準備中」になる
  API_URL: 'https://script.google.com/macros/s/AKfycbw1iDJKzfDWksZPnbNmDfRAX9ipbbwVlo_1CgePaHks8NQpIzshOXSw4oCSZVxGbSvFDw/exec',
  NAME_MAX: 8,
  NAMES_MAX: 4, // 用途に names_max があればそちら（お正月は6）
  LIKES_MAX: 10,
  SENDER_MAX: 10, // 手紙の差出人（じいじと ばあば など。空なら お話の案内役だけ）。2026-10-27
  AGES: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  // お話の一覧に出す「対象年齢」と「遊ぶ時間」（2026-10-27）。3〜4さいは約15分、5さい以上は20〜30分。9〜12さいは なぞときチャレンジ（値段は PRICE_OLDER）
  AGE_LABEL: '3〜12さい',
  PLAY_TIME: '15〜30分',
  // 刷る枚数（A4・片面）と届くまで（2026-12-23）。18のお話×3・6・8・10さいのPDFを作って数えた（どれも6ページ。きょうだい版は9ページ）
  SHEETS: 6,
  ARRIVE: 'ふつうは数分',
  LITTLE_AGE: 4, // この年齢以下は字を読まない版（隠し場所は4か所）
  // きょうだい版（2026-10-28）：下の子用（●）の手紙とカードを足す。受付の CONFIG.KYOUDAI・キット作成の KYOUDAI_AGES と同じ
  KYOUDAI: { PLUS: 300, AGES: [3, 4, 5, 6, 7, 8] },
  // 3回分セット（2026-10-28。set.html）：買うと引き換えコード（T…）がメールで届き、好きなお話を好きな日に3回作れる。
  // 3〜8さい版だけ。有効期限は6か月。受付の CONFIG.SET と同じ
  SET: { TITLE: '3回分セット', COUNT: 3, PRICE: 2480, VALID_MONTHS: 6 },
  // むずかしさえらび（受付の CONFIG.LEVELS・キット作成の LEVELS と同じ）。謎の年齢を本当の年齢から shift だけずらす
  LEVELS: [
    { key: 'easy', label: 'やさしめ', shift: -1 },
    { key: 'normal', label: 'ふつう', shift: 0 },
    { key: 'hard', label: 'むずかしめ', shift: 1 },
  ],
  OCCASIONS: {
    birthday: { label: 'おたんじょうび', note: '手紙に「〇さいの たんじょうび おめでとう」が入り、合言葉は「おめでとう」' },
    everyday: { label: 'ふだんの日', note: 'ごほうびや雨の日の遊びに。合言葉はお話ごとにちがいます' },
    christmas: { label: 'クリスマス', note: 'クリスマスだけのお話です' },
    shougatsu: { label: 'お正月', note: 'お正月だけのお話です。家族やいとこと遊べるよう、名前は6人まで入れられます', names_max: 6 },
    setsubun: { label: '節分', note: '節分だけのお話です。豆まきの前に遊べます。合言葉は「ふくはうち」' },
    hinamatsuri: { label: 'ひなまつり', note: 'ひなまつりだけのお話です。きょうだいみんなで遊べます。合言葉は「ひなあられ」' },
    fuyu: { label: '冬', note: '冬だけのお話です（12月〜2月）。サンタやクリスマスは出てきません。合言葉は「またあおう」' },
  },
  // ほかの通販サイトで買った人の引き換え（order.html?redeem=booth）。受付の仕組みの CONFIG.REDEEM.CHANNELS と同じキー
  REDEEM: {
    booth: { label: 'BOOTH', where: 'BOOTHの「購入履歴」で、この商品の注文番号（数字）を見られます。' },
    // 3回分セットの引き換えコード（T＋数字6けた－英数字5もじ）。支払いはセットで済んでいる
    set: { label: '3回分セット', field: '引き換えコード', placeholder: 'T261101-ABCDE', re: '^T[0-9]{6}-[A-Z0-9]{5}$', code: true,
      where: '3回分セットを買ったときのメールに、引き換えコード（Tから始まる番号）が書いてあります。',
      legend: '3回分セットで作る', title: '3回分セットで作る', bad: '引き換えコード（Tから始まる番号）を確かめてください' },
  },
  // サンタからの手紙（12月の毎日1通の なぞとき。santa.html）。受付の CONFIG.ADVENT・キット作成の advent.py と同じ。
  // 通数は決まるまで仮に12（12/13〜12/24）。変えるときは3か所そろえる
  ADVENT: { TITLE: 'サンタからの手紙', LETTERS: 12, PRICE: 1480, AGES: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], SALE_FROM: '11-01', SALE_UNTIL: '12-20' },
  // 季節のお話を売る期間（月-日）。期間の外は「〇月から」と出して選べなくする
  SEASONS: {
    christmas: { from: '11-01', until: '12-25', soon: '11月から' },
    shougatsu: { from: '12-01', until: '01-07', soon: '12月から' },
    setsubun: { from: '01-10', until: '02-03', soon: '1月から' },
    hinamatsuri: { from: '02-01', until: '03-03', soon: '2月から' },
    fuyu: { from: '12-01', until: '02-28', soon: '12月から' },
  },
  // お話（キット作成の stories.py と同じキー）
  // title は {漢字|よみ} の形で書く。販売ページでは漢字の上に小さくふりがなが付き、
  // 半角スペースは「ここで改行してよい」の印（表示では空白にならない）。
  // 確認画面などでは漢字だけ（name）になる。受付の仕組み（Code.gs）の name と同じ漢字にそろえること
  STORIES: [
    { key: 'kaizoku', title: '{海賊|かいぞく}の {宝|たから}', host: 'キャプテン・ひげまる', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: 'ひげの船長が隠した宝を、暗号をといて探します。' },
    { key: 'ninja', title: '{忍者|にんじゃ}の {修行|しゅぎょう}', host: 'にんじゃの せんせい くろまめ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '忍者の先生の修行をこなして、ひみつの巻物へ。' },
    { key: 'mahou', title: '{魔法使|まほうつか}いの {弟子|でし}', host: 'まほうつかいの ミモザ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '見習いまほうつかいと、まほうの宝石を探します。' },
    { key: 'kyouryuu', title: '{恐竜|きょうりゅう}の たまご', host: 'きょうりゅうはかせ ホネホネ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: 'はかせと一緒に、めずらしい恐竜の卵を発掘。' },
    { key: 'uchuu', title: '{宇宙|うちゅう}の {冒険|ぼうけん}', host: 'ほしの こ ピピ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '遠い星から来たピピの、星のかけらを探します。' },
    { key: 'tantei', title: '{名探偵|めいたんてい}の {事件簿|じけんぼ}', host: 'めいたんてい ハテナ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '怪盗に隠された宝物を、推理で取りもどします。' },
    { key: 'yousei', title: '{妖精|ようせい}の {森|もり}', host: 'はなの ようせい リリ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '花の妖精がくれた、ひみつのおくりものを探します。' },
    { key: 'ningyo', title: '{人魚|にんぎょ}の {海|うみ}', host: 'にんぎょの マリン', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '人魚のマリンと、しんじゅの宝箱を探します。' },
    { key: 'okashi', title: 'お{菓子|かし}の {国|くに}', host: 'パティシエの ショコラ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: 'おかしの家をめぐって、とびきりのごほうびへ。' },
    { key: 'densha', title: 'でんしゃの {旅|たび}', host: 'うんてんしの ゴトン', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '運転士のゴトンと、家の中の駅をめぐって届け物を探します。' },
    { key: 'oshiro', title: 'お{城|しろ}の {冒険|ぼうけん}', host: 'もんばんの カッチン', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: 'お城の門番カッチンの暗号を解いて、自分の力でお城の宝へ。' },
    { key: 'shouboutai', title: 'まちの ヒーロー {消防隊|しょうぼうたい}', host: 'しょうぼうしの ポンプ', line: 'year', occasions: ['birthday', 'everyday'],
      blurb: '消防士ポンプの訓練を一つずつこなして、勇気のメダルを探します。' },
    { key: 'tanjoubi_shinbun', title: 'たんじょうび しんぶん {記者|きしゃ}', host: 'きしゃの ピッコ', line: 'year', occasions: ['birthday'],
      blurb: '誕生日の子が新聞の主役。記者ピッコと取材カードを探します。' },
    { key: 'okatazuke', title: 'おもちゃの おうちへ かえろう', host: 'りすの セッセ', line: 'year', occasions: ['everyday'],
      blurb: '迷子のおもちゃを、りすのセッセとおうちへ。遊びながら片づけも。' },
    { key: 'xmas_minarai', title: '{見習|みなら}いサンタの お{手伝|てつだ}い', host: 'みならいサンタ ポポ', line: 'christmas', occasions: ['christmas'],
      blurb: '地図をなくした見習いサンタを助けて、プレゼントを探します。' },
    { key: 'xmas_tonakai', title: 'いたずらトナカイ', host: 'トナカイの ベル', line: 'christmas', occasions: ['christmas'],
      blurb: 'いたずら好きのトナカイが隠したプレゼントを追いかけます。' },
    { key: 'xmas_santa', title: 'サンタからの {挑戦状|ちょうせんじょう}', host: 'サンタクロース', line: 'christmas', occasions: ['christmas'],
      blurb: 'サンタクロースからの挑戦状。暗号をといてプレゼントへ。' },
    { key: 'shougatsu_fuku', title: '{福|ふく}の{神|かみ}の お{年玉|としだま}', host: 'ふくのかみ ニコ', line: 'shougatsu', occasions: ['shougatsu'],
      blurb: '福の神が隠したお年玉を、家族やいとこと探します。' },
    { key: 'setsubun', title: 'おに{退治|たいじ} クエスト', host: 'あかおにの ツノスケ', line: 'setsubun', occasions: ['setsubun'],
      blurb: 'こわくない赤鬼ツノスケが隠した福を、豆まきの前に探します。' },
    { key: 'hinamatsuri', title: 'おひなさまの ひみつ', host: 'ぼんぼりの アカリ', line: 'hinamatsuri', occasions: ['hinamatsuri'],
      blurb: 'ぼんぼりのアカリが隠したお祝いの箱を、きょうだいみんなで探します。' },
    { key: 'yukinokuni', title: '{雪|ゆき}の{国|くに}への かえりみち', host: 'オコジョの コロン', line: 'fuyu', occasions: ['fuyu'],
      blurb: '迷いこんだ雪の子ちららを、オコジョのコロンと雪の国へ。' },
  ],
  // 隠し場所（キット作成側の SPOTS と同じ並び・同じキー）
  SPOTS: [
    { key: 'れいぞうこ', label: '冷蔵庫', tip: '扉にマグネットで' },
    { key: 'せんたくき', label: '洗濯機', tip: 'フタの上に' },
    { key: 'げんかん', label: '玄関', tip: '靴の横に' },
    { key: 'おふろ', label: '脱衣所', tip: 'ぬれない所に' },
    { key: 'ふとん', label: '布団・ベッド', tip: 'まくらの下に' },
    { key: 'くつばこ', label: '下駄箱', tip: '扉を開けた段に' },
    { key: 'つくえ', label: '机', tip: '引き出しか机の上' },
    { key: 'まど', label: '窓', tip: 'カーテンの裏に' },
    { key: 'ほんだな', label: '本棚', tip: '本の間に' },
    { key: 'おしいれ', label: '押し入れ・クローゼット', tip: '戸を少し開けて' },
    { key: 'かがみ', label: '鏡', tip: '横の壁に' },
  ],
};

// 季節のお話がいま選べるか（例：クリスマスは11/1〜12/25）
window.KIT.inSeason = function (occasions) {
  const k = window.KIT;
  const now = new Date();
  const md = String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  return occasions.some(o => {
    const s = k.SEASONS[o];
    if (!s) return true;
    return s.from <= s.until ? (md >= s.from && md <= s.until) : (md >= s.from || md <= s.until);
  });
};
window.KIT.storyOf = key => window.KIT.STORIES.find(s => s.key === key);

// 今日の「月-日」と、サンタからの手紙（ADVENT）をいま売っているか（2026-12-23。終わったあとは、間に合うお話へ案内する）
window.KIT.today = function () {
  const now = new Date();
  return String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
};
window.KIT.mdText = md => Number(md.slice(0, 2)) + '月' + Number(md.slice(3)) + '日';
window.KIT.adventOpen = function () {
  const a = window.KIT.ADVENT, md = window.KIT.today();
  return !!a && md >= a.SALE_FROM && md <= a.SALE_UNTIL;
};
// いま売っている季節のうち、いちばん早く終わるもの（例：12/23 なら christmas、12/26 なら shougatsu、なければ ''）
window.KIT.seasonNow = function () {
  const k = window.KIT, md = k.today();
  const left = u => (u >= md ? 0 : 1) + u;  // 年をまたぐ季節（お正月）は、来年の日付としてくらべる
  return Object.keys(k.SEASONS).filter(o => k.inSeason([o]))
    .sort((a, b) => (left(k.SEASONS[a].until) < left(k.SEASONS[b].until) ? -1 : 1))[0] || '';
};

// 買った人への「つぎは これ」に出すお話（2026-12-23）：いま売っている季節のうち、いちばん あとまで遊べるもの
// （12/23 なら お正月、2/2 なら ひなまつり）。季節のお話がなければ ''（おたんじょうび・ふだんの日の一覧へ案内する）
window.KIT.seasonNext = function () {
  const k = window.KIT, md = k.today();
  const left = u => (u >= md ? 0 : 1) + u;
  return Object.keys(k.SEASONS).filter(o => k.inSeason([o]))
    .sort((a, b) => (left(k.SEASONS[a].until) > left(k.SEASONS[b].until) ? -1 : 1))[0] || '';
};
// どこから来た注文か（2026-12-23）：最初に開いた1ページ目で、参照元を サイト名だけの短い言葉（note・google など）にして覚える。
// 覚えるのは このタブの sessionStorage だけ。見ていたページのアドレスや、個人を見分ける番号は残さない。Cookie・外部の計測サービスも使わない。
// URL に ?from=xxx（英小文字・数字・ハイフン 20文字まで。PDFのQRや インスタのリンク用の目印）があれば、そちらを優先する。
// 注文を送るときは order の外に from として付ける（すごろくの order.from は「贈る人」なので、中に入れると ぶつかる）
window.KIT.cameFrom = '';
(function () {
  const KEY = 'kit-from';
  // アプリから開いたときの参照元は android-app://（アプリの名前）になる
  const SITES = [
    ['note', /(^|\.)note\.(com|mu)$/],
    ['google', /(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$|^com\.google\.android\.googlequicksearchbox$/],
    ['yahoo', /(^|\.)yahoo\.(com|co\.jp)$/],
    ['bing', /(^|\.)bing\.com$/],
    ['instagram', /(^|\.)instagram\.com$|^com\.instagram\.android$/],
    ['x', /^t\.co$|(^|\.)(x|twitter)\.com$|^com\.twitter\.android$/],
    ['facebook', /(^|\.)facebook\.com$|^com\.facebook\.katana$/],
    ['line', /(^|\.)line\.me$|^jp\.naver\.line\.android$/],
    ['pinterest', /(^|\.)pinterest\.(com|jp|[a-z]{2}|com?\.[a-z]{2})$|^pin\.it$|^com\.pinterest$/],
    ['booth', /(^|\.)booth\.pm$/],
  ];
  const clean = s => String(s || '').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 40);
  const hostOf = url => ((/^[a-z][a-z0-9+.-]*:\/\/([^\/?#]+)/i.exec(url) || [])[1] || '').replace(/^.*@/, '').replace(/:\d+$/, '').toLowerCase();
  try {
    let saved = '';
    try { saved = clean(sessionStorage.getItem(KEY)); } catch (e) { /* 使えなくても続ける */ }
    const params = new URLSearchParams(location.search);
    const mark = params.get('from') || '';
    let from = saved;
    if (/^[a-z0-9-]{1,20}$/.test(mark)) {
      from = mark;
    } else if (!saved && !params.has('canceled') && !params.has('session_id')) {  // Stripe から戻ったページでは決めない
      const ref = document.referrer || '';
      const host = hostOf(ref);
      const hit = SITES.find(s => s[1].test(host));
      // 自分のサイトの中の移動・Stripe からの戻りで 前の記録がないときは、分からないまま（空）にしておく
      if (!ref) from = 'chokusetsu';
      else if (host !== location.hostname.toLowerCase() && host !== 'checkout.stripe.com') from = hit ? hit[0] : clean(host);
    }
    window.KIT.cameFrom = from;
    if (from && from !== saved) sessionStorage.setItem(KEY, from);
  } catch (e) { /* 分からなくても、注文は今までどおり */ }
})();

// お話の題：name は漢字だけ（例：海賊の宝）、rubyOf はふりがなつきのHTML
// ふりがなは漢字の上にはみ出して置く（<ruby> だと読みが長いとき漢字の間があいてしまうため）
(function () {
  const RUBY_RE = /\{([^|}]+)\|([^}]+)\}/g;
  const esc = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.KIT.STORIES.forEach(s => { s.name = s.title.replace(RUBY_RE, '$1').replace(/ /g, ''); });
  window.KIT.rubyOf = s => '<span class="kanji-title" aria-label="' + esc(s.name) + '">'
    + esc(s.title).split(' ').map(t => t.replace(RUBY_RE, '<span class="rb">$1<span class="rt" aria-hidden="true">$2</span></span>')).join('<wbr>')
    + '</span>';
})();

// お話ごとの「手紙の見本」（2026-12-23）。本物のPDFの手紙を「ゆうきくん・6さい」で作った画像（img/stories/sample-キー.webp、小さい方は -s）
// 押すと大きく出る。大きく出せないブラウザでは、ふつうのリンクとして画像が開く
window.KIT.sampleLink = (s, lazy) => {
  const f = 'img/stories/sample-' + encodeURIComponent(s.key);
  return '<a class="sample" href="' + f + '.webp" target="_blank" rel="noopener" data-name="' + s.name + '">'
    + '<img src="' + f + '-s.webp" alt="「' + s.name + '」の手紙の見本" width="150" height="104"' + (lazy ? ' loading="lazy"' : '') + '>'
    + '<span>見本を見る</span></a>';
};
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a.sample');
  if (!a || typeof HTMLDialogElement !== 'function' || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const d = document.createElement('dialog');
  d.className = 'sample-view';
  d.setAttribute('aria-label', '手紙の見本');
  d.innerHTML = '<img src="' + a.getAttribute('href') + '" alt="「' + a.dataset.name + '」の手紙の見本" width="1000" height="693">'
    + '<p>' + (a.dataset.cap || '「' + a.dataset.name + '」の手紙の見本（6さい）') + '<br>謎は、年齢とご注文ごとに変わります。</p>'
    + '<p><a href="' + a.getAttribute('href') + '" target="_blank" rel="noopener">もっと大きく見る</a></p>'
    + '<button class="btn btn-sm" type="button">とじる</button>';
  d.addEventListener('click', ev => { if (!(ev.target.closest && ev.target.closest('a'))) d.close(); });
  d.addEventListener('close', () => d.remove());
  document.body.appendChild(d);
  d.showModal();
  e.preventDefault();
});

// 商品名などを、ページ内の data-kit="..." の場所に入れる
document.addEventListener('DOMContentLoaded', () => {
  const k = window.KIT;
  const values = {
    product: k.PRODUCT_NAME,
    shop: k.SHOP_NAME,
    price: k.PRICE.toLocaleString('ja-JP'),
    price_older: k.PRICE_OLDER.toLocaleString('ja-JP'),
    older_name: k.OLDER_NAME,
    seller: k.SELLER,
    contact: k.CONTACT,
    stories: String(k.STORIES.length),
  };
  document.querySelectorAll('[data-kit]').forEach(el => {
    const v = values[el.dataset.kit];
    if (v !== undefined) el.textContent = v;
  });
  document.querySelectorAll('a[data-kit-mail]').forEach(a => { a.href = 'mailto:' + k.CONTACT; });
  if (document.title.indexOf('{product}') >= 0) document.title = document.title.replace('{product}', k.PRODUCT_NAME);
});
