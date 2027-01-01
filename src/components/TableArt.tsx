// Столы на схеме, вид строго сверху: скатерть, сервировка, бархатные стулья, свеча и табличка с номером.
// Размеры в точках схемы, центр стола — ноль. Одна точка — примерно 3 см, стулья у всех столов одинаковые.

export type Look = "free" | "picked" | "busy" | "small";
export type Velvet = "wine" | "green";

const r = (v: number) => Number(v.toFixed(2));
const velvet: Record<Velvet, string> = { wine: "#7a2433", green: "#2c5a46" };
/** Круглый стол на четверых и прямоугольный на шестерых. Остальные появятся после одобрения. */
const round = { radius: 20 };
const long = { w: 60, h: 32, step: 18.8 };

type Seat = { x: number; y: number; angle: number };
type Shape = { kind: "round"; radius: number } | { kind: "long"; w: number; h: number };

function layout(seats: 4 | 6): { shape: Shape; chairs: Seat[] } {
  if (seats === 4) {
    const chairs = [45, 135, 225, 315].map((a) => ({ x: r(round.radius * Math.sin((a * Math.PI) / 180)), y: r(-round.radius * Math.cos((a * Math.PI) / 180)), angle: a + 180 }));
    return { shape: { kind: "round", radius: round.radius }, chairs };
  }
  const row = [-1, 0, 1].map((i) => r(i * long.step));
  return { shape: { kind: "long", w: long.w, h: long.h }, chairs: [...row.map((x) => ({ x, y: -long.h / 2, angle: 180 })), ...row.map((x) => ({ x, y: long.h / 2, angle: 0 }))] };
}

/** Точки по краю стола вместе с направлением наружу. */
function rim(shape: Shape, count: number) {
  if (shape.kind === "round")
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return { x: shape.radius * Math.cos(a), y: shape.radius * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
    });
  const c = 4;
  const [hw, hh] = [shape.w / 2 - c, shape.h / 2 - c];
  const arc = (Math.PI / 2) * c;
  const total = 4 * (hw + hh) + 4 * arc;
  const sides = [
    { x: -hw, y: -hh - c, dx: 1, dy: 0, len: 2 * hw, from: -Math.PI / 2, cx: hw, cy: -hh },
    { x: hw + c, y: -hh, dx: 0, dy: 1, len: 2 * hh, from: 0, cx: hw, cy: hh },
    { x: hw, y: hh + c, dx: -1, dy: 0, len: 2 * hw, from: Math.PI / 2, cx: -hw, cy: hh },
    { x: -hw - c, y: hh, dx: 0, dy: -1, len: 2 * hh, from: Math.PI, cx: -hw, cy: -hh },
  ];
  return Array.from({ length: count }, (_, i) => {
    let at = (i / count) * total;
    for (const s of sides) {
      if (at < s.len) return { x: s.x + s.dx * at, y: s.y + s.dy * at, nx: s.dy, ny: -s.dx };
      at -= s.len;
      if (at < arc) {
        const a = s.from + at / c;
        return { x: s.cx + c * Math.cos(a), y: s.cy + c * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
      }
      at -= arc;
    }
    return { x: sides[0].x, y: sides[0].y, nx: 0, ny: -1 };
  });
}

/** Край скатерти мягкими волнами и складки, которые от него идут к столу. */
function cloth(shape: Shape) {
  const waves = shape.kind === "round" ? 22 : 30;
  const points = rim(shape, waves * 2).map((p, i) => {
    // Волны чуть разной глубины: ровный узор похож на шестерёнку, а не на ткань.
    const out = i % 2 ? 1.25 + 0.35 * Math.sin(i * 2.3) : 0.25;
    return { ...p, ox: p.x + p.nx * out, oy: p.y + p.ny * out };
  });
  const n = points.length;
  const mid = (i: number) => `${r((points[i].ox + points[(i + 1) % n].ox) / 2)} ${r((points[i].oy + points[(i + 1) % n].oy) / 2)}`;
  const edge = `M${mid(n - 1)}${points.map((p, i) => `Q${r(p.ox)} ${r(p.oy)} ${mid(i)}`).join("")}Z`;
  // Каждая складка — узкий клин: широкий у края, сходит на нет у столешницы.
  const folds = (odd: number, half: number, inner: number) =>
    points.filter((_, i) => i % 2 === odd).map((p, i) => {
      const deep = inner * (1 + 0.3 * Math.sin(i * 1.7));
      const at = (along: number, away: number) => `${r(p.x - p.ny * along + p.nx * away)} ${r(p.y + p.nx * along + p.ny * away)}`;
      const rimAt = odd ? 0.6 : 0.2;
      return `M${at(-half, rimAt)}Q${at(-half * 0.3, -deep * 0.4)} ${at(0, -deep)}Q${at(half * 0.3, -deep * 0.4)} ${at(half, rimAt)}Z`;
    }).join("");
  return { edge, wide: folds(0, 1.25, 3.4), dark: folds(0, 0.55, 2.6), bright: folds(1, 0.9, 1.2) };
}

