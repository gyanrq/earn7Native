import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { COLORS, FONTS, FONT_WEIGHTS } from '../../constants/theme';

interface DiceProps {
  value: number | null;
  rolling: boolean;
  onRoll: () => void;
  disabled: boolean;
  playerColor: string;
}

const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

export default function Dice({
  value,
  rolling,
  onRoll,
  disabled,
  playerColor,
}: DiceProps) {
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);
  const glowLoopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (rolling) {
      startRollAnimation();
    } else {
      stopRollAnimation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolling]);

  useEffect(() => {
    if (!disabled) {
      glowLoopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.3,
            duration: 900,
            useNativeDriver: true,
          }),
        ]),
      );
      glowLoopRef.current.start();
    } else {
      glowLoopRef.current?.stop();
      glowAnim.setValue(0);
    }
    return () => glowLoopRef.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled]);

  const startRollAnimation = () => {
    loopRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 7,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -7,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]),
    );
    loopRef.current.start();
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ).start();
    Animated.spring(scaleAnim, {
      toValue: 1.18,
      tension: 120,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const stopRollAnimation = () => {
    loopRef.current?.stop();
    rotateAnim.stopAnimation();
    Animated.parallel([
      Animated.spring(shakeAnim, {
        toValue: 0,
        tension: 200,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 200,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(rotateAnim, {
        toValue: 0,
        tension: 200,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const displayValue = value !== null ? DICE_FACES[value - 1] : '🎲';

  const handlePress = () => {
    try {
      ReactNativeHapticFeedback.trigger('impactMedium', {
        enableVibrateFallback: true,
        ignoreAndroidSystemSettings: false,
      });
    } catch {}
    onRoll();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || rolling}
      activeOpacity={0.8}
      style={styles.wrapper}>
      {!disabled && (
        <Animated.View
          style={[
            styles.glow,
            {backgroundColor: playerColor, opacity: glowAnim, shadowColor: playerColor},
          ]}
        />
      )}
      <Animated.View
        style={[
          styles.dice,
          {
            borderColor: disabled ? COLORS.whiteAlpha20 : playerColor,
            shadowColor: disabled ? '#000' : playerColor,
            transform: [
              {translateX: shakeAnim},
              {rotate: spin},
              {scale: scaleAnim},
            ],
          },
        ]}>
        <Text
          style={[styles.diceText, {opacity: disabled && !value ? 0.35 : 1}]}>
          {displayValue}
        </Text>
      </Animated.View>
      {!disabled && !rolling && (
        <Text style={[styles.tapHint, {color: playerColor}]}>TAP TO ROLL</Text>
      )}
      {rolling && (
        <Text style={[styles.tapHint, {color: playerColor, opacity: 0.6}]}>
          ROLLING...
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {alignItems: 'center'},
  glow: {
    position: 'absolute',
    width: 88,
    height: 88,
    borderRadius: 24,
    top: -2,
    left: -6,
    zIndex: -1,
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.7,
    shadowRadius: 16,
    elevation: 0,
  },
  dice: {
    width: 78,
    height: 78,
    borderRadius: 22,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.65,
    shadowRadius: 12,
    elevation: 12,
  },
  diceText: {fontSize: 44, lineHeight: 52},
  tapHint: {
    fontFamily: FONTS.black,
    fontWeight: FONT_WEIGHTS.black,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 8,
  },
});
