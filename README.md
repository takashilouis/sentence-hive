# 🐝 Sentence Hive

**A colorful honeycomb keyboard for reading research papers in small chunks.**

Sentence Hive is built around one reading habit:

> Read sentences until you've seen **7 different first letters**, then take a short break.

Every time you start a new sentence, tap its first letter on the hive. Repeated letters still count as sentences read, but only *new* letters fill the goal. When the goal is reached, the app shows a short motivational message and tells you to rest. The goal can be **7, 10 or 12** different letters.

<p align="center">
  <img src="screenshots/hive-in-progress.png" width="260" alt="Reading in progress: 5 of 7 letters collected" />
  &nbsp;&nbsp;
  <img src="screenshots/round-complete.png" width="260" alt="Round complete: motivational break message" />
  &nbsp;&nbsp;
  <img src="screenshots/hive-empty-12.png" width="260" alt="Fresh round with a goal of 12 letters" />
</p>

## ✨ Features

- **Honeycomb keyboard:** A–Z plus an undo key (⌫), set out in rows of 5-6-5-6-5 hexagons on the bottom two-thirds of the screen.
- **A rainbow that fills in:** every letter has its own color. Unused letters are pale. Once you use one, it lights up with a white border, so you can see your progress on the hive itself.
- **Live progress at the top:** the top third shows a big counter (`5 / 7`), a progress bar, a slot for each letter you still need, and a trail of every letter you've typed.
- **Adjustable goal:** switch between 7, 10 or 12 different letters at any time.
- **Break message:** a random encouraging message when you finish a round, with your sentence count and the letters you collected.
- **Mistake-friendly:** undo with ⌫, use "Oops, undo last letter" on the break card, or reset the round.

## 🧭 How to use it

1. Pick your goal (7, 10 or 12) in the top-right.
2. Start reading. For each new sentence, tap its first letter.
3. Keep going until every slot is filled.
4. Read the message and take your break ☕. Then tap **Start next round**.

## 🚀 Run it on your iPhone (works from Windows, no Mac needed)

You need the free **[Expo Go](https://apps.apple.com/app/expo-go/id982107779)** app on your iPhone.

### Option A: in the browser (no install)
1. Open [snack.expo.dev](https://snack.expo.dev) and paste the contents of `App.js`.
2. Add the `react-native-svg` and `react-native-safe-area-context` dependencies when Snack asks.
3. Click **My Device** and scan the QR code with your iPhone camera.

### Option B: from this repo
Requires [Node.js LTS](https://nodejs.org).

```bash
git clone https://github.com/takashilouis/sentence-hive.git
cd sentence-hive
npm install
npx expo install --fix   # lines up React / React Native versions with your Expo SDK
npx expo start
```

Scan the QR code with your iPhone camera; it opens in Expo Go. Your phone and computer need to be on the same Wi-Fi. If they can't connect, run `npx expo start --tunnel`.

## 🛠 Tech

- [React Native](https://reactnative.dev) + [Expo](https://expo.dev)
- [`react-native-svg`](https://github.com/software-mansion/react-native-svg) for the hexagons
- [`react-native-safe-area-context`](https://github.com/AppAndFlow/react-native-safe-area-context) for notch-safe layout

Taps are matched to the nearest hexagon center, so each hexagon responds exactly within its own shape, even though the hexagons are packed edge to edge.

```
App.js          # the whole app: hive layout, state, celebration card
index.js        # Expo entry point
app.json        # Expo config
screenshots/    # images used in this README
```

## 🗺 Ideas for later

- Remember the goal and round count between sessions (AsyncStorage)
- A break timer after each round
- Daily reading statistics

---

*Screenshots are rendered previews of the app's layout at iPhone size (390×844).*
