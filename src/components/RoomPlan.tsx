import { useId } from "react";
import { places, planWidth, signs, zones, type Floor } from "@content/tables";
import type { Lang } from "@content/types";

// Обстановка зала: стены, окна, сцена, бар, лестница, растения. Столы рисует FloorPlan поверх неё.

const gold = "#cfab6b";
const light = "#ecd4a3";
const r = (v: number) => Number(v.toFixed(1));

/** Лепестки по кругу одной линией: из них сделаны растения и букет. */
function petals(count: number, length: number, width: number, shift = 0) {
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + shift) / count) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (along: number, side: number) => `${r(c * along - s * side)} ${r(s * along + c * side)}`;
    return `M0 0Q${at(length * 0.5, width)} ${at(length, 0)}Q${at(length * 0.5, -width)} 0 0Z`;
  }).join("");
}
const leaves = petals(7, 12, 5);
const innerLeaves = petals(5, 7.5, 3.4, 0.5);
const bouquet = petals(12, 21, 5.5);
const bouquetInner = petals(8, 13, 4.5, 0.5);
/** Восьмиконечная звезда из двух квадратов, как в узбекских узорах. */
const star = (d: number) => `M${-d} ${-d}H${d}V${d}H${-d}ZM0 ${r(-d * Math.SQRT2)}L${r(d * Math.SQRT2)} 0L0 ${r(d * Math.SQRT2)}L${r(-d * Math.SQRT2)} 0Z`;

function Plant({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle r="7.5" fill="#0a0f0d" stroke={gold} strokeOpacity="0.45" strokeWidth="0.8" />
      <path d={leaves} fill="#2f5a45" stroke="#5f8f74" strokeWidth="0.5" />
      <path d={innerLeaves} fill="#477a5f" />
    </g>
  );
}

function Sign({ x, y, children, size = 13, anchor = "middle", bright = false }: { x: number; y: number; children: string; size?: number; anchor?: "start" | "middle"; bright?: boolean }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={bright ? light : gold} className="font-display" letterSpacing="0.4">
      {children}
    </text>
  );
}

/** Лестница на другой этаж: одна и та же на обоих этажах. */
function Stairs({ text, up }: { text: string; up: boolean }) {
  return (
    <g>
      <rect x="302" y="8" width="50" height="82" fill="#0c1210" stroke={gold} strokeOpacity="0.5" />
      <path d={Array.from({ length: 9 }, (_, i) => `M304 ${16 + i * 8}H350`).join("")} stroke={gold} strokeOpacity="0.32" />
      <path d={up ? "M327 80V22M320.5 30L327 21L333.5 30" : "M327 18V76M320.5 68L327 77L333.5 68"} fill="none" stroke={light} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <Sign x={326} y={104} size={12}>{text}</Sign>
    </g>
  );
}