/** Общие детали. Вставляется один раз в начало схемы. */
export function TableArtDefs({ id }: { id: string }) {
  return (
    <defs>
      {/* Стул: перед нулевой линией он задвинут под стол, спинка снаружи. Цвет бархата приходит через currentColor. */}
      <g id={`${id}chair`}>
        <path d="M-7.6 5C-8 12.4 -4.6 14.6 0.8 14.6C6.2 14.6 10 12.6 9.8 5Z" fill="#000" fillOpacity="0.38" />
        <path d="M-6.4 -6H6.4Q7.8 -6 7.7 -4.5L7.1 7Q6.9 9.2 4.9 9.2H-4.9Q-6.9 9.2 -7.1 7L-7.7 -4.5Q-7.8 -6 -6.4 -6Z" fill="currentColor" />
        <ellipse cy="2.4" rx="6.6" ry="6" fill={`url(#${id}sheen)`} />
        <path d="M-5.5 -4L-5.2 6.2Q-5 7.6 -3.8 7.6H3.8Q5 7.6 5.2 6.2L5.5 -4" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="0.5" />
        <path d="M-8.4 3.4C-9 10.6 -5 12.8 0 12.8C5 12.8 9 10.6 8.4 3.4C8.3 2.3 6.5 2.3 6.4 3.6C6.3 7.9 3.6 9.2 0 9.2C-3.6 9.2 -6.3 7.9 -6.4 3.6C-6.5 2.3 -8.3 2.3 -8.4 3.4Z" fill="currentColor" stroke="#d9b56f" strokeWidth="0.55" />
        <path d="M-7.3 4.4C-7.4 9.4 -4.3 11.2 0 11.2C4.3 11.2 7.4 9.4 7.3 4.4" fill="none" stroke="#fff" strokeOpacity="0.26" strokeWidth="0.9" strokeLinecap="round" />
      </g>
      {/* Одно место: тарелка, вилка слева, нож справа, бокал. Гость сидит снизу. */}
      <g id={`${id}plate`}>
        <circle cx="0.4" cy="0.6" r="3.9" fill="#6b5836" fillOpacity="0.35" />
        <circle r="3.7" fill="#fffefa" stroke="#c2a565" strokeWidth="0.45" />
        <circle r="2.5" fill="#f3ecdc" stroke="#d6c59b" strokeWidth="0.35" />
      </g>
      <g id={`${id}cutlery`} fill="none" stroke="#7e7a6c" strokeLinecap="round">
        <path d="M-5.4 3.2V-0.6M-6.1 -3V-1.4Q-6.1 -0.6 -5.4 -0.6Q-4.7 -0.6 -4.7 -1.4V-3M-5.4 -3V-0.6" strokeWidth="0.45" />
        <path d="M5.3 3.2V0.4" strokeWidth="0.7" />
        <path d="M5.3 0.4V-3Q6.2 -1.6 5.9 0.4Z" strokeWidth="0.35" fill="#a9a594" />
        <circle cx="8" cy="-1.6" r="1.5" fill="#fff" fillOpacity="0.55" stroke="#8f9c98" strokeWidth="0.4" />
        <circle cx="8" cy="-1.6" r="0.65" stroke="none" fill="#8d2a3c" fillOpacity="0.85" />
      </g>
      {/* Свеча в стеклянном подсвечнике. */}
      <g id={`${id}candle`}>
        <circle r="11" fill={`url(#${id}fire)`} />
        <circle r="2.7" fill="#b98d45" stroke="#7d5a22" strokeWidth="0.4" />
        <circle r="1.9" fill="#fff6df" />
        <ellipse rx="0.9" ry="1.25" fill="#ff9d2e" />
        <ellipse cy="0.2" rx="0.45" ry="0.75" fill="#fffbe6" />
      </g>
      <g id={`${id}flower`} transform="scale(0.85)">
        <path d="M-3.3 1.2Q-1.5 -0.8 0 0Q1.5 0.8 3.3 -1.2M-1.2 -3.3Q0.8 -1.5 0 0Q-0.8 1.5 1.2 3.3" fill="none" stroke="#4c7a5c" strokeWidth="1.3" strokeLinecap="round" />
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-1.5" rx="1.15" ry="1.5" transform={`rotate(${a})`} fill="#b23a50" stroke="#7a2433" strokeWidth="0.25" />)}
        <circle r="0.8" fill="#f0cd7c" />
      </g>
      <radialGradient id={`${id}fire`}>
        <stop offset="0" stopColor="#ffd27a" stopOpacity="0.95" />
        <stop offset="0.4" stopColor="#ffc35c" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ffc35c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}sheen`}>
        <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}light`}>
        <stop offset="0.3" stopColor="#f6cc80" stopOpacity="0.5" />
        <stop offset="1" stopColor="#f6cc80" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}cream`} cx="0.45" cy="0.4" r="0.75">
        <stop offset="0" stopColor="#fdf7ea" />
        <stop offset="0.7" stopColor="#f3e8d1" />
        <stop offset="1" stopColor="#e3d2af" />
      </radialGradient>
      <linearGradient id={`${id}brass`} x2="0.6" y2="1">
        <stop offset="0" stopColor="#fbe7b0" />
        <stop offset="0.5" stopColor="#dcb766" />
        <stop offset="1" stopColor="#b58a40" />
      </linearGradient>
    </defs>
  );
}

/** Один стол. word — слово на табличке занятого стола, на языке страницы. */
export function TableArt({ id, number, seats, look, word, color = "wine" }: { id: string; number: number; seats: 4 | 6; look: Look; word: string; color?: Velvet }) {
  const { shape, chairs } = layout(seats);
  const { edge, wide, dark, bright } = cloth(shape);
  const busy = look === "busy";
  const pale = look === "small";
  const lit = look === "free" || look === "picked";
  const use = (name: string) => `#${id}${name}`;
  const inset = (by: number) =>
    shape.kind === "round" ? <circle r={shape.radius - by} /> : <rect x={-shape.w / 2 + by} y={-shape.h / 2 + by} width={shape.w - by * 2} height={shape.h - by * 2} rx={Math.max(1, 4 - by)} />;
  const [rx, ry] = shape.kind === "round" ? [shape.radius, shape.radius] : [shape.w / 2, shape.h / 2];
  // Тарелка стоит ровно напротив стула, на 6,3 точки внутрь от края.
  const plates = chairs.map(({ x, y, angle }) => `translate(${r(x + Math.sin((angle * Math.PI) / 180) * 6.3)} ${r(y - Math.cos((angle * Math.PI) / 180) * 6.3)}) rotate(${angle})`);
  const candles = shape.kind === "round" ? [[0, -11.6]] : [[-18.8, 0]];
  const flowers = shape.kind === "round" ? [[0, 11.2]] : [[18.8, 0]];

  return (
    <>
      {lit && <ellipse rx={rx + 22} ry={ry + 22} fill={`url(${use("light")})`} />}
      <g opacity={pale ? 0.4 : 1}>
        {/* Мягкая тень на полу: три слоя вместо размытия, так легче телефону. */}
        {[3.5, 2, 0.5].map((grow) => (
          <g key={grow} transform="translate(2 3.2)" fill="#000" fillOpacity="0.2">
            {inset(-grow)}
          </g>
        ))}
        {chairs.map(({ x, y, angle }, i) => (
          <use key={i} href={use("chair")} transform={`translate(${x} ${y}) rotate(${angle})`} color={busy ? "#2b2a2a" : pale ? "#6b6f6a" : velvet[color]} opacity={busy ? 0.85 : 1} />
        ))}

        {/* Скатерть: свисающий край в складках и сама столешница. */}
        <path d={edge} fill={busy ? "#1d2320" : "#dccba7"} stroke={busy ? "#0b0f0d" : "#9b8458"} strokeWidth="0.35" />
        <g fill={busy ? "#2a322d" : `url(${use("cream")})`}>{inset(1.2)}</g>
        <path d={wide} fill={busy ? "#000" : "#8a6f3f"} fillOpacity="0.15" />
        <path d={dark} fill={busy ? "#000" : "#8a6f3f"} fillOpacity="0.2" />
        <path d={bright} fill={busy ? "#5a645e" : "#fffdf6"} fillOpacity={busy ? 0.2 : 0.38} />

        {!busy &&
          plates.map((at) => (
            <g key={at} transform={at}>
              <use href={use("plate")} />
              <use href={use("cutlery")} className="fine" />
            </g>
          ))}
        {!busy && flowers.map(([x, y]) => <use key={`${x} ${y}`} href={use("flower")} x={x} y={y} className="fine" />)}
      </g>
      {lit && candles.map(([x, y]) => <use key={`${x} ${y}`} href={use("candle")} x={x} y={y} />)}

      {look === "picked" && (
        <g fill="none">
          <g stroke="#ffd35e" strokeOpacity="0.35" strokeWidth="6">{inset(-2.6)}</g>
          <g stroke="#ffdc7a" strokeWidth="2.4">{inset(-2.4)}</g>
        </g>
      )}
      {pale && <g fill="none" stroke="#a9b0a6" strokeWidth="1.1" strokeDasharray="3.5 2.8">{inset(-2.4)}</g>}

      {/* Табличка. У занятого стола на ней ещё и слово. */}
      {busy ? (
        <g>
          <rect x="-16" y="-12" width="32" height="24" rx="2.2" fill="#0a0e0c" stroke="#b58a40" strokeWidth="0.9" />
          <text y="-1.4" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#e3cd9c">{number}</text>
          <text y="8.4" textAnchor="middle" fontSize="9" fontWeight="500" fill="#cfd4cc">{word}</text>
        </g>
      ) : (
        <g>
          <rect x="-9" y="-5.2" width="19" height="12" rx="1.8" fill="#4a381a" fillOpacity="0.4" />
          <rect x="-9.5" y="-6" width="19" height="12" rx="1.8" fill={pale ? "#39423d" : `url(${use("brass")})`} stroke={pale ? "#a9b0a6" : "#7d5a22"} strokeWidth="0.6" />
          <text y="4.5" textAnchor="middle" fontSize="12.6" fontWeight="700" fill={pale ? "#dfe3dc" : "#1b1307"}>{number}</text>
        </g>
      )}
    </>
  );
}
