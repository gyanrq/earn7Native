import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {RootStackParamList} from '../../App';
import {useGameStore} from '../store/gameStore';
import {COLORS, FONTS, FONT_WEIGHTS, PLAYER_COLORS} from '../constants/theme';
import {TokenIndex, PlayerIndex} from '../constants/types';
import LudoBoard from '../components/Board/LudoBoard';
import Dice from '../components/Dice/Dice';
import PlayerCard from '../components/UI/PlayerCard';
import WinModal from '../components/UI/WinModal';
import GameMenu from '../components/UI/GameMenu';

const {width, height} = Dimensions.get('window');
const BOARD_SIZE = Math.min(width - 8, height * 0.52);

type NavProp = StackNavigationProp<RootStackParamList, 'Game'>;
type GameRouteProp = RouteProp<RootStackParamList, 'Game'>;

export default function GameScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<GameRouteProp>();
  const {
    gameState,
    startNewGame,
    rollDiceAction,
    moveTokenAction,
    triggerAITurn,
    resetGame,
    settings,
    updateSettings,
  } = useGameStore();

  const [showMenu, setShowMenu] = useState(false);
  const [showWin, setShowWin] = useState(false);

  const statusAnim = useRef(new Animated.Value(0)).current;
  const boardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const {playerCount, aiPlayers, difficulty} = route.params;
    if (playerCount > 0) {
      startNewGame(playerCount, aiPlayers, difficulty);
    }
    animateIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animateIn = () => {
    boardAnim.setValue(0);
    statusAnim.setValue(0);
    Animated.parallel([
      Animated.spring(boardAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(statusAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // AI auto-play
  useEffect(() => {
    if (!gameState) {
      return;
    }
    if (gameState.phase !== 'playing') {
      return;
    }
    const currentPlayer = gameState.players[gameState.currentPlayer];
    if (!currentPlayer.isAI) {
      return;
    }
    if (gameState.turnPhase !== 'roll') {
      return;
    }

    const delay =
      settings.animationSpeed === 'fast'
        ? 350
        : settings.animationSpeed === 'slow'
        ? 1400
        : 800;

    const timer = setTimeout(() => {
      triggerAITurn();
    }, delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    gameState?.currentPlayer,
    gameState?.turnPhase,
    gameState?.phase,
  ]);

  // Win modal trigger
  useEffect(() => {
    if (gameState?.phase === 'finished') {
      setTimeout(() => setShowWin(true), 800);
    }
  }, [gameState?.phase]);

  const handleRoll = useCallback(() => {
    if (!gameState) {
      return;
    }
    if (gameState.phase !== 'playing') {
      return;
    }
    if (gameState.turnPhase !== 'roll') {
      return;
    }
    if (gameState.players[gameState.currentPlayer].isAI) {
      return;
    }
    if (settings.hapticsEnabled) {
      try {
        ReactNativeHapticFeedback.trigger('impactMedium', {
          enableVibrateFallback: true,
          ignoreAndroidSystemSettings: false,
        });
      } catch {}
    }
    rollDiceAction();
  }, [gameState, settings.hapticsEnabled, rollDiceAction]);

  const handleTokenPress = useCallback(
    (playerIdx: number, tokenIdx: number) => {
      if (!gameState) {
        return;
      }
      if (playerIdx !== gameState.currentPlayer) {
        return;
      }
      if (!gameState.movableTokens.includes(tokenIdx)) {
        return;
      }
      if (gameState.turnPhase !== 'move') {
        return;
      }
      if (gameState.phase !== 'playing') {
        return;
      }
      if (settings.hapticsEnabled) {
        try {
          ReactNativeHapticFeedback.trigger('impactLight', {
            enableVibrateFallback: true,
            ignoreAndroidSystemSettings: false,
          });
        } catch {}
      }
      moveTokenAction(tokenIdx as TokenIndex);
    },
    [gameState, settings.hapticsEnabled, moveTokenAction],
  );

  const handlePlayAgain = () => {
    setShowWin(false);
    const {playerCount, aiPlayers, difficulty} = route.params;
    startNewGame(
      playerCount > 0 ? playerCount : 4,
      aiPlayers,
      difficulty,
    );
    animateIn();
  };

  const handleGoHome = () => {
    setShowWin(false);
    resetGame();
    navigation.navigate('Home');
  };

  if (!gameState) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Setting up board...</Text>
      </View>
    );
  }

  const currentPlayer = gameState.players[gameState.currentPlayer];
  const currentPC = PLAYER_COLORS[gameState.currentPlayer];
  const canRoll =
    gameState.turnPhase === 'roll' &&
    !currentPlayer.isAI &&
    gameState.phase === 'playing';

  const tokensByPlayer = gameState.players.map(p => p.tokens);

  // Board layout:  Green(2)=TL  Yellow(3)=TR
  //                Red(0)=BL    Blue(1)=BR
  const topLeft = gameState.players[2];
  const topRight = gameState.players[3];
  const botLeft = gameState.players[0];
  const botRight = gameState.players[1];

  return (
    <View style={styles.container}>
      {/* Active player colour glow at top */}
      <Animated.View
        style={[
          styles.bgGlow,
          {
            backgroundColor: currentPC.primary,
            opacity: statusAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.07],
            }),
          },
        ]}
      />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.menuBtn}
            onPress={() => setShowMenu(true)}>
            <Text style={styles.menuIcon}>☰</Text>
          </TouchableOpacity>

          <View
            style={[
              styles.turnIndicator,
              {
                borderColor: currentPC.primary + '60',
                backgroundColor: currentPC.bg,
              },
            ]}>
            <View
              style={[styles.turnDot, {backgroundColor: currentPC.primary}]}
            />
            <Text style={[styles.turnText, {color: currentPC.primary}]}>
              {currentPlayer.name}'s Turn
            </Text>
            {currentPlayer.isAI && (
              <Text style={styles.aiIndicator}>🤖</Text>
            )}
          </View>

          <View style={styles.turnCountBox}>
            <Text style={styles.turnCountText}>#{gameState.turnCount}</Text>
          </View>
        </View>

        {/* Top player cards — Green (TL) and Yellow (TR) */}
        <View style={styles.playerRow}>
          {[topLeft, topRight].filter(Boolean).map(player => (
            <PlayerCard
              key={player.id}
              player={player}
              isActive={gameState.currentPlayer === player.id}
              position={player.id === 2 ? 'top-left' : 'top-right'}
              compact
            />
          ))}
        </View>

        {/* Board */}
        <Animated.View
          style={[
            styles.boardWrap,
            {transform: [{scale: boardAnim}], opacity: boardAnim},
          ]}>
          <LudoBoard
            size={BOARD_SIZE}
            tokens={tokensByPlayer}
            movableTokenIds={gameState.movableTokens}
            currentPlayer={gameState.currentPlayer}
            onTokenPress={handleTokenPress}
            playerCount={gameState.players.length}
          />
          {gameState.movableTokens.length > 0 && (
            <View
              style={[
                styles.boardGlowBorder,
                {borderColor: currentPC.primary + '80'},
              ]}
            />
          )}
        </Animated.View>

        {/* Bottom player cards — Red (BL) and Blue (BR) */}
        <View style={styles.playerRow}>
          {[botLeft, botRight].filter(Boolean).map(player => (
            <PlayerCard
              key={player.id}
              player={player}
              isActive={gameState.currentPlayer === player.id}
              position={player.id === 0 ? 'bottom-left' : 'bottom-right'}
              compact
            />
          ))}
        </View>

        {/* Dice + status row */}
        <View style={styles.diceRow}>
          <View style={styles.statusBox}>
            {gameState.turnPhase === 'roll' && !currentPlayer.isAI && (
              <Text style={styles.statusText}>Roll the dice!</Text>
            )}
            {gameState.turnPhase === 'move' && !currentPlayer.isAI && (
              <Text style={styles.statusText}>
                {gameState.movableTokens.length === 1
                  ? 'Tap token to move'
                  : 'Choose a token'}
              </Text>
            )}
            {currentPlayer.isAI && (
              <Text
                style={[styles.statusText, {color: COLORS.purpleLight}]}>
                AI is thinking...
              </Text>
            )}
            {gameState.diceValue === 6 &&
              !currentPlayer.isAI &&
              gameState.turnPhase === 'roll' && (
                <Text
                  style={[styles.bonusText, {color: currentPC.primary}]}>
                  🎉 Extra turn!
                </Text>
              )}
            {gameState.consecutiveSixes === 2 && (
              <Text style={[styles.bonusText, {color: COLORS.warning}]}>
                ⚠️ Two 6s in a row!
              </Text>
            )}
          </View>

          <Dice
            value={gameState.diceValue}
            rolling={gameState.diceRolling}
            onRoll={handleRoll}
            disabled={!canRoll}
            playerColor={currentPC.primary}
          />
        </View>
      </SafeAreaView>

      <GameMenu
        visible={showMenu}
        onResume={() => setShowMenu(false)}
        onRestart={() => {
          setShowMenu(false);
          handlePlayAgain();
        }}
        onHome={() => {
          setShowMenu(false);
          handleGoHome();
        }}
        soundEnabled={settings.soundEnabled}
        onToggleSound={() =>
          updateSettings({soundEnabled: !settings.soundEnabled})
        }
      />

      {gameState.phase === 'finished' && gameState.winner !== null && (
        <WinModal
          visible={showWin}
          gameState={gameState}
          onPlayAgain={handlePlayAgain}
          onGoHome={handleGoHome}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.bg},
  bgGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  safe: {flex: 1},
  loading: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 18,
    color: COLORS.whiteAlpha70,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    justifyContent: 'space-between',
  },
  menuBtn: {
    width: 38,
    height: 38,
    backgroundColor: COLORS.bgCard,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
  },
  menuIcon: {fontSize: 17, color: COLORS.whiteAlpha70},
  turnIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    borderWidth: 1.5,
  },
  turnDot: {width: 10, height: 10, borderRadius: 5},
  turnText: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 14,
  },
  aiIndicator: {fontSize: 13},
  turnCountBox: {
    width: 38,
    height: 38,
    backgroundColor: COLORS.bgCard,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
  },
  turnCountText: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 11,
    color: COLORS.whiteAlpha40,
  },

  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    marginVertical: 4,
    gap: 6,
  },

  boardWrap: {alignSelf: 'center', position: 'relative'},
  boardGlowBorder: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 17,
    borderWidth: 2,
    pointerEvents: 'none',
  },

  diceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 6,
    marginTop: 2,
  },
  statusBox: {flex: 1, paddingRight: 14},
  statusText: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 15,
    color: COLORS.whiteAlpha70,
  },
  bonusText: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 12,
    marginTop: 3,
  },
});
