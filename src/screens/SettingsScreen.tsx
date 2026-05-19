import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {COLORS, FONTS, FONT_WEIGHTS} from '../constants/theme';
import {useGameStore} from '../store/gameStore';
import {GameSettings} from '../constants/types';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const {settings, updateSettings} = useGameStore();

  const toggle = (key: keyof GameSettings) => {
    updateSettings({[key]: !settings[key]} as Partial<GameSettings>);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}>
          <Section title="Audio & Haptics">
            <SettingRow
              icon="🔊"
              label="Sound Effects"
              description="Dice rolls, captures, wins"
              value={settings.soundEnabled}
              onToggle={() => toggle('soundEnabled')}
            />
            <SettingRow
              icon="📳"
              label="Vibration"
              description="Haptic feedback on dice & moves"
              value={settings.hapticsEnabled}
              onToggle={() => toggle('hapticsEnabled')}
            />
          </Section>

          <Section title="Gameplay">
            <SettingRow
              icon="💡"
              label="Show Hints"
              description="Highlight movable tokens"
              value={settings.showHints}
              onToggle={() => toggle('showHints')}
            />
          </Section>

          <Section title="Animation Speed">
            {(['slow', 'normal', 'fast'] as const).map(speed => (
              <TouchableOpacity
                key={speed}
                style={[
                  styles.speedBtn,
                  settings.animationSpeed === speed && styles.speedBtnActive,
                ]}
                onPress={() => updateSettings({animationSpeed: speed})}>
                <Text style={styles.speedIcon}>
                  {speed === 'slow' ? '🐢' : speed === 'normal' ? '🚶' : '⚡'}
                </Text>
                <Text
                  style={[
                    styles.speedLabel,
                    settings.animationSpeed === speed &&
                      styles.speedLabelActive,
                  ]}>
                  {speed.charAt(0).toUpperCase() + speed.slice(1)}
                </Text>
                {settings.animationSpeed === speed && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </Section>

          <Section title="About">
            <View style={styles.aboutCard}>
              <Text style={styles.aboutTitle}>🎲 Ludo Offline</Text>
              <Text style={styles.aboutVersion}>Version 1.0.0</Text>
              <Text style={styles.aboutDesc}>
                Classic Ludo board game with AI opponents.{'\n'}
                Play offline, anytime, anywhere.
              </Text>
            </View>
          </Section>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  description,
  value,
  onToggle,
}: {
  icon: string;
  label: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingIcon}>{icon}</Text>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDesc}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{false: COLORS.whiteAlpha20, true: COLORS.purple}}
        thumbColor={value ? COLORS.purpleLight : COLORS.whiteAlpha70}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.bg},
  safe: {flex: 1},
  scroll: {flex: 1},
  scrollContent: {padding: 20, paddingBottom: 40},

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },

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

  section: {marginBottom: 24},

  sectionTitle: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 12,
    color: COLORS.whiteAlpha40,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 10,
    paddingLeft: 4,
  },

  sectionCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.whiteAlpha10,
    overflow: 'hidden',
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.whiteAlpha10,
  },

  settingIcon: {fontSize: 22},
  settingInfo: {flex: 1},

  settingLabel: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 15,
    color: COLORS.white,
  },
  settingDesc: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 12,
    color: COLORS.whiteAlpha40,
    marginTop: 2,
  },

  speedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.whiteAlpha10,
  },
  speedBtnActive: {backgroundColor: COLORS.purple + '20'},
  speedIcon: {fontSize: 20},
  speedLabel: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 15,
    color: COLORS.whiteAlpha40,
    flex: 1,
  },
  speedLabelActive: {color: COLORS.purpleLight},
  checkmark: {
    fontFamily: FONTS.bold,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: 16,
    color: COLORS.purple,
  },

  aboutCard: {padding: 20, alignItems: 'center'},
  aboutTitle: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 20,
    color: COLORS.white,
    marginBottom: 4,
  },
  aboutVersion: {
    fontFamily: FONTS.semiBold,
    fontWeight: FONT_WEIGHTS.semiBold,
    fontSize: 13,
    color: COLORS.purple,
    marginBottom: 12,
  },
  aboutDesc: {
    fontFamily: FONTS.regular,
    fontWeight: FONT_WEIGHTS.regular,
    fontSize: 14,
    color: COLORS.whiteAlpha70,
    textAlign: 'center',
    lineHeight: 22,
  },
});
