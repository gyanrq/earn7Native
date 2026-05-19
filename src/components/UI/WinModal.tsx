import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS, FONTS, FONT_WEIGHTS, PLAYER_COLORS} from '../../constants/theme';
import {GameState} from '../../constants/types';

const {width} = Dimensions.get('window');

interface WinModalProps {
  visible: boolean;
  gameState: GameState;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export default function WinModal({
  visible,
  gameState,
  onPlayAgain,
  onGoHome,
}: WinModalProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const confettiAnims = useRef(
    Array.from({length: 12}, () => ({
      y: new Animated.Value(-20),
      x: new Animated.Value(0),
      opacity: new Animated.Value(0),
      rotate: new Animated.Value(0),
    })),
  ).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0);
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      }).start();

      confettiAnims.forEach((anim, i) => {
        anim.y.setValue(-20);
        anim.x.setValue(0);
        anim.opacity.setValue(0);
        anim.rotate.setValue(0);
        const delay = i * 80;
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(anim.opacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(anim.y, {
              toValue: 200 + Math.random() * 150,
              duration: 1200,
              useNativeDriver: true,
            }),
            Animated.timing(anim.x, {
              toValue: (Math.random() - 0.5) * 200,
              duration: 1200,
              useNativeDriver: true,
            }),
            Animated.timing(anim.rotate, {
              toValue: Math.random() * 5,
              duration: 1200,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      });
    } else {
      scaleAnim.setValue(0);
      confettiAnims.forEach(a => {
        a.y.setValue(-20);
        a.x.setValue(0);
        a.opacity.setValue(0);
        a.rotate.setValue(0);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) {
    return null;
  }
  if (gameState.winner === null) {
    return null;
  }

  const winner = gameState.players[gameState.winner];
  if (!winner) {
    return null;
  }

  const pc = PLAYER_COLORS[winner.id];
  const duration = Math.floor((Date.now() - gameState.gameStartTime) / 1000);
  const mins = Math.floor(duration / 60);
  const secs = duration % 60;

  const CONFETTI_COLORS = [
    COLORS.red,
    COLORS.blue,
    COLORS.green,
    COLORS.yellow,
    COLORS.purple,
    COLORS.white,
  ];
  const CONFETTI_SHAPES = ['■', '●', '▲', '★', '◆'];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        {/* Confetti */}
        {confettiAnims.map((anim, i) => {
          const spin = anim.rotate.interpolate({
            inputRange: [0, 5],
            outputRange: ['0deg', '1800deg'],
          });
          const xOffset = ((i * 37) % 100) - 50;
          return (
            <Animated.Text
              key={i}
              style={[
                styles.confetti,
                {
                  left: width / 2 - 8 + xOffset,
                  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  opacity: anim.opacity,
                  transform: [
                    {translateY: anim.y},
                    {translateX: anim.x},
                    {rotate: spin},
                  ],
                },
              ]}>
              {CONFETTI_SHAPES[i % CONFETTI_SHAPES.length]}
            </Animated.Text>
          );
        })}

        <Animated.View
          style={[styles.modal, {transform: [{scale: scaleAnim}]}]}>
          <LinearGradient
            colors={[pc.primary + '30', COLORS.bgCard, COLORS.bgCard]}
            style={styles.gradient}>
            {/* Trophy */}
            <Text style={styles.trophy}>🏆</Text>

            <Text style={[styles.winnerLabel, {color: pc.primary}]}>
              {winner.name} Wins!
            </Text>

            {!winner.isAI ? (
              <Text style={styles.subtitle}>Congratulations! 🎉</Text>
            ) : (
              <Text style={styles.subtitle}>Better luck next time! 😤</Text>
            )}

            {/* Rankings */}
            <View style={styles.rankings}>
              {gameState.rankings.map((playerIdx, rank) => {
                const p = gameState.players[playerIdx];
                const ppc = PLAYER_COLORS[playerIdx];
                const medals = ['🥇', '🥈', '🥉', '4️⃣'];
                return (
                  <View key={playerIdx} style={styles.rankRow}>
                    <Text style={styles.medal}>{medals[rank] ?? '🎖️'}</Text>
                    <View
                      style={[styles.rankDot, {backgroundColor: ppc.primary}]}
                    />
                    <Text style={styles.rankName}>{p.name}</Text>
                    <Text style={styles.rankCaptures}>
                      🎯 {p.stats.captures} captures
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              <StatBox
                icon="⏱️"
                value={`${mins}:${secs.toString().padStart(2, '0')}`}
                label="Time"
              />
              <StatBox
                icon="🎲"
                value={String(gameState.turnCount)}
                label="Turns"
              />
              <StatBox
                icon="💥"
                value={String(
                  gameState.players.reduce((s, p) => s + p.stats.captures, 0),
                )}
                label="Captures"
              />
            </View>

            {/* Buttons */}
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={onPlayAgain}>
              <LinearGradient
                colors={[COLORS.purple, '#5b21b6']}
                style={styles.btnGrad}>
                <Text style={styles.primaryBtnText}>🎲 Play Again</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryBtn} onPress={onGoHome}>
              <Text style={styles.secondaryBtnText}>🏠 Main Menu</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

function StatBox({
  icon,
  value,
  label,
}: {
  icon: string;
  value: string;
  label: string;
}) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statBoxIcon}>{icon}</Text>
      <Text style={styles.statBoxValue}>{value}</Text>
      <Text style={styles.statBoxLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confetti: {
    position: 'absolute',
    top: 100,
    fontSize: 16,
    fontWeight: 'bold',
  },
  modal: {
    width: width - 48,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha20,
  },
  gradient: {padding: 28, alignItems: 'center'},
  trophy: {fontSize: 72, marginBottom: 12},
  winnerLabel: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 32,
    letterSpacing: 1,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 16,
    color: COLORS.whiteAlpha70,
    marginBottom: 20,
  },
  rankings: {width: '100%', marginBottom: 20, gap: 8},
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.whiteAlpha10,
    padding: 10,
    borderRadius: 10,
    gap: 10,
  },
  medal: {fontSize: 20},
  rankDot: {width: 10, height: 10, borderRadius: 5},
  rankName: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 14,
    color: COLORS.white,
    flex: 1,
  },
  rankCaptures: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 12,
    color: COLORS.whiteAlpha70,
  },
  statsRow: {flexDirection: 'row', gap: 12, marginBottom: 24},
  statBox: {
    flex: 1,
    backgroundColor: COLORS.whiteAlpha10,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statBoxIcon: {fontSize: 20, marginBottom: 4},
  statBoxValue: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 18,
    color: COLORS.white,
  },
  statBoxLabel: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 11,
    color: COLORS.whiteAlpha40,
    marginTop: 2,
  },
  primaryBtn: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
  },
  btnGrad: {paddingVertical: 16, alignItems: 'center'},
  primaryBtnText: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 18,
    color: COLORS.white,
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha20,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 16,
    color: COLORS.whiteAlpha70,
  },
});
