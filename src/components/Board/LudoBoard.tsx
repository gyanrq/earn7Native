import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Circle, G, Text as SvgText, Polygon, Line, Defs, RadialGradient, Stop } from 'react-native-svg';
import { TokenState, PlayerIndex } from '../../constants/types';

// ─── COLORS perfectly synced with theme.ts PLAYER_COLORS ─────────────────────
const C = {
  // Match theme.ts exactly
  red:        '#e8384f',  redDark:    '#b02030',
  blue:       '#2d7dd2',  blueDark:   '#1a5ba8',
  green:      '#27ae60',  greenDark:  '#1a8045',
  yellow:     '#f0a500',  yellowDark: '#b87800',

  white:      '#ffffff',
  offWhite:   '#f5f2ed',
  boardBg:    '#ede9e0',
  silver:     '#aaa49a',
  black:      '#1a1a1a',
  starGold:   '#d4a017',
  gridLine:   '#c8c2b8',
};

// Player index: 0=Red(BL), 1=Blue(BR), 2=Green(TL), 3=Yellow(TR)
const PLAYER_META = [
  { bg: C.red,    dark: C.redDark    },  // 0 Red
  { bg: C.blue,   dark: C.blueDark   },  // 1 Blue
  { bg: C.green,  dark: C.greenDark  },  // 2 Green
  { bg: C.yellow, dark: C.yellowDark },  // 3 Yellow
];

const PLAYER_PATH_OFFSETS: Record<number, number> = { 0: 0, 1: 13, 2: 26, 3: 39 };
const HOME_ENTRY_STEP = 51;

// 52-cell main path [row, col] — clockwise, Red starts at step 0
const PATH: [number, number][] = [
  [13,1],[12,1],[11,1],[10,1],[9,1],[8,1],[7,1],[6,1],
  [6,2],[6,3],[6,4],[6,5],[6,6],
  [5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],
  [1,8],[2,8],[3,8],[4,8],[5,8],[6,8],[6,9],
  [6,10],[6,11],[6,12],[6,13],[7,13],[8,13],
  [8,12],[8,11],[8,10],[8,9],[8,8],
  [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],
  [13,6],[12,6],[11,6],[10,6],[9,6],
];

// Star safe cells (non-start)
const STAR_ABS = new Set([7, 19, 32, 44]);

// Home paths (6 steps into centre) per player
const HOME_PATH: Record<number, [number, number][]> = {
  0: [[8,2],[8,3],[8,4],[8,5],[8,6],[7,7]],   // Red: row 8 going right → center
  1: [[12,7],[11,7],[10,7],[9,7],[8,7],[7,7]],  // Blue: col 7 going up → center
  2: [[7,12],[7,11],[7,10],[7,9],[7,8],[7,7]],  // Green: row 7 going left → center
  3: [[2,7],[3,7],[4,7],[5,7],[6,7],[7,7]],     // Yellow: col 7 going down → center
};

// Yard base positions
const YARD: Record<number, [number, number][]> = {
  0: [[10,2],[10,4],[12,2],[12,4]],   // Red BL
  1: [[10,10],[10,12],[12,10],[12,12]],// Blue BR
  2: [[2,2],[2,4],[4,2],[4,4]],       // Green TL
  3: [[2,10],[2,12],[4,10],[4,12]],   // Yellow TR
};

// Yard inner-circle centres [row, col] (fractional cell coords)
const YARD_CENTER: Record<number, [number, number]> = {
  0: [11.5, 2.5],   // Red BL
  1: [11.5, 11.5],  // Blue BR
  2: [2.5,  2.5],   // Green TL
  3: [2.5,  11.5],  // Yellow TR
};

// Yard quadrant config: matches board positions
const YARD_QUADS = [
  { player: 2, x: 0,   y: 0,   color: C.green,  dark: C.greenDark  }, // Green TL
  { player: 3, x: 9,   y: 0,   color: C.yellow, dark: C.yellowDark }, // Yellow TR
  { player: 0, x: 0,   y: 9,   color: C.red,    dark: C.redDark    }, // Red BL
  { player: 1, x: 9,   y: 9,   color: C.blue,   dark: C.blueDark   }, // Blue BR
];

