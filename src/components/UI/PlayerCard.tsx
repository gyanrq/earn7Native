import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, FONT_WEIGHTS, PLAYER_COLORS } from '../../constants/theme';
import { PlayerState } from '../../constants/types';

interface PlayerCardProps {
  player: PlayerState;
  isActive: boolean;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  compact?: boolean;
}

export default function PlayerCard({ player, isActive, position, compact }: PlayerCardProps) {
  const pc = PLAYER_COLORS[player.id];

  return (
    <View style={[
      styles.card,
      { borderColor: isActive ? pc.primary : COLORS.whiteAlpha10 },
      isActive && { backgroundColor: pc.bg },
    ]}>
      {/* Active top bar */}
      {isActive && (
        <View style={[styles.activeBar, { backgroundColor: pc.primary }]} />
      )}

      <View style={styles.header}>
        {/* Coloured player dot */}
        <View style={[styles.dot, { backgroundColor: pc.primary }]} />
        <Text style={[styles.name, { color: isActive ? pc.primary : COLORS.whiteAlpha70 }]}>
          {player.name}
        </Text>
        {player.isAI && (
          <View style={[styles.aiTagBox, { backgroundColor: pc.primary + '25', borderColor: pc.primary + '60' }]}>
            <Text style={[styles.aiTag, { color: pc.primary }]}>AI</Text>
          </View>
        )}
        {isActive && <Text style={[styles.turnArrow, { color: pc.primary }]}>▶</Text>}
      </View>

      {/* Token status dots */}
      <View style={styles.tokenRow}>
        {player.tokens.map((token, i) => (
          <View
            key={i}
            style={[
              styles.tokenDot,
              token.isHome
                ? { backgroundColor: pc.primary, borderWidth: 0 }
                : token.position === -1
                ? { backgroundColor: 'transparent', borderColor: pc.primary + '70', borderWidth: 1.5 }
                : { backgroundColor: pc.primary + 'cc' },
            ]}
          />
        ))}
        {/* Tokens home count badge */}
        {player.tokensHome > 0 && (
          <View style={[styles.homeBadge, { backgroundColor: pc.primary }]}>
            <Text style={styles.homeBadgeText}>{player.tokensHome}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 13,
    borderWidth: 1.5,
    padding: 9,
    flex: 1,
    overflow: 'hidden',
    minWidth: 80,
  },

  activeBar: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 2.5,
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 7,
  },

  dot: {
    width: 9, height: 9,
    borderRadius: 5,
  },

  name: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    flex: 1,
  },

  aiTagBox: {
    borderRadius: 4,
    borderWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  aiTag: {
    fontFamily: FONTS.black,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  turnArrow: {
    fontSize: 10,
  },

  tokenRow: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },

  tokenDot: {
    width: 13, height: 13,
    borderRadius: 7,
  },

  homeBadge: {
    width: 16, height: 16, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: 2,
  },
  homeBadgeText: {
    fontFamily: FONTS.black,
    fontSize: 9,
    color: COLORS.white,
  },
});
