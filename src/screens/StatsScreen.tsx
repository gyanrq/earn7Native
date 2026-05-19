import React, {useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {COLORS, FONTS, FONT_WEIGHTS} from '../constants/theme';
import {useGameStore} from '../store/gameStore';

export default function StatsScreen() {
  const navigation = useNavigation();
  const {stats, loadStats} = useGameStore();

  useEffect(() => {
    loadStats();
  }, []);

  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
      : 0;

  const formatTime = (secs: number) => {
    if (!secs || secs === Infinity || secs <= 0) {
      return '--';
    }
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Statistics</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Win rate card */}
          <View style={styles.winRateCard}>
            <View style={styles.winRateCircle}>
              <Text style={styles.winRateNumber}>{winRate}%</Text>
              <Text style={styles.winRateLabel}>Win Rate</Text>
            </View>
            <View style={styles.winRateSide}>
              <MiniStat
                label="Games Played"
                value={stats.gamesPlayed}
                icon="🎮"
              />
              <MiniStat
                label="Wins"
                value={stats.gamesWon}
                icon="🏆"
                color={COLORS.yellow}
              />
              <MiniStat
                label="Losses"
                value={stats.gamesLost}
                icon="😔"
                color={COLORS.red}
              />
            </View>
          </View>

          {/* Detailed stats */}
          <View style={styles.statsGrid}>
            <StatCard
              icon="💥"
              label="Total Captures"
              value={String(stats.totalCaptures)}
            />
            <StatCard
              icon="👣"
              label="Total Moves"
              value={String(stats.totalMoves)}
            />
            <StatCard
              icon="⚡"
              label="Fastest Win"
              value={formatTime(stats.fastestWin)}
              color={COLORS.green}
            />
            <StatCard
              icon="🕐"
              label="Longest Game"
              value={formatTime(stats.longestGame)}
            />
          </View>

          {stats.gamesPlayed === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🎲</Text>
              <Text style={styles.emptyText}>No games played yet!</Text>
              <Text style={styles.emptySubtext}>
                Play your first game to see stats here.
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function MiniStat({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: string;
  color?: string;
}) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniStatIcon}>{icon}</Text>
      <View>
        <Text style={[styles.miniStatValue, color ? {color} : {}]}>
          {value}
        </Text>
        <Text style={styles.miniStatLabel}>{label}</Text>
      </View>
    </View>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statCardIcon}>{icon}</Text>
      <Text style={[styles.statCardValue, color ? {color} : {}]}>{value}</Text>
      <Text style={styles.statCardLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.bg},
  safe: {flex: 1},
  scrollContent: {padding: 20, paddingBottom: 40},
  header: {flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12},
  backBtn: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.bgCard,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
  },
  backIcon: {fontSize: 20, color: COLORS.white},
  title: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 24,
    color: COLORS.white,
  },
  winRateCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 20,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
    gap: 20,
  },
  winRateCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.purple + '30',
    borderWidth: 3,
    borderColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  winRateNumber: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 24,
    color: COLORS.purpleLight,
  },
  winRateLabel: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 10,
    color: COLORS.whiteAlpha40,
    letterSpacing: 1,
  },
  winRateSide: {flex: 1, gap: 12},
  miniStat: {flexDirection: 'row', alignItems: 'center', gap: 10},
  miniStatIcon: {fontSize: 18},
  miniStatValue: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 18,
    color: COLORS.white,
  },
  miniStatLabel: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 11,
    color: COLORS.whiteAlpha40,
  },
  statsGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 12},
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
  },
  statCardIcon: {fontSize: 28, marginBottom: 8},
  statCardValue: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 22,
    color: COLORS.white,
    marginBottom: 4,
  },
  statCardLabel: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 12,
    color: COLORS.whiteAlpha40,
    textAlign: 'center',
  },
  emptyState: {alignItems: 'center', paddingVertical: 48},
  emptyIcon: {fontSize: 64, marginBottom: 16},
  emptyText: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 20,
    color: COLORS.whiteAlpha70,
    marginBottom: 8,
  },
  emptySubtext: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 14,
    color: COLORS.whiteAlpha40,
  },
});