function FirstFloor({ lang, moon, glow }: { lang: Lang; moon: string; glow: string }) {
  const windows = [1, 2, 3, 4, 5].map((id) => places[id].y);
  return (
    <>
      {/* Окна слева и вечерний свет из них. */}
      {windows.map((y) => (
        <g key={y}>
          <path d={`M8 ${y - 25}L104 ${y - 12}V${y + 42}L8 ${y + 25}Z`} fill={moon} />
          <rect x="1.5" y={y - 26} width="6" height="52" rx="1" fill="#c9dcd6" fillOpacity="0.75" />
          <path d={`M1.5 ${y}H7.5M9.5 ${y - 29}v9M9.5 ${y + 20}v9`} stroke="#0c1210" strokeWidth="1.2" />
          <path d={`M10 ${y - 30}v10M10 ${y + 20}v10`} stroke={gold} strokeOpacity="0.6" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ))}
      <Sign x={16} y={31} anchor="start">{zones.window[lang]}</Sign>

      {/* Сцена с роялем и микрофоном. */}
      <ellipse cx="195" cy="70" rx="118" ry="72" fill={glow} opacity="0.5" />
      <path d="M128 8H262V50Q195 88 128 50Z" fill="#2a2013" stroke={gold} strokeOpacity="0.8" />
      <path d="M134 8V47Q195 80 256 47V8" fill="none" stroke={gold} strokeOpacity="0.35" />
      <g transform="translate(166 31)">
        <path d="M-17 9V-5C-17 -14 -8 -16 -2 -12C4 -8 6 -2 11 -1C17 0 17 4 17 9Z" fill="#070a09" stroke={light} strokeOpacity="0.8" strokeWidth="0.9" />
        <rect x="-16" y="9" width="32" height="5" rx="0.8" fill="#e9dfc9" />
        <path d="M-12 9v3M-8 9v3M-4 9v3M0 9v3M4 9v3M8 9v3M12 9v3" stroke="#0c1210" strokeWidth="1.4" />
      </g>
      <circle cx="224" cy="48" r="5.5" fill={light} fillOpacity="0.18" stroke={light} strokeOpacity="0.7" strokeWidth="0.8" />
      <circle cx="224" cy="48" r="1.7" fill={light} />
      <Sign x={222} y={30} bright>{signs.stage[lang]}</Sign>
      <Sign x={261} y={183}>{zones.stage[lang]}</Sign>

      <Stairs up text={signs.up[lang]} />

      {/* Барная стойка, полка с бутылками и высокие стулья. */}
      <path d="M352 190H327Q318 190 318 199V393Q318 402 327 402H352" fill="none" stroke="#3a2c18" strokeWidth="12" />
      <path d="M352 184H326Q312 184 312 198V394Q312 408 326 408H352" fill="none" stroke={gold} strokeWidth="1.1" />
      <path d="M352 196H328Q324 196 324 200V392Q324 396 328 396H352" fill="none" stroke={gold} strokeOpacity="0.4" strokeWidth="0.8" />
      <rect x="343" y="202" width="9" height="188" fill="#15201c" stroke={gold} strokeOpacity="0.45" strokeWidth="0.8" />
      {Array.from({ length: 17 }, (_, i) => (
        <circle key={i} cx="347.5" cy={210 + i * 10.75} r={i % 3 ? 2.3 : 3} fill={["#cfab6b", "#6f9c86", "#a8763c", "#e9dfc9"][i % 4]} fillOpacity="0.8" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx="303.5" cy={212 + i * 24} r="4.6" fill="#1f2a25" stroke={gold} strokeOpacity="0.6" strokeWidth="0.9" />
      ))}
      <Sign x={333} y={178}>{signs.bar[lang]}</Sign>

      {/* Центр: узор на полу и большой букет. */}
      <g transform="translate(190 320)">
        <circle r="112" fill="none" stroke={gold} strokeOpacity="0.16" />
        <circle r="107" fill="none" stroke={gold} strokeOpacity="0.1" />
        <path d={star(33)} fill={gold} fillOpacity="0.05" stroke={gold} strokeOpacity="0.3" strokeWidth="0.8" />
        <circle r="44" fill={glow} opacity="0.55" />
        <circle r="23" fill="#0f1714" stroke={gold} strokeOpacity="0.7" />
        <path d={bouquet} fill="#3a6a52" stroke="#6d9d82" strokeWidth="0.4" />
        <path d={bouquetInner} fill="#e6d7bb" stroke="#b08d55" strokeWidth="0.5" />
        <circle r="3.5" fill={gold} />
      </g>
      <Sign x={190} y={364}>{zones.center[lang]}</Sign>

      {/* Тихий угол: низкая перегородка с зеленью, ковёр, торшер. */}
      <rect x="15" y="464" width="228" height="180" rx="5" fill="#15261f" fillOpacity="0.85" stroke={gold} strokeOpacity="0.3" />
      <rect x="20" y="469" width="218" height="170" rx="3" fill="none" stroke={gold} strokeOpacity="0.16" strokeDasharray="2 3" />
      <path d="M8 437H196M252 474V652" stroke="#33271a" strokeWidth="7" />
      <path d="M8 433.5H196V440.5H8M248.5 652V474H255.5V652" fill="none" stroke={gold} strokeOpacity="0.5" strokeWidth="0.8" />
      {[24, 68, 112, 156].map((x) => <Plant key={x} x={x} y={437} size={0.62} />)}
      <Sign x={22} y={459} anchor="start">{zones.quiet[lang]}</Sign>
      <circle cx="212" cy="608" r="26" fill={glow} opacity="0.9" />
      <circle cx="212" cy="608" r="7" fill={light} fillOpacity="0.85" stroke={gold} />
      <circle cx="212" cy="608" r="2" fill="#0c1210" />

      {/* Вход: двери, дорожка и стойка администратора. */}
      <rect x="288" y="440" width="34" height="212" fill={gold} fillOpacity="0.07" stroke={gold} strokeOpacity="0.28" />
      <path d="M292 440V652M318 440V652" stroke={gold} strokeOpacity="0.18" />
      <path d="M273 656H337" stroke="#0c1210" strokeWidth="9" />
      <path d="M275 652V622M335 652V622M275 622A30 30 0 0 1 305 652M335 622A30 30 0 0 0 305 652" fill="none" stroke={light} strokeOpacity="0.8" strokeWidth="1.1" />
      <rect x="329" y="520" width="14" height="42" rx="3" fill="#3a2c18" stroke={gold} strokeOpacity="0.7" strokeWidth="0.9" />
      <Sign x={305} y={606}>{signs.entrance[lang]}</Sign>

      <Plant x={113} y={24} />
      <Plant x={281} y={24} />
      <Plant x={268} y={452} size={0.9} />
      <Plant x={340} y={440} size={0.9} />
      <Plant x={265} y={604} size={0.75} />
      <Plant x={344} y={604} size={0.75} />
    </>
  );
}

