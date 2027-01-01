import type { ReactNode } from "react";
import { layout, near, sofa as sofaSize, type Layout } from "@/lib/hall";
import type { Form } from "@content/tables";

// Столы на схеме, вид строго сверху: скатерть или тёмное дерево, сервировка, бархатные стулья, диваны, свеча и табличка с номером.
// Размеры в точках схемы, центр стола — ноль.

/** small — мест меньше, чем гостей. soon и closed бывают только в панели: скоро придут гости, стол закрыт рестораном. */
export type TableState = "free" | "picked" | "busy" | "small" | "soon" | "closed";
export type Velvet = "wine" | "green";

const velvet: Record<Velvet, string> = { wine: "#7a2433", green: "#2c5a46" };
type Shape = Pick<Layout, "round" | "w" | "h">;

/** Точки по краю стола вместе с направлением наружу. */
function rim({ round, w, h }: Shape, count: number) {
  if (round)
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return { x: (w / 2) * Math.cos(a), y: (w / 2) * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
    });
  const c = 4;
  const [hw, hh] = [w / 2 - c, h / 2 - c];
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
  const waves = Math.round((shape.round ? Math.PI * shape.w : 2 * (shape.w + shape.h)) / 5.9);
  const points = rim(shape, waves * 2).map((p, i) => {
    // Волны чуть разной глубины: ровный узор похож на шестерёнку, а не на ткань.
    const out = i % 2 ? 1.25 + 0.35 * Math.sin(i * 2.3) : 0.25;
    return { ...p, ox: p.x + p.nx * out, oy: p.y + p.ny * out };
  });
  const n = points.length;
  const mid = (i: number) => `${near((points[i].ox + points[(i + 1) % n].ox) / 2)} ${near((points[i].oy + points[(i + 1) % n].oy) / 2)}`;
  const edge = `M${mid(n - 1)}${points.map((p, i) => `Q${near(p.ox)} ${near(p.oy)} ${mid(i)}`).join("")}Z`;
  // Каждая складка — узкий клин: широкий у края, сходит на нет у столешницы.
  const folds = (odd: number, half: number, inner: number) =>
    points.filter((_, i) => i % 2 === odd).map((p, i) => {
      const deep = inner * (1 + 0.3 * Math.sin(i * 1.7));
      const at = (along: number, away: number) => `${near(p.x - p.ny * along + p.nx * away)} ${near(p.y + p.nx * along + p.ny * away)}`;
      const rimAt = odd ? 0.6 : 0.2;
      return `M${at(-half, rimAt)}Q${at(-half * 0.3, -deep * 0.4)} ${at(0, -deep)}Q${at(half * 0.3, -deep * 0.4)} ${at(half, rimAt)}Z`;
    }).join("");
  return { edge, wide: folds(0, 1.25, 3.4), dark: folds(0, 0.55, 2.6), bright: folds(1, 0.9, 1.2) };
}

