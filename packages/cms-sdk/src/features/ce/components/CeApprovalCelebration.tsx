import React, {useEffect, useMemo, useRef} from 'react';
import {
  AccessibilityInfo, Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import PartyPopper from 'lucide-react-native/icons/party-popper';
import X from 'lucide-react-native/icons/x';
import {useTranslation} from '../../../i18n';
import {usePalette} from '../../../theme/context';
import {typeStyles} from '../../../theme/ui';
import {CmsButton} from '../../../ui/CmsButton';

const ART_W = 280;
const ART_H = 174;
const CENTER_X = ART_W / 2 - 2.5;
const CENTER_Y = ART_H / 2 - 5;

// rotation ab number (degrees) hai taaki spin animate ho sake
const confetti = [
  {left: 28, top: 47, color: 'success', rotation: -30},
  {left: 48, top: 19, color: 'warning', rotation: 22},
  {left: 91, top: 5, color: 'accent', rotation: 64},
  {left: 188, top: 15, color: 'warning', rotation: -20},
  {left: 226, top: 46, color: 'success', rotation: 36},
  {left: 259, top: 83, color: 'accent', rotation: -48},
  {left: 11, top: 96, color: 'info', rotation: 60},
  {left: 39, top: 128, color: 'warning', rotation: -38},
  {left: 72, top: 153, color: 'accent', rotation: 25},
  {left: 209, top: 148, color: 'info', rotation: -30},
  {left: 241, top: 124, color: 'warning', rotation: 19},
] as const;

export function CeApprovalCelebration({onDismiss}: {onDismiss: () => void}) {
  const p = usePalette();
  const {t} = useTranslation();
  const title = useRef<React.ElementRef<typeof Text>>(null);

  const medal = useRef(new Animated.Value(0)).current;   // medallion pop-in
  const badge = useRef(new Animated.Value(0)).current;   // check badge pop
  const burst = useRef(new Animated.Value(0)).current;   // confetti burst
  const ring = useRef(new Animated.Value(0)).current;    // soft pulse ring
  const text = useRef(new Animated.Value(0)).current;    // title + message
  const footer = useRef(new Animated.Value(0)).current;  // button

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (cancelled) return;
      if (reduce) {
        [medal, badge, burst, text, footer].forEach(v => v.setValue(1));
        return;
      }

      const native = {useNativeDriver: true};
      Animated.sequence([
        Animated.delay(120),
        Animated.parallel([
          Animated.spring(medal, {toValue: 1, damping: 11, stiffness: 140, mass: 0.9, ...native}),
          Animated.sequence([
            Animated.delay(180),
            Animated.spring(badge, {toValue: 1, damping: 9, stiffness: 220, ...native}),
          ]),
          Animated.sequence([
            Animated.delay(200),
            Animated.timing(burst, {toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), ...native}),
          ]),
          Animated.sequence([
            Animated.delay(380),
            Animated.timing(text, {toValue: 1, duration: 480, easing: Easing.out(Easing.cubic), ...native}),
          ]),
          Animated.sequence([
            Animated.delay(560),
            Animated.timing(footer, {toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), ...native}),
          ]),
        ]),
      ]).start();

      // halo ke bahar do baar soft pulse, phir shaant
      loop = Animated.loop(
        Animated.timing(ring, {toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), ...native}),
        {iterations: 2},
      );
      setTimeout(() => !cancelled && loop?.start(), 500);
    });

    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [medal, badge, burst, ring, text, footer]);

  const pieces = useMemo(() => confetti.map((piece, i) => ({
    ...piece,
    key: `${piece.left}-${piece.top}`,
    delayShift: (i % 4) * 0.06,
  })), []);

  const rise = (v: Animated.Value, distance: number) => ({
    opacity: v,
    transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [distance, 0]})}],
  });

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={onDismiss}
      onShow={() => {
        if (title.current) AccessibilityInfo.sendAccessibilityEvent(title.current, 'focus');
      }}>
      <SafeAreaView style={[styles.screen, {backgroundColor: p.background}]}
        accessibilityViewIsModal onAccessibilityEscape={onDismiss}>
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('ui.close')} onPress={onDismiss}
            hitSlop={8}
            style={({pressed}) => [styles.close, {
              backgroundColor: p.surface, borderColor: p.border,
              opacity: pressed ? 0.7 : 1, transform: [{scale: pressed ? 0.94 : 1}],
            }]}>
            <X color={p.text} size={22} accessible={false} />
          </Pressable>
        </View>

        <ScrollView bounces={false} contentContainerStyle={styles.content}>
          <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {/* Confetti: center se bahar fail kar apni jagah par settle hota hai */}
            {pieces.map(piece => {
              const dx = piece.left - CENTER_X;
              const dy = piece.top - CENTER_Y;
              return (
                <Animated.View key={piece.key} style={[styles.confetti, {
                  left: piece.left, top: piece.top, backgroundColor: p[piece.color],
                  opacity: burst.interpolate({
                    inputRange: [0, 0.15 + piece.delayShift, 1], outputRange: [0, 1, 1], extrapolate: 'clamp',
                  }),
                  transform: [
                    {translateX: burst.interpolate({inputRange: [0, 1], outputRange: [-dx, 0]})},
                    {translateY: burst.interpolate({inputRange: [0, 1], outputRange: [-dy, 0]})},
                    {rotate: burst.interpolate({
                      inputRange: [0, 1], outputRange: [`${piece.rotation - 220}deg`, `${piece.rotation}deg`],
                    })},
                    {scale: burst.interpolate({inputRange: [0, 0.5, 1], outputRange: [0.2, 1.25, 1]})},
                  ],
                }]} />
              );
            })}

            {/* Pulse ring */}
            <Animated.View pointerEvents="none" style={[styles.pulse, {
              borderColor: p.success,
              opacity: ring.interpolate({inputRange: [0, 0.2, 1], outputRange: [0, 0.35, 0]}),
              transform: [{scale: ring.interpolate({inputRange: [0, 1], outputRange: [0.85, 1.45]})}],
            }]} />

            <Animated.View style={[styles.halo, {
              borderColor: p.successBackground,
              opacity: medal,
              transform: [{scale: medal.interpolate({inputRange: [0, 1], outputRange: [0.6, 1]})}],
            }]}>
              <View style={[styles.medallion, {backgroundColor: p.successBackground, shadowColor: p.success}]}>
                <PartyPopper size={50} strokeWidth={1.7} color={p.success} />
                <Animated.View style={[styles.check, {
                  backgroundColor: p.surface, borderColor: p.successBackground,
                  opacity: badge,
                  transform: [{scale: badge.interpolate({inputRange: [0, 1], outputRange: [0, 1]})}],
                }]}>
                  <CircleCheck size={25} color={p.success} />
                </Animated.View>
              </View>
            </Animated.View>
          </View>

          <Animated.View style={[styles.textBlock, rise(text, 18)]}>
            <Text ref={title} accessibilityRole="header" style={[typeStyles.title, styles.center, {color: p.text}]}>
              {t('ce.approvalCongratulations')}
            </Text>
            <Text style={[typeStyles.body, styles.center, styles.message, {color: p.textMuted}]}>
              {t('ce.approvalMessage')}
            </Text>
          </Animated.View>
        </ScrollView>

        <Animated.View style={[styles.footer, rise(footer, 24)]}>
          <CmsButton label={t('ce.continue')} onPress={onDismiss} arrow accentColor={p.primary} />
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  topBar: {alignItems: 'flex-end', paddingHorizontal: 22, paddingTop: 10},
  close: {width: 44, height: 44, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center'},
  content: {flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 22, gap: 14},
  art: {width: ART_W, height: ART_H, alignItems: 'center', justifyContent: 'center', marginBottom: 8},
  pulse: {position: 'absolute', width: 152, height: 152, borderRadius: 76, borderWidth: 2},
  halo: {width: 152, height: 152, borderRadius: 76, borderWidth: 2, alignItems: 'center', justifyContent: 'center'},
  medallion: {
    width: 122, height: 122, borderRadius: 61, alignItems: 'center', justifyContent: 'center',
    shadowOpacity: 0.28, shadowRadius: 22, shadowOffset: {width: 0, height: 10}, elevation: 6,
  },
  check: {position: 'absolute', bottom: 0, right: 0, width: 38, height: 38, borderRadius: 19, borderWidth: 2, alignItems: 'center', justifyContent: 'center'},
  confetti: {position: 'absolute', borderRadius: 2, width: 5, height: 10},
  textBlock: {alignItems: 'center', gap: 10},
  center: {textAlign: 'center'},
  message: {maxWidth: 340},
  footer: {width: '100%', maxWidth: 420, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20},
});