function SecondFloor({ floor, lang, glow }: { floor: Floor; lang: Lang; glow: string }) {
  const rooms = Object.values(places).filter((p) => p.floor === floor.id && p.room);
  return (
    <>
      {/* Дорожка от лестницы к золотому залу. */}
      <path d="M166 36H302V66H194V440H166Z" fill={gold} fillOpacity="0.14" stroke={gold} strokeOpacity="0.5" />
      <path d="M170 40H302M302 62H190V440M170 40V440" fill="none" stroke={gold} strokeOpacity="0.28" strokeDasharray="3 2.5" />
      {[120, 206, 292, 378].map((y) => (
        <g key={y} transform={`translate(180 ${y})`}>
          <circle r="24" fill={glow} opacity="0.55" />
          <path d={star(5)} fill={gold} fillOpacity="0.3" stroke={light} strokeOpacity="0.7" strokeWidth="0.7" />
        </g>
      ))}
      <Stairs up={false} text={signs.down[lang]} />

      {rooms.map(({ zone, x, y, room }) => {
        const [left, top, w, h] = room!;
        const golden = zone === "golden";
        const leftSide = left < 100;
        const doorY = top + h - 44;
        return (
          <g key={zone}>
            <rect x={left} y={top} width={w} height={h} fill={golden ? "#2e2412" : "#1f1f14"} />
            <rect x={left} y={top} width={w} height={h} fill={glow} opacity={golden ? 0.5 : 0.36} />
            {/* Ковёр под столом. */}
            <rect x={x - (golden ? 92 : 58)} y={y - 46} width={golden ? 184 : 116} height="92" rx="4" fill={golden ? "#3d2f16" : "#20362a"} stroke={gold} strokeOpacity="0.55" />
            <rect x={x - (golden ? 87 : 53)} y={y - 41} width={golden ? 174 : 106} height="82" rx="2" fill="none" stroke={gold} strokeOpacity="0.35" strokeDasharray="2 2.5" />
            {/* Двойные золотые стены и дверь. */}
            <rect x={left} y={top} width={w} height={h} fill="none" stroke="#4b3a1f" strokeWidth="6" />
            <rect x={left - 3} y={top - 3} width={w + 6} height={h + 6} fill="none" stroke={gold} strokeWidth="0.9" />
            <rect x={left + 4.5} y={top + 4.5} width={w - 9} height={h - 9} fill="none" stroke={light} strokeOpacity="0.6" strokeWidth="0.8" />
            {golden ? (
              <>
                <path d="M162 440H198" stroke="#2e2412" strokeWidth="8.5" />
                <path d="M162 440v20M198 440v20M162 460A18 18 0 0 0 180 442M198 460A18 18 0 0 1 180 442" fill="none" stroke={light} strokeWidth="1" />
              </>
            ) : (
              <>
                <path d={`M${leftSide ? left + w : left} ${doorY}v26`} stroke="#1f1f14" strokeWidth="8.5" />
                <path d={`M${leftSide ? left + w : left} ${doorY}h${leftSide ? -24 : 24}A24 24 0 0 ${leftSide ? 0 : 1} ${leftSide ? left + w : left} ${doorY + 25}`} fill="none" stroke={light} strokeOpacity="0.8" />
              </>
            )}
            <text x={golden ? 86 : x} y={top + (golden ? 32 : 24)} textAnchor="middle" fontSize={golden ? 18 : 14} fill={light} className="font-display" letterSpacing="0.4">
              {signs[zone as keyof typeof signs][lang]}
            </text>
          </g>
        );
      })}

      {/* Камин и растения в комнатах слева, они больше остальных. */}
      {[186, 396].map((y) => (
        <g key={y} transform={`translate(64 ${y})`}>
          <rect x="-24" y="-3" width="48" height="13" rx="1.5" fill="#0c0f0b" stroke={gold} />
          <ellipse cy="2" rx="26" ry="18" fill={glow} opacity="0.9" />
          <path d="M-9 7Q-10 2 -6 -1Q-5 3 -2 1Q-2 -4 2 -6Q3 -1 6 0Q9 3 8 7Z" fill="#f2b45f" />
        </g>
      ))}
      <Plant x={26} y={186} size={0.9} />
      <Plant x={26} y={396} size={0.9} />
      <Plant x={334} y={248} size={0.8} />
      <Plant x={334} y={396} size={0.8} />
      <Plant x={222} y={100} size={0.9} />
      <Plant x={268} y={100} size={0.9} />

      {/* Золотой зал: колонны, диваны у стен, люстра. */}
      {[[32, 484], [328, 484], [32, 628], [328, 628]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle r="9" fill="#4b3a1f" stroke={light} strokeWidth="0.9" />
          <path d={star(4)} fill={gold} stroke={light} strokeWidth="0.5" />
        </g>
      ))}
      {[[20, 1], [340, -1]].map(([x, side]) => (
        <g key={x} transform={`translate(${x} 556) scale(${side} 1)`}>
          <rect x="-4" y="-42" width="21" height="84" rx="6" fill="#6d5429" stroke={light} strokeOpacity="0.8" strokeWidth="0.9" />
          <path d="M1 -38V38M3 -14H16M3 14H16" stroke={light} strokeOpacity="0.55" strokeWidth="0.8" />
        </g>
      ))}
      <Plant x={250} y={462} size={0.85} />
      <Plant x={298} y={462} size={0.85} />
      <Plant x={118} y={636} size={0.75} />
      <Plant x={242} y={636} size={0.75} />
    </>
  );
}