/** Общие детали. Вставляются один раз на страницу, в самом начале, и годятся для всех схем. */
export function TableArtDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
    <defs>
      {/* Стул: перед нулевой линией он задвинут под стол, спинка снаружи. Цвет бархата приходит через currentColor. */}
      <g id="table-chair">
        <path d="M-7.6 5C-8 12.4 -4.6 14.6 0.8 14.6C6.2 14.6 10 12.6 9.8 5Z" fill="#000" fillOpacity="0.38" />
        <path d="M-6.4 -6H6.4Q7.8 -6 7.7 -4.5L7.1 7Q6.9 9.2 4.9 9.2H-4.9Q-6.9 9.2 -7.1 7L-7.7 -4.5Q-7.8 -6 -6.4 -6Z" fill="currentColor" />
        <ellipse cy="2.4" rx="6.6" ry="6" fill="url(#table-sheen)" />
        <path d="M-5.5 -4L-5.2 6.2Q-5 7.6 -3.8 7.6H3.8Q5 7.6 5.2 6.2L5.5 -4" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="0.5" />
        <path d="M-8.4 3.4C-9 10.6 -5 12.8 0 12.8C5 12.8 9 10.6 8.4 3.4C8.3 2.3 6.5 2.3 6.4 3.6C6.3 7.9 3.6 9.2 0 9.2C-3.6 9.2 -6.3 7.9 -6.4 3.6C-6.5 2.3 -8.3 2.3 -8.4 3.4Z" fill="currentColor" stroke="#d9b56f" strokeWidth="0.55" />
        <path d="M-7.3 4.4C-7.4 9.4 -4.3 11.2 0 11.2C4.3 11.2 7.4 9.4 7.3 4.4" fill="none" stroke="#fff" strokeOpacity="0.26" strokeWidth="0.9" strokeLinecap="round" />
      </g>
      {/* Одно место: тарелка, вилка слева, нож справа, бокал. Гость сидит снизу. */}
      <g id="table-plate">
        <circle cx="0.4" cy="0.6" r="3.9" fill="#6b5836" fillOpacity="0.35" />
        <circle r="3.7" fill="#fffefa" stroke="#c2a565" strokeWidth="0.45" />
        <circle r="2.5" fill="#f3ecdc" stroke="#d6c59b" strokeWidth="0.35" />
      </g>
      <g id="table-cutlery" fill="none" stroke="#7e7a6c" strokeLinecap="round">
        <path d="M-5.4 3.2V-0.6M-6.1 -3V-1.4Q-6.1 -0.6 -5.4 -0.6Q-4.7 -0.6 -4.7 -1.4V-3M-5.4 -3V-0.6" strokeWidth="0.45" />
        <path d="M5.3 3.2V0.4" strokeWidth="0.7" />
        <path d="M5.3 0.4V-3Q6.2 -1.6 5.9 0.4Z" strokeWidth="0.35" fill="#a9a594" />
        <circle cx="8" cy="-1.6" r="1.5" fill="#fff" fillOpacity="0.55" stroke="#8f9c98" strokeWidth="0.4" />
        <circle cx="8" cy="-1.6" r="0.65" stroke="none" fill="#8d2a3c" fillOpacity="0.85" />
      </g>
      {/* Свеча в стеклянном подсвечнике. */}
      <g id="table-candle">
        <circle r="11" fill="url(#table-fire)" />
        <circle r="2.7" fill="#b98d45" stroke="#7d5a22" strokeWidth="0.4" />
        <circle r="1.9" fill="#fff6df" />
        <ellipse rx="0.9" ry="1.25" fill="#ff9d2e" />
        <ellipse cy="0.2" rx="0.45" ry="0.75" fill="#fffbe6" />
      </g>
      <g id="table-flower" transform="scale(0.85)">
        <path d="M-3.3 1.2Q-1.5 -0.8 0 0Q1.5 0.8 3.3 -1.2M-1.2 -3.3Q0.8 -1.5 0 0Q-0.8 1.5 1.2 3.3" fill="none" stroke="#4c7a5c" strokeWidth="1.3" strokeLinecap="round" />
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-1.5" rx="1.15" ry="1.5" transform={`rotate(${a})`} fill="#b23a50" stroke="#7a2433" strokeWidth="0.25" />)}
        <circle r="0.8" fill="#f0cd7c" />
      </g>
      <radialGradient id="table-fire">
        <stop offset="0" stopColor="#ffd27a" stopOpacity="0.95" />
        <stop offset="0.4" stopColor="#ffc35c" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ffc35c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="table-sheen">
        <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="table-light">
        <stop offset="0.3" stopColor="#f6cc80" stopOpacity="0.5" />
        <stop offset="1" stopColor="#f6cc80" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="table-cream" cx="0.45" cy="0.4" r="0.75">
        <stop offset="0" stopColor="#fdf7ea" />
        <stop offset="0.7" stopColor="#f3e8d1" />
        <stop offset="1" stopColor="#e3d2af" />
      </radialGradient>
      <linearGradient id="table-wood" x2="0.3" y2="1">
        <stop offset="0" stopColor="#6e4529" />
        <stop offset="0.5" stopColor="#55331d" />
        <stop offset="1" stopColor="#3b2213" />
      </linearGradient>
      <linearGradient id="table-brass" x2="0.6" y2="1">
        <stop offset="0" stopColor="#fbe7b0" />
        <stop offset="0.5" stopColor="#dcb766" />
        <stop offset="1" stopColor="#b58a40" />
      </linearGradient>
    </defs>
    </svg>
  );
}

