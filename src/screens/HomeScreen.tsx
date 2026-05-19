import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '../../App';
import {COLORS, FONTS, FONT_WEIGHTS, PLAYER_COLORS} from '../constants/theme';
import {useGameStore} from '../store/gameStore';
import {Difficulty} from '../constants/types';

const {width, height} = Dimensions.get('window');
type NavProp = StackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const {loadSavedGame, loadSettings, loadStats} = useGameStore();

  const [playerCount, setPlayerCount] = useState(4);
  const [aiPlayers, setAiPlayers] = useState<number[]>([1, 2, 3]);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [hasSavedGame, setHasSavedGame] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const logoScale = useRef(new Animated.Value(0.75)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadSettings();
    loadStats();
    checkSavedGame();
    animateIn();
    startPulse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkSavedGame = async () => {
    const saved = await loadSavedGame();
    setHasSavedGame(saved);
  };

  const animateIn = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 80,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 1300,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1300,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const toggleAI = (idx: number) => {
    setAiPlayers(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx],
    );
  };

  const handleStartGame = () => {
    navigation.navigate('Game', {playerCount, aiPlayers, difficulty});
  };

  const handleResumeGame = () => {
    navigation.navigate('Game', {
      playerCount: 0,
      aiPlayers: [],
      difficulty: 'medium',
    });
  };

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  const diffColors: Record<Difficulty, string> = {
    easy: COLORS.green,
    medium: COLORS.yellow,
    hard: COLORS.red,
  };
  const diffIcons: Record<Difficulty, string> = {
    easy: '😊',
    medium: '😤',
    hard: '😈',
  };

  // Mini-board quadrants: TL=Green, TR=Yellow, BL=Red, BR=Blue
  const miniQuadrants = [
    {color: COLORS.green},
    {color: COLORS.yellow},
    {color: COLORS.red},
    {color: COLORS.blue},
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0f0f1e', '#13132e', '#0f0f1e']}
        style={StyleSheet.absoluteFill}
      />

      {/* Background blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />
      <View style={styles.blob3} />

      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          bounces={false}>
          {/* Logo */}
          <Animated.View
            style={[
              styles.logoContainer,
              {opacity: fadeAnim, transform: [{scale: logoScale}]},
            ]}>
            <Animated.View
              style={[
                styles.logoBoard,
                {transform: [{scale: pulseAnim}]},
              ]}>
              {miniQuadrants.map((q, i) => (
                <View
                  key={i}
                  style={[styles.logoQuadrant, {backgroundColor: q.color}]}
                />
              ))}
              <View style={styles.logoCentre} />
            </Animated.View>
            <Text style={styles.logoTitle}>LUDO</Text>
            <Text style={styles.logoSubtitle}>OFFLINE</Text>
          </Animated.View>

          {/* Main Setup Card */}
          <Animated.View
            style={[
              styles.card,
              {opacity: fadeAnim, transform: [{translateY: slideAnim}]},
            ]}>
            {/* Player Count */}
            <Text style={styles.sectionLabel}>Players</Text>
            <View style={styles.row}>
              {[2, 3, 4].map(count => (
                <TouchableOpacity
                  key={count}
                  style={[
                    styles.countBtn,
                    playerCount === count && styles.countBtnActive,
                  ]}
                  onPress={() => {
                    setPlayerCount(count);
                    setAiPlayers(
                      Array.from({length: count - 1}, (_, i) => i + 1),
                    );
                  }}>
                  <Text
                    style={[
                      styles.countBtnText,
                      playerCount === count && styles.countBtnTextActive,
                    ]}>
                    {count}
                  </Text>
                  <Text style={styles.countBtnSub}>
                    {count === 2 ? '1v1' : count === 3 ? '3P' : '4P'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Who's Playing */}
            <Text style={[styles.sectionLabel, {marginTop: 22}]}>
              Who's Playing?
            </Text>
            <View style={styles.playersRow}>
              {Array.from({length: playerCount}, (_, i) => {
                const pc = PLAYER_COLORS[i];
                const isAI = aiPlayers.includes(i);
                return (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.playerToggle,
                      {
                        borderColor: isAI
                          ? pc.primary
                          : pc.primary + '50',
                      },
                      isAI && {backgroundColor: pc.bg},
                    ]}
                    onPress={() => i > 0 && toggleAI(i)}
                    disabled={i === 0}
                    activeOpacity={i === 0 ? 1 : 0.75}>
                    <View
                      style={[
                        styles.playerDot,
                        {backgroundColor: pc.primary},
                      ]}
                    />
                    <Text
                      style={[
                        styles.playerToggleName,
                        {color: pc.primary},
                      ]}>
                      {pc.name}
                    </Text>
                    <Text style={styles.playerToggleType}>
                      {i === 0 ? '👤 You' : isAI ? '🤖 AI' : '👤 P' + (i + 1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Difficulty */}
            {aiPlayers.length > 0 && (
              <>
                <Text style={[styles.sectionLabel, {marginTop: 22}]}>
                  AI Difficulty
                </Text>
                <View style={styles.row}>
                  {difficulties.map(d => (
                    <TouchableOpacity
                      key={d}
                      style={[
                        styles.diffBtn,
                        {borderColor: diffColors[d] + '70'},
                        difficulty === d && {
                          backgroundColor: diffColors[d] + '25',
                          borderColor: diffColors[d],
                        },
                      ]}
                      onPress={() => setDifficulty(d)}>
                      <Text style={styles.diffIcon}>{diffIcons[d]}</Text>
                      <Text
                        style={[
                          styles.diffText,
                          {
                            color:
                              difficulty === d
                                ? diffColors[d]
                                : COLORS.whiteAlpha40,
                          },
                        ]}>
                        {d.charAt(0).toUpperCase() + d.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* Start Button */}
            <TouchableOpacity
              style={styles.startBtn}
              onPress={handleStartGame}
              activeOpacity={0.85}>
              <LinearGradient
                colors={[COLORS.purple, '#4c1db8']}
                style={styles.startBtnGrad}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1}}>
                <Text style={styles.startBtnText}>🎲  Start Game</Text>
              </LinearGradient>
            </TouchableOpacity>

            {hasSavedGame && (
              <TouchableOpacity
                style={styles.resumeBtn}
                onPress={handleResumeGame}>
                <Text style={styles.resumeBtnText}>▶  Resume Saved Game</Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          {/* Bottom Nav */}
          <Animated.View style={[styles.bottomRow, {opacity: fadeAnim}]}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Stats')}>
              <Text style={styles.iconBtnEmoji}>📊</Text>
              <Text style={styles.iconBtnLabel}>Stats</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Settings')}>
              <Text style={styles.iconBtnEmoji}>⚙️</Text>
              <Text style={styles.iconBtnLabel}>Settings</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.bg},
  safe: {flex: 1},
  scroll: {paddingHorizontal: 20, paddingBottom: 36, alignItems: 'center'},

  blob1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -80,
    left: -80,
    backgroundColor: 'rgba(109,40,217,0.1)',
  },
  blob2: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    bottom: 70,
    right: -60,
    backgroundColor: 'rgba(45,125,210,0.08)',
  },
  blob3: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: height * 0.44,
    left: width * 0.28,
    backgroundColor: 'rgba(39,174,96,0.07)',
  },

  logoContainer: {alignItems: 'center', marginTop: 40, marginBottom: 28},
  logoBoard: {
    width: 80,
    height: 80,
    borderRadius: 18,
    backgroundColor: COLORS.bgCard,
    borderWidth: 2,
    borderColor: COLORS.whiteAlpha20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: COLORS.purple,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 12,
  },
  logoQuadrant: {width: '50%', height: '50%'},
  logoCentre: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    top: 29,
    left: 29,
  },
  logoTitle: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 52,
    color: COLORS.white,
    letterSpacing: 10,
    textShadowColor: COLORS.purple,
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 28,
  },
  logoSubtitle: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 13,
    color: COLORS.whiteAlpha40,
    letterSpacing: 7,
    marginTop: -4,
  },

  card: {
    width: '100%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.5,
    shadowRadius: 28,
    elevation: 12,
  },

  sectionLabel: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 11,
    color: COLORS.whiteAlpha40,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    marginBottom: 11,
  },

  row: {flexDirection: 'row', gap: 10},

  countBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.whiteAlpha20,
    alignItems: 'center',
  },
  countBtnActive: {
    backgroundColor: COLORS.purple + '25',
    borderColor: COLORS.purple,
  },
  countBtnText: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 22,
    color: COLORS.whiteAlpha40,
  },
  countBtnTextActive: {color: COLORS.purpleLight},
  countBtnSub: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 10,
    color: COLORS.whiteAlpha20,
    marginTop: 2,
  },

  playersRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  playerToggle: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    minWidth: 72,
  },
  playerDot: {width: 12, height: 12, borderRadius: 6, marginBottom: 5},
  playerToggleName: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 13,
  },
  playerToggleType: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 10,
    color: COLORS.whiteAlpha40,
    marginTop: 3,
  },

  diffBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  diffIcon: {fontSize: 22, marginBottom: 5},
  diffText: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 12,
  },

  startBtn: {marginTop: 24, borderRadius: 16, overflow: 'hidden'},
  startBtnGrad: {paddingVertical: 18, alignItems: 'center'},
  startBtnText: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 19,
    color: COLORS.white,
    letterSpacing: 1,
  },

  resumeBtn: {
    marginTop: 11,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.whiteAlpha20,
    alignItems: 'center',
  },
  resumeBtnText: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 15,
    color: COLORS.whiteAlpha70,
  },

  bottomRow: {flexDirection: 'row', gap: 14, marginTop: 20},
  iconBtn: {
    alignItems: 'center',
    padding: 18,
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
  },
  iconBtnEmoji: {fontSize: 28, marginBottom: 6},
  iconBtnLabel: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 13,
    color: COLORS.whiteAlpha70,
  },
});
