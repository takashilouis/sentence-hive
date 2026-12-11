// Sentence Hive — tap the first letter of each sentence you read.
// When you have collected N different first letters (7 / 10 / 12), take a break!
//
// Dependencies (install with: npx expo install react-native-svg react-native-safe-area-context)

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
  ScrollView,
  Animated,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import Svg, { G, Polygon, Text as SvgText } from 'react-native-svg';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

// ---------- constants ----------
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const BACK = '⌫';
const KEYS = [...LETTERS, BACK]; // 27 cells
const ROWS = [5, 6, 5, 6, 5]; // honeycomb rows (5+6+5+6+5 = 27)
const GOALS = [7, 10, 12];
const SQRT3 = Math.sqrt(3);

const BG_TOP = '#1E1450';
const BG_BOTTOM = '#130D33';

const MESSAGES = [
  'Brilliant focus! Your brain earned a short break. ☕',
  'Another chunk conquered! Stretch, breathe, smile. 🌿',
  'Knowledge absorbed! Rest your eyes for a minute. 👀',
  "You're a reading machine! Grab some water. 💧",
  'Great progress — every sentence counts. Take five! 🌈',
  'Paper by paper, you are building expertise. 🧠',
  'Sweet as honey! The hive is proud of you. 🍯',
  'Focus level: legendary. Enjoy your break! 🏆',
  'Small steps, big ideas. Breathe in, breathe out. 🌬️',
  'That was solid work. Look out a window for a moment. 🌤️',
  'Research champion! Recharge, then come back stronger. ⚡',
  'Done! Let those ideas settle for a bit. ✨',
];

