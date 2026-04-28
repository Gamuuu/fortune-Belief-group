// Daily Fortune card-draw — Thai, pastel lavender/pink, IG-card style.

const { useState, useEffect, useRef, useMemo } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "cardCount": 10,
  "backPattern": "sparkle",
  "speed": 1,
  "deckId": "celestial",
  "useBirthday": false,
  "birthDay": 0
}/*EDITMODE-END*/;

// ── Decks (collections) ─────────────────────────────────────────────────────
const DECKS = {
  celestial: {
    label: 'จักรวาล',
    sub: 'Celestial',
    icon: '✨',
    cardBg: 'linear-gradient(160deg, #FBF5FE 0%, #E8DAF7 100%)',
    cardBorder: 'rgba(123, 95, 184, 0.55)',
    artBg: 'linear-gradient(135deg, #EFE5F8 0%, #FCE6F1 60%, #F4E4FB 100%)',
  },
  botanical: {
    label: 'ดอกไม้',
    sub: 'Botanical',
    icon: '🌸',
    cardBg: 'linear-gradient(160deg, #FFF6FA 0%, #FCD8E8 100%)',
    cardBorder: 'rgba(216, 132, 175, 0.55)',
    artBg: 'linear-gradient(135deg, #FFE5EE 0%, #F8DCEE 60%, #ECE0FA 100%)',
  },
  classic: {
    label: 'คลาสสิก',
    sub: 'Classic',
    icon: '🌙',
    cardBg: 'linear-gradient(160deg, #F8F4FB 0%, #DCD0F0 100%)',
    cardBorder: 'rgba(94, 78, 138, 0.5)',
    artBg: 'linear-gradient(135deg, #E5DCF2 0%, #D4C5E8 60%, #C8B8DC 100%)',
  },
};

// ── Birthday palette (Thai tradition: each day has a color) ─────────────────
const BIRTHDAY = [
  { day: 'วันอาทิตย์', en: 'Sun',   color: 'แดง',     hex: '#E08AA8',
    cardBg: 'linear-gradient(160deg, #FFF1F4 0%, #FBD3DD 100%)', border: 'rgba(216, 110, 140, 0.55)',
    artBg:  'linear-gradient(135deg, #FFE3EA 0%, #F8C7D6 60%, #ECE0FA 100%)' },
  { day: 'วันจันทร์', en: 'Mon',    color: 'เหลือง',  hex: '#E0CC7A',
    cardBg: 'linear-gradient(160deg, #FFFBE8 0%, #F5E9B5 100%)', border: 'rgba(196, 168, 80, 0.55)',
    artBg:  'linear-gradient(135deg, #FFF4D0 0%, #F5E5B0 60%, #ECE0FA 100%)' },
  { day: 'วันอังคาร', en: 'Tue',   color: 'ชมพู',    hex: '#E89BC4',
    cardBg: 'linear-gradient(160deg, #FFF4F9 0%, #FBC8DE 100%)', border: 'rgba(220, 130, 175, 0.55)',
    artBg:  'linear-gradient(135deg, #FFE0EE 0%, #F5BCD8 60%, #F4DCFB 100%)' },
  { day: 'วันพุธ',     en: 'Wed',   color: 'เขียว',   hex: '#9BC8A8',
    cardBg: 'linear-gradient(160deg, #F1FAF3 0%, #C9E6D2 100%)', border: 'rgba(120, 178, 140, 0.55)',
    artBg:  'linear-gradient(135deg, #E1F4E8 0%, #C2E2D0 60%, #ECE0FA 100%)' },
  { day: 'วันพฤหัสบดี', en: 'Thu', color: 'ส้ม',     hex: '#E8B07A',
    cardBg: 'linear-gradient(160deg, #FFF6EE 0%, #FAD8B8 100%)', border: 'rgba(216, 152, 100, 0.55)',
    artBg:  'linear-gradient(135deg, #FFE8D2 0%, #FACDA8 60%, #F4DCFB 100%)' },
  { day: 'วันศุกร์',   en: 'Fri',   color: 'ฟ้า',     hex: '#9BB8E0',
    cardBg: 'linear-gradient(160deg, #F1F6FE 0%, #C9DAF1 100%)', border: 'rgba(120, 152, 200, 0.55)',
    artBg:  'linear-gradient(135deg, #E0EBFA 0%, #C2D5EF 60%, #ECE0FA 100%)' },
  { day: 'วันเสาร์',   en: 'Sat',   color: 'ม่วง',    hex: '#A88BCC',
    cardBg: 'linear-gradient(160deg, #F8F3FE 0%, #DCC7F1 100%)', border: 'rgba(140, 110, 184, 0.6)',
    artBg:  'linear-gradient(135deg, #ECE0FA 0%, #D4BEEC 60%, #FCE6F1 100%)' },
];

