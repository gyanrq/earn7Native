# 🎲 Ludo Offline — Bare React Native CLI

Fully offline Ludo game with AI opponents, haptic feedback, and smooth animations — built with **Bare React Native CLI** (no Expo).

---

## What Changed from Expo → Bare RN

| Expo Package | Bare RN Replacement |
|---|---|
| `expo` | ❌ Removed |
| `expo-status-bar` | `StatusBar` from `react-native` |
| `expo-linear-gradient` | `react-native-linear-gradient` |
| `expo-haptics` | `react-native-haptic-feedback` |
| `expo-av` | *(removed — no audio in this version)* |
| `expo-font` + `@expo-google-fonts/nunito` | System fonts (`Platform.select`) |
| `expo-splash-screen` | ❌ Removed (use native splash) |
| `registerRootComponent` from expo | `AppRegistry` from `react-native` |

All animations (`Animated.spring`, `Animated.loop`, `Animated.sequence`, `Animated.parallel`, `useNativeDriver: true`) are **100% preserved** — they use core React Native APIs, not Expo.

---

## Prerequisites

- **Node.js** ≥ 18
- **React Native CLI** environment set up: https://reactnative.dev/docs/environment-setup
- **Android Studio** (for Android) with SDK + NDK configured
- **Xcode** (for iOS, macOS only)
- **JDK 17** (for Android)

---

## Setup Instructions

### 1. Initialize a new bare RN project

```bash
npx @react-native-community/cli@latest init LudoOffline --template react-native-template-typescript
cd LudoOffline
```

### 2. Copy source files

Replace the generated `src/`, `App.tsx`, `index.js` with files from this package.

### 3. Install dependencies

```bash
npm install

# or yarn
yarn install
```

### 4. iOS extra step — install pods

```bash
cd ios && pod install && cd ..
```

### 5. Android extra step — react-native-linear-gradient

Open `android/app/build.gradle` and ensure `compileSdkVersion` is 34+.

The auto-linking handles the rest.

---

## Running the App

```bash
# Start Metro bundler
npx react-native start

# Android (in a new terminal)
npx react-native run-android

# iOS (macOS only)
npx react-native run-ios
```

---

## Native Linking Notes

All packages in this project support **auto-linking** (React Native 0.60+). No manual `react-native link` needed.

### react-native-linear-gradient (Android)
Auto-linked. If you see a build error, add to `android/settings.gradle`:
```
include ':react-native-linear-gradient'
project(':react-native-linear-gradient').projectDir = new File(rootProject.projectDir, '../node_modules/react-native-linear-gradient/android')
```

### react-native-haptic-feedback (iOS)
No extra step needed — auto-linked via CocoaPods.

### react-native-svg (needed for the board)
Auto-linked. On iOS run `pod install` after `npm install`.

---

## Font Notes

The original Expo project used **Nunito** (Google Fonts). In Bare RN, we use system fonts:
- **iOS**: SF Pro (System font), with `fontWeight` for thickness variants
- **Android**: Roboto / `sans-serif`, with `sans-serif-medium`, `sans-serif-bold`, `sans-serif-black`

To use Nunito, download the `.ttf` files and add them:

**Android** — copy to `android/app/src/main/assets/fonts/`

**iOS** — add to Xcode project and `Info.plist`:
```xml
<key>UIAppFonts</key>
<array>
  <string>Nunito-Regular.ttf</string>
  <string>Nunito-Bold.ttf</string>
  ...
</array>
```
Then update `FONTS` in `src/constants/theme.ts` to use `'Nunito-Regular'` etc.

---

## Project Structure

```
LudoOffline/
├── App.tsx                         # Root with NavigationContainer
├── index.js                        # AppRegistry entry point
├── src/
│   ├── components/
│   │   ├── Board/
│   │   │   └── LudoBoard.tsx       # SVG board (react-native-svg)
│   │   ├── Dice/
│   │   │   └── Dice.tsx            # Animated dice with shake/spin/glow
│   │   └── UI/
│   │       ├── GameMenu.tsx        # Pause modal
│   │       ├── PlayerCard.tsx      # Per-player status card
│   │       └── WinModal.tsx        # Win screen with confetti animation
│   ├── constants/
│   │   ├── boardConfig.ts          # Board cell coordinates
│   │   ├── gameRules.ts            # Rule constants
│   │   ├── theme.ts                # Colors, system fonts, spacing
│   │   └── types.ts                # TypeScript interfaces
│   ├── engine/
│   │   ├── aiPlayer.ts             # Easy / Medium / Hard AI
│   │   ├── gameEngine.ts           # Core game logic
│   │   ├── moveValidator.ts        # Valid moves calculator
│   │   └── pathMapper.ts           # Grid coordinate mapper
│   ├── screens/
│   │   ├── GameScreen.tsx          # Main game screen
│   │   ├── HomeScreen.tsx          # Start / setup screen
│   │   ├── SettingsScreen.tsx      # Settings toggles
│   │   └── StatsScreen.tsx         # Game statistics
│   └── store/
│       └── gameStore.ts            # Zustand state (AsyncStorage backed)
├── package.json
├── tsconfig.json
├── babel.config.js
└── metro.config.js
```

---

## Animations Preserved

Every animation from the original is kept intact:

- **Board entrance**: `Animated.spring` scale-in on game start
- **Dice shake**: `Animated.loop` left-right shake + rotate + scale-up while rolling
- **Dice glow pulse**: `Animated.loop` opacity pulse when it's your turn
- **Home screen logo**: `Animated.spring` scale-in + `Animated.loop` pulse
- **Home screen slide-in**: `Animated.spring` translateY + fade
- **Win modal**: `Animated.spring` scale-in + 12-particle confetti with `Animated.timing` y/x/rotate
- **Turn glow**: `Animated.Value` interpolated background opacity

All use `useNativeDriver: true` for 60fps performance on the UI thread.
# earn7Native
