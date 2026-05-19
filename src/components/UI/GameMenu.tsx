import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import {COLORS, FONTS, FONT_WEIGHTS} from '../../constants/theme';

interface GameMenuProps {
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function GameMenu({
  visible,
  onResume,
  onRestart,
  onHome,
  soundEnabled,
  onToggleSound,
}: GameMenuProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.menu}>
          <Text style={styles.title}>⏸  Paused</Text>
          <View style={styles.divider} />
          <MenuButton icon="▶️" label="Resume" onPress={onResume} primary />
          <MenuButton
            icon={soundEnabled ? '🔊' : '🔇'}
            label={`Sound ${soundEnabled ? 'On' : 'Off'}`}
            onPress={onToggleSound}
          />
          <MenuButton icon="🔄" label="Restart Game" onPress={onRestart} />
          <MenuButton icon="🏠" label="Main Menu" onPress={onHome} danger />
        </View>
      </View>
    </Modal>
  );
}

function MenuButton({
  icon,
  label,
  onPress,
  primary,
  danger,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  primary?: boolean;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[styles.btn, primary && styles.btnPrimary, danger && styles.btnDanger]}
      onPress={onPress}
      activeOpacity={0.8}>
      <Text style={styles.btnIcon}>{icon}</Text>
      <Text
        style={[
          styles.btnText,
          primary && styles.btnTextPrimary,
          danger && styles.btnTextDanger,
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menu: {
    width: 290,
    backgroundColor: COLORS.bgCard,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha20,
    gap: 10,
  },
  title: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 24,
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.whiteAlpha10,
    marginBottom: 4,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 13,
    backgroundColor: COLORS.whiteAlpha10,
    gap: 13,
    marginBottom: 2,
  },
  btnPrimary: {
    backgroundColor: COLORS.purple + '28',
    borderWidth: 1.5,
    borderColor: COLORS.purple,
  },
  btnDanger: {
    backgroundColor: COLORS.red + '18',
    borderWidth: 1,
    borderColor: COLORS.red + '55',
  },
  btnIcon: {fontSize: 20},
  btnText: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 16,
    color: COLORS.whiteAlpha70,
  },
  btnTextPrimary: {color: COLORS.purpleLight},
  btnTextDanger: {color: COLORS.red},
});