// ── helpers ─────────────────────────────────────────────────────────────────
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const todayThai = () => {
  const months = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน',
                  'กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  const days = ['วันอาทิตย์','วันจันทร์','วันอังคาร','วันพุธ','วันพฤหัสบดี','วันศุกร์','วันเสาร์'];
  const d = new Date();
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`;
};

// ── Star ornament SVGs ───────────────────────────────────────────────────────
function StarCluster() {
  return (
    <svg viewBox="0 0 100 140" fill="none" preserveAspectRatio="xMidYMid meet">
      <g fill="#A88BCC" stroke="#A88BCC">
        <path d="M20 28 L24 36 L32 40 L24 44 L20 52 L16 44 L8 40 L16 36 Z" opacity="0.9"/>
        <path d="M62 12 L65 18 L71 21 L65 24 L62 30 L59 24 L53 21 L59 18 Z" opacity="0.7"/>
        <path d="M48 70 L51 76 L57 79 L51 82 L48 88 L45 82 L39 79 L45 76 Z" opacity="0.8"/>
        <path d="M78 56 L80 60 L84 62 L80 64 L78 68 L76 64 L72 62 L76 60 Z" opacity="0.6"/>
        <path d="M30 92 L32 96 L36 98 L32 100 L30 104 L28 100 L24 98 L28 96 Z" opacity="0.7"/>
        <circle cx="74" cy="100" r="2" opacity="0.6"/>
        <circle cx="14" cy="76" r="1.5" opacity="0.5"/>
        <circle cx="86" cy="32" r="1.6" opacity="0.6"/>
        <path d="M88 88 L90 92 L94 94 L90 96 L88 100 L86 96 L82 94 L86 92 Z" opacity="0.5"/>
      </g>
    </svg>
  );
}

function Leaf({ flip }) {
  return (
    <svg viewBox="0 0 80 200" fill="none" preserveAspectRatio="xMidYMid meet"
         style={flip ? { transform: 'scaleX(-1)' } : null}>
      <g stroke="#7B5FB8" fill="#7B5FB8" opacity="0.85">
        <path d="M40 20 Q32 60 40 100 Q48 140 40 180" stroke="#7B5FB8" strokeWidth="1.5" fill="none"/>
        <ellipse cx="32" cy="48" rx="14" ry="6" transform="rotate(-22 32 48)" opacity="0.7"/>
        <ellipse cx="50" cy="68" rx="14" ry="6" transform="rotate(20 50 68)" opacity="0.7"/>
        <ellipse cx="30" cy="92" rx="14" ry="6" transform="rotate(-22 30 92)" opacity="0.7"/>
        <ellipse cx="52" cy="116" rx="14" ry="6" transform="rotate(22 52 116)" opacity="0.7"/>
        <ellipse cx="32" cy="142" rx="14" ry="6" transform="rotate(-20 32 142)" opacity="0.7"/>
        <ellipse cx="48" cy="166" rx="12" ry="5" transform="rotate(20 48 166)" opacity="0.7"/>
      </g>
    </svg>
  );
}

function Constellation({ type }) {
  if (type === 1) {
    return (
      <svg viewBox="0 0 200 200" fill="none" preserveAspectRatio="xMidYMid meet">
        <g stroke="rgba(123, 95, 184, 0.6)" strokeWidth="2" strokeDasharray="3 4">
          <path d="M30 150 L80 110 L140 130 L170 60 L120 40 L70 70 Z" />
        </g>
        <g fill="rgba(123, 95, 184, 0.8)">
          <circle cx="30" cy="150" r="3" />
          <circle cx="80" cy="110" r="4" />
          <circle cx="140" cy="130" r="3" />
          <circle cx="170" cy="60" r="5" />
          <circle cx="120" cy="40" r="3" />
          <circle cx="70" cy="70" r="4" />
        </g>
        <g fill="#fff" opacity="0.9">
          <circle cx="170" cy="60" r="2" />
          <circle cx="80" cy="110" r="1.5" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 200" fill="none" preserveAspectRatio="xMidYMid meet">
      <g stroke="rgba(123, 95, 184, 0.6)" strokeWidth="2" strokeDasharray="2 4">
        <path d="M50 60 L100 80 L150 40 L130 110 L160 160 L100 130 L40 150 L70 100 Z" />
      </g>
      <g fill="rgba(123, 95, 184, 0.8)">
        <circle cx="50" cy="60" r="3" />
        <circle cx="100" cy="80" r="4" />
        <circle cx="150" cy="40" r="3" />
        <circle cx="130" cy="110" r="5" />
        <circle cx="160" cy="160" r="4" />
        <circle cx="100" cy="130" r="5" />
        <circle cx="40" cy="150" r="3" />
        <circle cx="70" cy="100" r="4" />
      </g>
      <g fill="#fff" opacity="0.9">
        <circle cx="130" cy="110" r="2" />
        <circle cx="100" cy="130" r="2" />
      </g>
    </svg>
  );
}

function BgStars() {
  return (
    <div className="bg-stars" aria-hidden="true">
      <div className="constellation c-1" style={{ position: 'absolute' }}><Constellation type={1}/></div>
      <div className="constellation c-2" style={{ position: 'absolute' }}><Constellation type={2}/></div>
      <div className="constellation c-3" style={{ position: 'absolute' }}><Constellation type={1}/></div>
      <div className="corner-tl" style={{ position: 'absolute' }}><StarCluster/></div>
      <div className="corner-tr" style={{ position: 'absolute' }}><StarCluster/></div>
      <div className="corner-bl" style={{ position: 'absolute' }}><StarCluster/></div>
      <div className="corner-br" style={{ position: 'absolute' }}><StarCluster/></div>
      <div className="leaf-l" style={{ position: 'absolute' }}><Leaf/></div>
      <div className="leaf-r" style={{ position: 'absolute' }}><Leaf flip/></div>
    </div>
  );
}

// ── Card back ────────────────────────────────────────────────────────────────
function CardBack({ pattern }) {
  const emoji = { sparkle: '✨', moon: '🌙', star: '⭐' }[pattern] || '✨';
  return (
    <div className="card-back-inner">
      <span className="card-back-corner tl" aria-hidden="true">✦</span>
      <span className="card-back-corner tr" aria-hidden="true">✧</span>
      <span className="card-back-emoji" aria-hidden="true">{emoji}</span>
      <span className="card-back-corner bl" aria-hidden="true">✧</span>
      <span className="card-back-corner br" aria-hidden="true">✦</span>
    </div>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ onStart, deckMeta, birthMeta }) {
  return (
    <header className="hero">
      <div className="hero-blob" aria-hidden="true" />
      <p className="kicker">✦ ความเชื่อ · โชคชะตา · แรงบันดาลใจ ✦</p>
      <h1 className="hero-display">
        Belief<span className="hero-display-amp"> </span>
      </h1>
      <p className="hero-sub-th">ไพ่ประจำวันเพื่อจิตใจที่ชัดเจน</p>
      <p className="hero-sub">
        หยุดสักครู่ หายใจเข้าลึกๆ แล้วให้ไพ่หนึ่งใบนำทางคุณในวันนี้
      </p>
      <p className="hero-date">{todayThai()}</p>

      <div className="hero-deck-tag">
        <span className="hero-deck-icon" aria-hidden="true">{deckMeta.icon}</span>
        <span>คอลเลกชัน · {deckMeta.label}</span>
        {birthMeta && (
          <>
            <span className="hero-tag-dot">·</span>
            <span className="hero-tag-pill" style={{ background: birthMeta.hex + '33', color: birthMeta.hex }}>
              เกิด{birthMeta.day}
            </span>
          </>
        )}
      </div>

      <button className="btn-primary" onClick={onStart}>
        <span>เลือกไพ่ประจำวันของคุณ</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p className="hero-hint">การ์ดดูดวงเชิงสัญลักษณ์ · เพื่อแรงบันดาลใจประจำวัน</p>
    </header>
  );
}

// ── Card draw stage ──────────────────────────────────────────────────────────
function CardStage({ deck, count, backPattern, speed, onPick, picked, phase }) {
  return (
    <div className="stage">
      <p className="stage-prompt" data-show={phase === 'choose' ? '1' : '0'}>
        ✦ ตั้งใจถามคำถามในใจ แล้วเลือกไพ่หนึ่งใบ ✦
      </p>

      <div className="card-row" data-phase={phase} data-count={count}>
        {deck.slice(0, count).map((card, i) => {
          const isPicked = picked?.id === card.id;
          return (
            <button
              key={card.id}
              className="card-slot"
              data-state={
                phase === 'shuffle' ? 'stacked'
                : phase === 'spread' ? 'spread'
                : phase === 'choose' ? 'spread'
                : isPicked ? 'picked' : 'fading'
              }
              data-flipping={phase === 'flipping' && isPicked ? '1' : '0'}
              data-flipped={phase === 'reveal' && isPicked ? '1' : '0'}
              style={{
                '--i': i,
                '--n': count,
                '--delay': `${i * 80 / speed}ms`,
                '--center-offset': `calc((var(--n) - 1) / 2 - ${i})`,
              }}
              disabled={phase !== 'choose'}
              onClick={() => phase === 'choose' && onPick(card)}
              aria-label={`ไพ่ใบที่ ${i + 1}`}
            >
              <div className="card-inner">
                <div className="card-face card-back">
                  <CardBack pattern={backPattern} />
                </div>
                <div className="card-face card-front">
                  <div className="card-front-inner">
                    <span className="card-front-corner tl" aria-hidden="true">✦</span>
                    <span className="card-front-corner tr" aria-hidden="true">✧</span>
                    <span className="card-emoji" aria-hidden="true">{card.emoji}</span>
                    <span className="card-front-corner bl" aria-hidden="true">✧</span>
                    <span className="card-front-corner br" aria-hidden="true">✦</span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Result IG-card ───────────────────────────────────────────────────────────
function ResultCard({ card, dateStr, onReset, onShare, sharing, deckMeta, birthMeta }) {
  return (
    <div className="result-wrap">
      <div className="ig-card" id="share-target">
        <div className="ig-head">
          <div className="ig-avatar" aria-hidden="true">✦</div>
          <div className="ig-head-text">
            <p className="ig-handle">belief.fortune</p>
            <p className="ig-date">{dateStr}</p>
          </div>
          <span className="ig-dots" aria-hidden="true">•••</span>
        </div>

        <div className="ig-art" style={{ '--art-bg': 'var(--art-bg)' }}>
          <svg className="ig-art-stars" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <g fill="currentColor" style={{color: 'rgba(123,95,184,0.5)'}}>
              <path d="M12 18 L14 22 L18 24 L14 26 L12 30 L10 26 L6 24 L10 22 Z"/>
              <path d="M82 14 L84 18 L88 20 L84 22 L82 26 L80 22 L76 20 L80 18 Z"/>
              <path d="M88 78 L90 82 L94 84 L90 86 L88 90 L86 86 L82 84 L86 82 Z"/>
              <path d="M14 82 L16 86 L20 88 L16 90 L14 94 L12 90 L8 88 L12 86 Z"/>
              <circle cx="48" cy="10" r="0.8"/>
              <circle cx="92" cy="50" r="0.8"/>
              <circle cx="8" cy="52" r="0.8"/>
              <circle cx="50" cy="92" r="0.8"/>
            </g>
          </svg>
          <div className="ig-art-emoji" aria-hidden="true">{card.emoji}</div>
          <p className="ig-art-keyword">{card.keyword}</p>
        </div>

        <div className="ig-body">
          <div className="ig-name-row">
            <h2 className="ig-name">{card.name}</h2>
            <span className="ig-sub">{card.sub}</span>
          </div>
          <p className="ig-fortune">{card.fortune}</p>

          <div className="ig-divider" />

          <div className="ig-meta">
            <div>
              <p className="ig-meta-lbl">คำแนะนำ</p>
              <p className="ig-meta-val">{card.advice}</p>
            </div>
            <div>
              <p className="ig-meta-lbl">สีมงคล</p>
              <p className="ig-meta-val">{birthMeta ? birthMeta.color : card.lucky.color}</p>
            </div>
            <div>
              <p className="ig-meta-lbl">เลขนำโชค</p>
              <p className="ig-meta-val">{card.lucky.number}</p>
            </div>
          </div>
        </div>

        <div className="ig-foot">
          <span className="ig-foot-mark">✦ {deckMeta.label}</span>
          <span className="ig-foot-date">{dateStr}</span>
        </div>
      </div>

      <div className="result-actions">
        <button className="btn-secondary" onClick={onShare} disabled={sharing}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v8M8 2L5 5M8 2l3 3M3 10v3a1 1 0 001 1h8a1 1 0 001-1v-3"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>{sharing ? 'กำลังบันทึก...' : 'บันทึกเป็นรูป (Story)'}</span>
        </button>
        <button className="btn-primary" onClick={onReset}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8a6 6 0 1011-3.5M13 2v3h-3" stroke="currentColor" strokeWidth="1.5"
                  strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>เลือกใหม่อีกครั้ง</span>
        </button>
      </div>
    </div>
  );
}

// ── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [phase, setPhase] = useState('hero');
  const [deck, setDeck] = useState([]);
  const [picked, setPicked] = useState(null);
  const [sharing, setSharing] = useState(false);
  const dateStr = useMemo(todayThai, []);

  const deckMeta = DECKS[t.deckId] || DECKS.celestial;
  const birthMeta = t.useBirthday ? BIRTHDAY[t.birthDay] : null;

  const palette = birthMeta
    ? { cardBg: birthMeta.cardBg, cardBorder: birthMeta.border, artBg: birthMeta.artBg }
    : { cardBg: deckMeta.cardBg, cardBorder: deckMeta.cardBorder, artBg: deckMeta.artBg };

  const start = () => {
    setDeck(shuffle(window.FORTUNE_CARDS));
    setPicked(null);
    setPhase('shuffle');
    const speed = t.speed;
    setTimeout(() => setPhase('spread'), 900 / speed);
    setTimeout(() => setPhase('choose'), 1700 / speed);
  };

  const pick = (card) => {
    setPicked(card);
    setPhase('flipping');
    setTimeout(() => setPhase('reveal'), 900 / t.speed);
  };

  const reset = () => { setPhase('hero'); setPicked(null); };

  const share = async () => {
    setSharing(true);
    try {
      if (!window.html2canvas) {
        await new Promise((res, rej) => {
          const s = document.createElement('script');
          s.src = 'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js';
          s.onload = res; s.onerror = rej;
          document.head.appendChild(s);
        });
      }
      const node = document.getElementById('share-target');
      const canvas = await window.html2canvas(node, { backgroundColor: null, scale: 2, useCORS: true });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `belief-${picked.id}-${Date.now()}.png`;
      a.click();
    } catch (e) { console.warn('share failed', e); }
    finally { setSharing(false); }
  };

  return (
    <div className="app" style={{
      '--speed': t.speed,
      '--card-bg': palette.cardBg,
      '--card-border': palette.cardBorder,
      '--art-bg': palette.artBg,
    }}>
      <div className="bg-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
      </div>
      <BgStars />

      <main className="main">
        {phase === 'hero' && <Hero onStart={start} deckMeta={deckMeta} birthMeta={birthMeta} />}

        {phase !== 'hero' && phase !== 'reveal' && (
          <div className="draw-screen">
            <button className="link-back" onClick={reset} aria-label="ย้อนกลับ">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5"
                      strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>ย้อนกลับ</span>
            </button>
            <CardStage deck={deck} count={t.cardCount} backPattern={t.backPattern}
                       speed={t.speed} onPick={pick} picked={picked} phase={phase} />
          </div>
        )}

        {phase === 'reveal' && picked && (
          <ResultCard card={picked} dateStr={dateStr} onReset={start}
                      onShare={share} sharing={sharing}
                      deckMeta={deckMeta} birthMeta={birthMeta} />
        )}
      </main>

      <footer className="foot">
        <span>✦ Belief · ไพ่ดูดวงประจำวัน · เพื่อแรงบันดาลใจ ✦</span>
      </footer>

      <TweaksPanel title="ปรับแต่ง">
        <TweakSection label="คอลเลกชันไพ่" />
        <TweakRadio label="ชุดไพ่" value={t.deckId}
                    options={[
                      { value: 'celestial', label: '✨ จักรวาล' },
                      { value: 'botanical', label: '🌸 ดอกไม้' },
                      { value: 'classic',   label: '🌙 คลาสสิก' },
                    ]}
                    onChange={(v) => setTweak('deckId', v)} />

        <TweakSection label="สีตามวันเกิด" />
        <TweakToggle label="ใช้สีตามวันเกิด" value={t.useBirthday}
                     onChange={(v) => setTweak('useBirthday', v)} />
        {t.useBirthday && (
          <TweakSelect label="วันเกิด" value={String(t.birthDay)}
                       options={BIRTHDAY.map((b, i) => ({
                         value: String(i),
                         label: `${b.day} (${b.color})`,
                       }))}
                       onChange={(v) => setTweak('birthDay', Number(v))} />
        )}

        <TweakSection label="การ์ด" />
        <TweakSlider label="จำนวนไพ่ที่เห็น" value={t.cardCount}
                     min={3} max={10} unit=" ใบ"
                     onChange={(v) => setTweak('cardCount', v)} />
        <TweakRadio label="หลังไพ่" value={t.backPattern}
                    options={[
                      { value: 'sparkle', label: '✨' },
                      { value: 'moon', label: '🌙' },
                      { value: 'star', label: '⭐' },
                    ]}
                    onChange={(v) => setTweak('backPattern', v)} />

        <TweakSection label="แอนิเมชัน" />
        <TweakRadio label="ความเร็ว" value={t.speed}
                    options={[
                      { value: 0.7, label: 'ช้า' },
                      { value: 1, label: 'ปกติ' },
                      { value: 1.5, label: 'เร็ว' },
                    ]}
                    onChange={(v) => setTweak('speed', v)} />

        <TweakSection label="การกระทำ" />
        <TweakButton label="สับไพ่ใหม่" onClick={start} secondary />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