/** Диван вдоль верхнего края стола: спинка, подлокотники, по подушке на каждое место и две маленькие по краям. */
function Sofa({ w, h, count, color, dim }: { w: number; h: number; count: number; color: string; dim: boolean }) {
  const edge = -h / 2;
  const full = w + sofaSize.arm * 2;
  const piping = dim ? "#4a4a44" : "#d9b56f";
  const cushion = (w - 1) / count;
  return (
    <g color={color}>
      <rect x={-full / 2 + 1} y={edge - sofaSize.out + 2.5} width={full + 1} height="20" rx="4.5" fill="#000" fillOpacity="0.35" />
      <rect x={-full / 2} y={edge - sofaSize.out} width={full} height="20" rx="4.5" fill="currentColor" />
      <rect x={-full / 2} y={edge - sofaSize.out} width={full} height="20" rx="4.5" fill="#000" fillOpacity="0.3" />
      {Array.from({ length: count }, (_, i) => {
        const x = near(-w / 2 + 0.5 + i * cushion);
        return (
          <g key={i}>
            <rect x={x + 0.3} y={edge - 9} width={near(cushion - 0.6)} height="14" rx="2.4" fill="currentColor" />
            <rect x={x + 0.3} y={edge - 9} width={near(cushion - 0.6)} height="14" rx="2.4" fill="url(#table-sheen)" stroke="#000" strokeOpacity="0.35" strokeWidth="0.5" />
            <rect x={x + 0.3} y={edge - 14.3} width={near(cushion - 0.6)} height="5.4" rx="2.6" fill="currentColor" stroke={piping} strokeOpacity="0.8" strokeWidth="0.45" />
            <path d={`M${near(x + 3)} ${edge - 12.8}H${near(x + cushion - 3)}`} stroke="#fff" strokeOpacity="0.28" strokeWidth="0.9" strokeLinecap="round" />
          </g>
        );
      })}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * (w / 2 + sofaSize.arm / 2 - 0.2)} ${edge})`}>
          <rect x="-2.3" y="-13.6" width="4.6" height="17" rx="2.3" fill="currentColor" stroke={piping} strokeWidth="0.55" />
          <path d="M0 -11V1" stroke="#fff" strokeOpacity="0.26" strokeWidth="0.9" strokeLinecap="round" />
          <rect x="-2.7" y="-2.7" width="5.4" height="5.4" rx="1.4" transform={`translate(${-side * 5.6} -7.2) rotate(${side * 18})`} fill={dim ? "#3b3b37" : "#d8b56c"} stroke={dim ? "#22221f" : "#8a6425"} strokeWidth="0.45" />
        </g>
      ))}
    </g>
  );
}

/** Один стол. words — слова на табличках занятого, скоро занятого и закрытого стола. */
export function TableArt({ id, seats, form = "round", turn, vip = false, wood = false, color = "wine", state, aimed = false, words }: {
  id?: number; seats: number; form?: Form; turn?: number; vip?: boolean; wood?: boolean; color?: Velvet; state: TableState; aimed?: boolean; words?: Partial<Record<TableState, string>>;
}) {
  const plan = layout(seats, form, { vip, turn });
  const dark = state === "busy";
  const pale = state === "small" || state === "closed";
  const word = words?.[state];
  const inset = (by: number) => (plan.round ? <circle r={plan.w / 2 - by} /> : <rect x={near(-plan.w / 2 + by)} y={near(-plan.h / 2 + by)} width={near(plan.w - by * 2)} height={near(plan.h - by * 2)} rx={Math.max(1, 4 - by)} />);
  const seatColor = dark ? "#2b2a2a" : pale ? "#6b6f6a" : velvet[color];
  const big = vip ? 1.25 : 1;

  return (
    <>
      <g opacity={pale ? 0.4 : 1}>
        {/* Мягкая тень на полу: три слоя вместо размытия, так легче телефону. */}
        {[3.5, 2, 0.5].map((grow) => (
          <g key={grow} transform="translate(2 3.2)" fill="#000" fillOpacity="0.2">
            {inset(-grow)}
          </g>
        ))}
        {plan.sofa > 0 && <Sofa w={plan.w} h={plan.h} count={plan.sofa} color={seatColor} dim={dark || pale} />}
        {plan.seats.map((s) => !s.onSofa && <use key={`${s.x} ${s.y}`} href="#table-chair" transform={`translate(${s.x} ${s.y}) rotate(${s.angle})${plan.scale < 1 ? ` scale(${near(plan.scale)})` : ""}`} color={seatColor} opacity={dark ? 0.85 : 1} />)}
        {wood ? <Wood shape={plan} dark={dark}>{inset}</Wood> : <Cloth shape={plan} dark={dark} gold={vip && !dark}>{inset}</Cloth>}

        {/* Тарелка ровно напротив стула. */}
        {!dark && state !== "closed" &&
          plan.seats.map((s) => {
            const a = (s.angle * Math.PI) / 180;
            return (
              <g key={`${s.x} ${s.y}`} transform={`translate(${near(s.x + Math.sin(a) * 6.3)} ${near(s.y - Math.cos(a) * 6.3)}) rotate(${s.angle})`}>
                <use href="#table-plate" />
                <use href="#table-cutlery" className="finest" />
              </g>
            );
          })}
        {!dark && state !== "closed" && plan.flowers.map(([x, y]) => <use key={`${x} ${y}`} href="#table-flower" transform={`translate(${x} ${y})`} className="fine" />)}
      </g>
      {(state === "free" || state === "picked") && plan.candles.map(([x, y]) => <use key={`${x} ${y}`} href="#table-candle" transform={`translate(${x} ${y})`} />)}

      {/* Выбранный стол в яркой золотой рамке, нажатый — в тонкой. */}
      {state === "picked" ? (
        <g fill="none">
          <g stroke="#ffd35e" strokeOpacity="0.35" strokeWidth="6">{inset(-2.6)}</g>
          <g stroke="#ffdc7a" strokeWidth="2.4">{inset(-2.4)}</g>
        </g>
      ) : aimed ? (
        <g fill="none" stroke="#fff3d6" strokeWidth="1.3">{inset(-2.2)}</g>
      ) : null}
      {(pale || state === "soon") && !aimed && <g fill="none" stroke={pale ? "#a9b0a6" : "#ffdc7a"} strokeWidth={pale ? 1.1 : 1.6} strokeDasharray="3.5 2.8">{inset(-2.4)}</g>}

      {id && <Plate id={id} word={word} look={state === "free" || state === "picked" || state === "soon" ? "brass" : dark ? "night" : "pale"} big={big} />}
    </>
  );
}

/** Скатерть: свисающий край в складках и сама столешница. gold — золотая кайма для VIP. */
function Cloth({ shape, dark, gold, children }: { shape: Shape; dark: boolean; gold: boolean; children: (by: number) => ReactNode }) {
  const { edge, wide, dark: folds, bright } = cloth(shape);
  return (
    <>
      <path d={edge} fill={dark ? "#1d2320" : "#dccba7"} stroke={dark ? "#0b0f0d" : "#9b8458"} strokeWidth="0.35" />
      <g fill={dark ? "#2a322d" : "url(#table-cream)"}>{children(1.2)}</g>
      <path d={wide} fill={dark ? "#000" : "#8a6f3f"} fillOpacity="0.15" />
      <path d={folds} fill={dark ? "#000" : "#8a6f3f"} fillOpacity="0.2" />
      <path d={bright} fill={dark ? "#5a645e" : "#fffdf6"} fillOpacity={dark ? 0.2 : 0.38} />
      {gold && <g fill="none" stroke="#c99a45" strokeWidth="0.9">{children(1.7)}</g>}
    </>
  );
}

/** Тёмное дерево без скатерти. */
function Wood({ shape: { w, h, round }, dark, children }: { shape: Shape; dark: boolean; children: (by: number) => ReactNode }) {
  const lines = round ? [] : [-0.34, -0.14, 0.1, 0.32].map((at, i) => `M${near(-w / 2 + 2)} ${near(h * at)}Q${near(-w / 6)} ${near(h * at + (i % 2 ? 1.6 : -1.4))} ${near(w / 8)} ${near(h * at)}T${near(w / 2 - 2)} ${near(h * at + 0.4)}`);
  return (
    <>
      <g fill={dark ? "#1b1613" : "url(#table-wood)"} stroke={dark ? "#3a332d" : "#2a170c"} strokeWidth="0.6">{children(0)}</g>
      <path d={lines.join("")} fill="none" stroke={dark ? "#000" : "#2a170c"} strokeOpacity="0.45" strokeWidth="0.6" />
      <g fill="none" stroke={dark ? "#4a423a" : "#a8774c"} strokeOpacity="0.75" strokeWidth="0.6">{children(1.3)}</g>
    </>
  );
}

/** Табличка с номером. Со словом она выше и шире. */
function Plate({ id, word, look, big }: { id: number; word?: string; look: "brass" | "night" | "pale"; big: number }) {
  const w = word ? Math.max(32, word.length * 5.4 + 5) : 21;
  const h = word ? 25 : 13;
  const c = { brass: ["url(#table-brass)", "#7d5a22", "#1b1307", "#1b1307"], night: ["#0a0e0c", "#b58a40", "#e3cd9c", "#cfd4cc"], pale: ["#39423d", "#a9b0a6", "#dfe3dc", "#dfe3dc"] }[look];
  return (
    <g transform={big > 1 ? `scale(${big})` : undefined}>
      <rect x={-w / 2 + 0.5} y={-h / 2 + 0.8} width={w} height={h} rx="2" fill="#000" fillOpacity="0.35" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="2" fill={c[0]} stroke={c[1]} strokeWidth={look === "night" ? 0.9 : 0.6} />
      <text y={word ? -1 : 5} textAnchor="middle" fontSize={word ? 12.8 : 14} fontWeight="700" className="tabular-nums" fill={c[2]}>
        {id}
      </text>
      {word && (
        <text y="9" textAnchor="middle" fontSize="9.2" fontWeight="500" fill={c[3]}>
          {word}
        </text>
      )}
    </g>
  );
}