// ---------- color helpers ----------
function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`;
}

const COLORS = {};
LETTERS.forEach((L, i) => {
  const hue = Math.round((i * 360) / 26);
  COLORS[L] = {
    vivid: hslToHex(hue, 88, 58),
    deep: hslToHex(hue, 80, 38),
    pale: hslToHex(hue, 75, 86),
  };
});
const BACK_COLORS = { vivid: '#6C5CE7', deep: '#4B3BBE', pale: '#3B2F7A' };

// ---------- geometry ----------
function hexPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 90); // pointy-top
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

function buildLayout(width, height) {
  const pad = 10;
  const W = width - pad * 2;
  const H = height - pad * 2;
  const maxCols = Math.max(...ROWS);
  const rFromW = W / (maxCols * SQRT3);
  const rFromH = H / (2 + (ROWS.length - 1) * 1.5);
  const r = Math.min(rFromW, rFromH);
  const w = SQRT3 * r;
  const totalH = 2 * r + (ROWS.length - 1) * 1.5 * r;
  const firstY = pad + (H - totalH) / 2 + r;

  const cells = [];
  let k = 0;
  ROWS.forEach((n, row) => {
    const y = firstY + row * 1.5 * r;
    for (let i = 0; i < n; i++) {
      const x = width / 2 + (i - (n - 1) / 2) * w;
      cells.push({ key: KEYS[k++], x, y });
    }
  });
  return { r, cells };
}

// ---------- the hive keyboard (bottom 2/3) ----------
function Hive({ used, onKey }) {
  const [size, setSize] = useState(null);
  const [pressed, setPressed] = useState(null);
  const pressedRef = useRef(null);
  const layout = useMemo(() => (size ? buildLayout(size.width, size.height) : null), [size]);

  // Nearest hex center = the hexagon that was touched (honeycomb property).
  const hit = (x, y) => {
    if (!layout) return null;
    let best = null;
    let bestD = Infinity;
    for (const c of layout.cells) {
      const d = (c.x - x) ** 2 + (c.y - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = c.key;
      }
    }
    return bestD <= layout.r * layout.r ? best : null;
  };

  return (
    <View style={{ flex: 1 }} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {layout && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPressIn={(e) => {
            const k = hit(e.nativeEvent.locationX, e.nativeEvent.locationY);
            pressedRef.current = k;
            setPressed(k);
          }}
          onPressOut={() => setPressed(null)}
          onPress={() => {
            if (pressedRef.current) onKey(pressedRef.current);
            pressedRef.current = null;
          }}
        >
          <View pointerEvents="none">
            <Svg width={size.width} height={size.height}>
              {layout.cells.map((c) => {
                const isBack = c.key === BACK;
                const isUsed = !isBack && used.has(c.key);
                const isPressed = pressed === c.key;
                const col = isBack ? BACK_COLORS : COLORS[c.key];
                const fill = isPressed ? col.deep : isUsed || isBack ? col.vivid : col.pale;
                const textFill = isPressed || isUsed || isBack ? '#FFFFFF' : col.deep;
                const fontSize = layout.r * (isBack ? 0.55 : 0.68);
                return (
                  <G key={c.key}>
                    <Polygon
                      points={hexPoints(c.x, c.y, layout.r * 0.92)}
                      fill={fill}
                      stroke={isUsed ? '#FFFFFF' : 'none'}
                      strokeWidth={isUsed ? 3 : 0}
                    />
                    <SvgText
                      x={c.x}
                      y={c.y + fontSize * 0.36}
                      fontSize={fontSize}
                      fontWeight="900"
                      fill={textFill}
                      textAnchor="middle"
                    >
                      {c.key}
                    </SvgText>
                  </G>
                );
              })}
            </Svg>
          </View>
        </Pressable>
      )}
    </View>
  );
}

// ---------- small hexagon used for the goal slots ----------
function SlotHex({ letter, size }) {
  const r = size / 2;
  const col = letter ? COLORS[letter] : null;
  return (
    <Svg width={size} height={size}>
      <Polygon
        points={hexPoints(r, r, r * 0.95)}
        fill={col ? col.vivid : 'rgba(255,255,255,0.06)'}
        stroke={col ? '#FFFFFF' : 'rgba(255,255,255,0.35)'}
        strokeWidth={col ? 1.5 : 1.2}
        strokeDasharray={col ? undefined : '3,3'}
      />
      {letter ? (
        <SvgText
          x={r}
          y={r + size * 0.17}
          fontSize={size * 0.46}
          fontWeight="900"
          fill="#FFFFFF"
          textAnchor="middle"
        >
          {letter}
        </SvgText>
      ) : null}
    </Svg>
  );
}

// ---------- main screen ----------
function Main() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [goal, setGoal] = useState(7);
  const [seq, setSeq] = useState([]); // every first letter typed this round
  const [rounds, setRounds] = useState(0);
  const [message, setMessage] = useState(null);
  const trailRef = useRef(null);
  const pop = useRef(new Animated.Value(0)).current;

  const distinct = useMemo(() => {
    const out = [];
    seq.forEach((l) => {
      if (!out.includes(l)) out.push(l);
    });
    return out;
  }, [seq]);
  const used = useMemo(() => new Set(distinct), [distinct]);

  // Celebrate when the goal is reached
  useEffect(() => {
    if (seq.length > 0 && distinct.length >= goal && !message) {
      const text = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
      setMessage(text);
      pop.setValue(0);
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
    }
  }, [distinct.length, goal]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (key) => {
    if (message) return;
    if (key === BACK) setSeq((s) => s.slice(0, -1));
    else setSeq((s) => [...s, key]);
  };

  const nextRound = () => {
    setRounds((r) => r + 1);
    setSeq([]);
    setMessage(null);
  };

  const undoLast = () => {
    setSeq((s) => s.slice(0, -1));
    setMessage(null);
  };

  const slotSize = Math.min(38, (width - 32) / goal - 4);
  const progress = Math.min(distinct.length / goal, 1);

  return (
    <View style={{ flex: 1, backgroundColor: BG_BOTTOM }}>
      <StatusBar barStyle="light-content" />

      {/* ===== TOP 1/3: text area ===== */}
      <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Sentence Hive 🐝</Text>
          <View style={styles.chips}>
            {GOALS.map((g) => (
              <Pressable
                key={g}
                onPress={() => setGoal(g)}
                style={[styles.chip, goal === g && styles.chipActive]}
              >
                <Text style={[styles.chipText, goal === g && styles.chipTextActive]}>{g}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.counterRow}>
          <Text style={styles.counter}>
            {distinct.length}
            <Text style={styles.counterGoal}> / {goal}</Text>
          </Text>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.stat}>📖 {seq.length} sentences</Text>
            <Text style={styles.stat}>🏆 {rounds} rounds done</Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        <View style={styles.slots}>
          {Array.from({ length: goal }).map((_, i) => (
            <View key={i} style={{ marginHorizontal: 2 }}>
              <SlotHex letter={distinct[i]} size={slotSize} />
            </View>
          ))}
        </View>

        <View style={styles.trailRow}>
          <ScrollView
            ref={trailRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            onContentSizeChange={() => trailRef.current?.scrollToEnd({ animated: true })}
            contentContainerStyle={{ alignItems: 'center' }}
            style={{ flex: 1 }}
          >
            {seq.length === 0 ? (
              <Text style={styles.hint}>Tap the first letter of each sentence ↓</Text>
            ) : (
              seq.map((l, i) => (
                <Text key={i} style={[styles.trailLetter, { color: COLORS[l].vivid }]}>
                  {l}
                </Text>
              ))
            )}
          </ScrollView>
          {seq.length > 0 && (
            <Pressable onPress={() => setSeq([])} style={styles.resetBtn}>
              <Text style={styles.resetText}>↺ Reset</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* ===== BOTTOM 2/3: hive keyboard ===== */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom }]}>
        <Hive used={used} onKey={onKey} />
      </View>

      {/* ===== Celebration ===== */}
      <Modal visible={!!message} transparent animationType="fade">
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.card,
              {
                transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
                opacity: pop,
              },
            ]}
          >
            <Text style={styles.cardEmoji}>🎉🐝🍯</Text>
            <Text style={styles.cardTitle}>
              {goal} letters collected!
            </Text>
            <Text style={styles.cardMsg}>{message}</Text>
            <Text style={styles.cardStat}>
              You read {seq.length} sentences this round.
            </Text>
            <View style={styles.cardLetters}>
              {distinct.map((l) => (
                <View key={l} style={{ margin: 2 }}>
                  <SlotHex letter={l} size={30} />
                </View>
              ))}
            </View>
            <Pressable onPress={nextRound} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Start next round</Text>
            </Pressable>
            <Pressable onPress={undoLast} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Oops, undo last letter</Text>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

// ---------- styles ----------
const styles = StyleSheet.create({
  top: {
    flex: 1, // 1/3
    backgroundColor: BG_TOP,
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    justifyContent: 'space-between',
  },
  bottom: {
    flex: 2, // 2/3
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  chips: { flexDirection: 'row' },
  chip: {
    marginLeft: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  chipActive: { backgroundColor: '#FFD43B', borderColor: '#FFD43B' },
  chipText: { color: '#FFFFFF', fontWeight: '800' },
  chipTextActive: { color: '#1E1450' },
  counterRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  counter: { color: '#FFD43B', fontSize: 44, fontWeight: '900', lineHeight: 48 },
  counterGoal: { color: 'rgba(255,255,255,0.6)', fontSize: 24, fontWeight: '700' },
  stat: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600' },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: '#FF6B9D' },
  slots: { flexDirection: 'row', justifyContent: 'center' },
  trailRow: { flexDirection: 'row', alignItems: 'center', height: 28 },
  trailLetter: { fontSize: 18, fontWeight: '900', marginRight: 6 },
  hint: { color: 'rgba(255,255,255,0.55)', fontSize: 13 },
  resetBtn: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  resetText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10,6,30,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
  },
  cardEmoji: { fontSize: 44, marginBottom: 6 },
  cardTitle: { fontSize: 24, fontWeight: '900', color: '#1E1450', marginBottom: 8 },
  cardMsg: { fontSize: 17, textAlign: 'center', color: '#3B2F7A', lineHeight: 24, marginBottom: 10 },
  cardStat: { fontSize: 13, color: '#7A6FB0', marginBottom: 10 },
  cardLetters: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 16 },
  primaryBtn: {
    backgroundColor: '#FF6B9D',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 18,
    width: '100%',
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  secondaryBtn: { marginTop: 10, padding: 8 },
  secondaryBtnText: { color: '#7A6FB0', fontSize: 14, fontWeight: '700' },
});