/** calm — спокойнее, для панели: обстановка видна, но не отвлекает. */
export function RoomPlan({ floor, lang, calm = false }: { floor: Floor; lang: Lang; calm?: boolean }) {
  const id = useId();
  const url = (name: string) => `url(#${id}${name})`;
  const { height, vip } = floor;
  return (
    <svg viewBox={`0 0 ${planWidth} ${height}`} className="block w-full" aria-hidden="true">
      <defs>
        {/* Паркет ёлочкой внизу, мраморные ромбы наверху. */}
        <pattern id={`${id}floor`} width={vip ? 24 : 20} height={vip ? 24 : 10} patternUnits="userSpaceOnUse">
          <path d={vip ? "M0 12L12 0L24 12L12 24ZM12 9L15 12L12 15L9 12Z" : "M0 10L10 0L20 10M0 0V10M10 0V10"} fill="none" stroke={gold} strokeOpacity={vip ? 0.16 : 0.1} strokeWidth="0.8" />
        </pattern>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="#f3cf8a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#f3cf8a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}moon`}>
          <stop offset="0" stopColor="#bcd6d0" stopOpacity="0.26" />
          <stop offset="1" stopColor="#bcd6d0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={planWidth} height={height} rx="5" fill={vip ? "#1a1a12" : "#131c18"} />
      <rect width={planWidth} height={height} rx="5" fill={url("floor")} />
      <rect x="4" y="4" width={planWidth - 8} height={height - 8} rx="3" fill="none" stroke={vip ? "#3b2e19" : "#2a3630"} strokeWidth="8" />
      <rect x="0.6" y="0.6" width={planWidth - 1.2} height={height - 1.2} rx="5" fill="none" stroke={gold} strokeOpacity={vip ? 0.9 : 0.5} strokeWidth="1.1" />
      <rect x="8.5" y="8.5" width={planWidth - 17} height={height - 17} fill="none" stroke={gold} strokeOpacity="0.3" strokeWidth="0.8" />
      <g opacity={calm ? 0.55 : 1}>{vip ? <SecondFloor floor={floor} lang={lang} glow={url("glow")} /> : <FirstFloor lang={lang} moon={url("moon")} glow={url("glow")} />}</g>
    </svg>
  );
}