interface Props {
  size: number;
  tokens: TokenState[][];
  movableTokenIds: number[];
  currentPlayer: PlayerIndex;
  onTokenPress: (pIdx: number, tIdx: number) => void;
  playerCount: number;
}

export default function LudoBoard({ size, tokens, movableTokenIds, currentPlayer, onTokenPress, playerCount }: Props) {
  const N = 15;
  const cs = size / N;
  const r  = cs / 2;

  const cx  = (col: number) => col * cs;
  const cy  = (row: number) => row * cs;
  const ccx = (col: number) => col * cs + r;
  const ccy = (row: number) => row * cs + r;

  // 8-pointed star
  const starPts = (px: number, py: number, outerR: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4 - Math.PI / 2;
      const rr = i % 2 === 0 ? outerR : outerR * 0.42;
      pts.push(`${px + rr * Math.cos(angle)},${py + rr * Math.sin(angle)}`);
    }
    return pts.join(' ');
  };

  // Token finder
  const getTokensAt = (row: number, col: number) => {
    const result: { pIdx: number; tIdx: number; token: TokenState }[] = [];
    tokens.forEach((ptokens, pIdx) => {
      ptokens.forEach((token, tIdx) => {
        if (token.isHome) return;
        if (token.position === -1) {
          const base = YARD[pIdx]?.[tIdx];
          if (base && base[0] === row && base[1] === col)
            result.push({ pIdx, tIdx, token });
          return;
        }
        if (token.position <= HOME_ENTRY_STEP) {
          const abs = (PLAYER_PATH_OFFSETS[pIdx] + token.position) % 52;
          if (abs < PATH.length) {
            const [pr, pc] = PATH[abs];
            if (pr === row && pc === col) result.push({ pIdx, tIdx, token });
          }
          return;
        }
        const homeStep = token.position - HOME_ENTRY_STEP - 1;
        const hp = HOME_PATH[pIdx];
        if (hp && homeStep >= 0 && homeStep < 6) {
          const [hr, hc] = hp[homeStep];
          if (hr === row && hc === col) result.push({ pIdx, tIdx, token });
        }
      });
    });
    return result;
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>

        {/* ── BOARD BACKGROUND ── */}
        <Rect x={0} y={0} width={size} height={size} fill={C.black} rx={14} />
        <Rect x={2} y={2} width={size - 4} height={size - 4} fill={C.offWhite} rx={12} />

        {/* ── YARD QUADRANTS ── */}
        {YARD_QUADS.map(({ player, x, y, color, dark }) => {
          if (player >= playerCount) return null;
          const yw = 6 * cs, yh = 6 * cs;
          const px = cx(x), py = cy(y);
          const [cr, cc] = YARD_CENTER[player];
          return (
            <G key={`yard-${player}`}>
              {/* Main colored background */}
              <Rect x={px + 2} y={py + 2} width={yw - 2} height={yh - 2} fill={color} rx={10} />
              {/* Darker inner border frame */}
              <Rect x={px + 7} y={py + 7} width={yw - 12} height={yh - 12}
                fill="none" stroke={dark} strokeWidth={2} rx={7} />
              {/* White circular yard area */}
              <Circle cx={cc * cs} cy={cr * cs} r={cs * 1.8} fill={C.white} />
              <Circle cx={cc * cs} cy={cr * cs} r={cs * 1.8}
                fill="none" stroke={dark} strokeWidth={1.5} opacity={0.4} />
              {/* Token slot shadows */}
              {YARD[player].map(([tr, tc], i) => (
                <G key={i}>
                  <Circle cx={ccx(tc)} cy={ccy(tr)} r={r * 0.60} fill={color} opacity={0.25} />
                  <Circle cx={ccx(tc)} cy={ccy(tr)} r={r * 0.60}
                    fill="none" stroke={dark} strokeWidth={1.5} opacity={0.6} />
                </G>
              ))}
            </G>
          );
        })}

        {/* ── CROSS BACKGROUND (off-white) ── */}
        <Rect x={2} y={cy(6)} width={size - 4} height={3 * cs} fill={C.offWhite} />
        <Rect x={cx(6)} y={2} width={3 * cs} height={size - 4} fill={C.offWhite} />

        {/* ── HOME PATH COLORED LANES ── */}
        {/* Red BL → home row 8, cols 1→6 */}
        <Rect x={cx(1)} y={cy(8)} width={6 * cs} height={cs} fill={C.red} opacity={0.82} />
        {/* Blue BR → home col 7, rows 9→13 */}
        <Rect x={cx(7)} y={cy(9)} width={cs} height={5 * cs} fill={C.blue} opacity={0.82} />
        {/* Green TL → home row 7, cols 8→13 */}
        <Rect x={cx(8)} y={cy(7)} width={6 * cs} height={cs} fill={C.green} opacity={0.82} />
        {/* Yellow TR → home col 7, rows 1→5 */}
        <Rect x={cx(7)} y={cy(1)} width={cs} height={5 * cs} fill={C.yellow} opacity={0.82} />

        {/* ── GRID LINES ON CROSS ── */}
        {Array.from({ length: 16 }, (_, c) => (
          <Line key={`hv-${c}`} x1={cx(c)} y1={cy(6)} x2={cx(c)} y2={cy(9)}
            stroke={C.gridLine} strokeWidth={0.7} />
        ))}
        {[6,7,8,9].map(rr => (
          <Line key={`hh-${rr}`} x1={2} y1={cy(rr)} x2={size - 2} y2={cy(rr)}
            stroke={C.gridLine} strokeWidth={0.7} />
        ))}
        {Array.from({ length: 16 }, (_, rr) => (
          <Line key={`vh-${rr}`} x1={cx(6)} y1={cy(rr)} x2={cx(9)} y2={cy(rr)}
            stroke={C.gridLine} strokeWidth={0.7} />
        ))}
        {[6,7,8,9].map(c => (
          <Line key={`vv-${c}`} x1={cx(c)} y1={2} x2={cx(c)} y2={size - 2}
            stroke={C.gridLine} strokeWidth={0.7} />
        ))}

        {/* ── START CELLS (coloured with white circle marker) ── */}
        {/* Red start: PATH[0]=[13,1] */}
        <Rect x={cx(1)} y={cy(13)} width={cs} height={cs} fill={C.red} />
        <Circle cx={ccx(1)} cy={ccy(13)} r={r * 0.42} fill={C.white} opacity={0.8} />
        {/* Blue start: PATH[13]=[6,6] — NOTE: corrected position */}
        <Rect x={cx(6)} y={cy(6)} width={cs} height={cs} fill={C.blue} />
        <Circle cx={ccx(6)} cy={ccy(6)} r={r * 0.42} fill={C.white} opacity={0.8} />
        {/* Green start: PATH[26]=[0,8] */}
        <Rect x={cx(8)} y={cy(0)} width={cs} height={cs} fill={C.green} />
        <Circle cx={ccx(8)} cy={ccy(0)} r={r * 0.42} fill={C.white} opacity={0.8} />
        {/* Yellow start: PATH[39]=[8,13] */}
        <Rect x={cx(13)} y={cy(8)} width={cs} height={cs} fill={C.yellow} />
        <Circle cx={ccx(13)} cy={ccy(8)} r={r * 0.42} fill={C.white} opacity={0.8} />

        {/* ── SAFE STAR CELLS ── */}
        {/* PATH[7]=[6,1] */}
        <Rect x={cx(1)} y={cy(6)} width={cs} height={cs} fill={C.offWhite} />
        <Polygon points={starPts(ccx(1), ccy(6), r * 0.52)} fill={C.starGold} />
        {/* PATH[19]=[6,9] */}
        <Rect x={cx(9)} y={cy(6)} width={cs} height={cs} fill={C.offWhite} />
        <Polygon points={starPts(ccx(9), ccy(6), r * 0.52)} fill={C.starGold} />
        {/* PATH[32]=[8,13] — overlaps yellow start, draw star over */}
        {/* PATH[44]=[14,8] */}
        <Rect x={cx(8)} y={cy(14)} width={cs} height={cs} fill={C.offWhite} />
        <Polygon points={starPts(ccx(8), ccy(14), r * 0.52)} fill={C.starGold} />
        {/* PATH[7 offset for blue]=[1,6] */}
        <Rect x={cx(6)} y={cy(1)} width={cs} height={cs} fill={C.offWhite} />
        <Polygon points={starPts(ccx(6), ccy(1), r * 0.52)} fill={C.starGold} />

        {/* ── CENTER 3×3 TRIANGLES ── */}
        <Rect x={cx(6)} y={cy(6)} width={3 * cs} height={3 * cs} fill={C.white} />
        {/* Green top-left triangle */}
        <Polygon
          points={`${cx(6)},${cy(6)} ${cx(9)},${cy(6)} ${cx(6) + 1.5 * cs},${cy(6) + 1.5 * cs}`}
          fill={C.green} opacity={0.92}
        />
        {/* Red bottom triangle */}
        <Polygon
          points={`${cx(6)},${cy(9)} ${cx(9)},${cy(9)} ${cx(6) + 1.5 * cs},${cy(6) + 1.5 * cs}`}
          fill={C.red} opacity={0.92}
        />
        {/* Yellow left triangle */}
        <Polygon
          points={`${cx(6)},${cy(6)} ${cx(6)},${cy(9)} ${cx(6) + 1.5 * cs},${cy(6) + 1.5 * cs}`}
          fill={C.yellow} opacity={0.92}
        />
        {/* Blue right triangle */}
        <Polygon
          points={`${cx(9)},${cy(6)} ${cx(9)},${cy(9)} ${cx(6) + 1.5 * cs},${cy(6) + 1.5 * cs}`}
          fill={C.blue} opacity={0.92}
        />
        {/* Centre white circle */}
        <Circle cx={cx(6) + 1.5 * cs} cy={cy(6) + 1.5 * cs} r={cs * 0.62} fill={C.white} opacity={0.96} />
        <Polygon
          points={starPts(cx(6) + 1.5 * cs, cy(6) + 1.5 * cs, cs * 0.46)}
          fill={C.starGold} opacity={0.55}
        />

        {/* ── TOKENS ── */}
        {Array.from({ length: N }, (_, row) =>
          Array.from({ length: N }, (_, col) => {
            const tList = getTokensAt(row, col);
            if (tList.length === 0) return null;
            return tList.map(({ pIdx, tIdx, token }, i) => {
              const pm = PLAYER_META[pIdx];
              const isMovable = pIdx === currentPlayer && movableTokenIds.includes(tIdx);
              const count = tList.length;
              let tx = ccx(col), ty = ccy(row);
              if (count > 1) {
                const off: [number, number][] = [[-0.24,-0.24],[0.24,-0.24],[-0.24,0.24],[0.24,0.24]];
                tx += off[i % 4][0] * cs;
                ty += off[i % 4][1] * cs;
              }
              const tr = r * (count > 1 ? 0.27 : 0.38);
              return (
                <G key={`tok-${pIdx}-${tIdx}`} onPress={() => onTokenPress(pIdx, tIdx)}>
                  {isMovable && (
                    <>
                      <Circle cx={tx} cy={ty} r={tr + 7} fill="none" stroke={pm.bg} strokeWidth={2.5} opacity={0.9} />
                      <Circle cx={tx} cy={ty} r={tr + 11} fill="none" stroke={pm.bg} strokeWidth={1} opacity={0.35} />
                    </>
                  )}
                  {/* Shadow */}
                  <Circle cx={tx + 1.5} cy={ty + 2} r={tr} fill="#00000060" />
                  {/* Body */}
                  <Circle cx={tx} cy={ty} r={tr} fill={pm.bg} />
                  {/* Inner ring */}
                  <Circle cx={tx} cy={ty} r={tr * 0.7} fill="none" stroke={pm.dark} strokeWidth={1.5} />
                  {/* Highlight */}
                  <Circle cx={tx - tr * 0.25} cy={ty - tr * 0.3} r={tr * 0.28} fill="#ffffff60" />
                  {/* Number */}
                  <SvgText
                    x={tx} y={ty + tr * 0.38}
                    textAnchor="middle"
                    fontSize={tr * 0.88}
                    fill={C.white}
                    fontWeight="bold"
                  >
                    {tIdx + 1}
                  </SvgText>
                </G>
              );
            });
          })
        )}

        {/* ── BOARD OUTER BORDER ── */}
        <Rect x={1} y={1} width={size - 2} height={size - 2}
          fill="none" stroke={C.black} strokeWidth={2.5} rx={13} />

      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
  },
});
