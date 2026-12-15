import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Modal, Pressable, SafeAreaView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Svg, {Circle, Path, Rect} from 'react-native-svg';
import {usePalette} from '../../../theme/context';
import {useTranslation} from '../../../i18n';
import {typeStyles} from '../../../theme/ui';

export function CeDocumentReviewStatus({
  onPrimaryPress,
  onSecondaryPress,
  primaryColor,
  fullScreen = false,
  modalVisible = false,
  onBack,
  onRequestDashboard,
}: {onPrimaryPress?: () => void; onSecondaryPress?: () => void; primaryColor: string; fullScreen?: boolean; modalVisible?: boolean; onBack?: () => void; onRequestDashboard?: () => void}) {
  const p = usePalette();
  const {t} = useTranslation();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, {toValue: 1, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true}),
      Animated.timing(pulse, {toValue: 0, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true}),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const dotOpacity = pulse.interpolate({inputRange: [0, 1], outputRange: [1, 0.45]});
  const dotScale = pulse.interpolate({inputRange: [0, 1], outputRange: [1, 1.35]});

  const content = <View style={[styles.card, fullScreen && styles.fullCard, {backgroundColor: p.surface, borderColor: p.border}]}>
    {fullScreen && <Pressable accessibilityRole="button" accessibilityLabel={t('ui.close')} onPress={onBack ?? onSecondaryPress} style={styles.backButton}>
      <ArrowLeft color={p.text} size={22} />
    </Pressable>}
    <View style={styles.illustration} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <ReviewIllustration palette={p} />
    </View>
    <Text style={[typeStyles.section, styles.title, {color: p.text}]}>{t('ceDocs.reviewTitle')}</Text>
    <Text style={[typeStyles.body, styles.subtitle, {color: p.textMuted}]}>{t('ceDocs.reviewSubtitle')}</Text>
    <View style={[styles.badge, {backgroundColor: p.successBackground}]}>
      <Animated.View style={[styles.dot, {backgroundColor: p.success, opacity: dotOpacity, transform: [{scale: dotScale}]}]} />
      <Text style={[typeStyles.small, {color: p.success, fontWeight: '800'}]}>{t('ceDocs.reviewStatus')}</Text>
    </View>
    <TouchableOpacity activeOpacity={0.85} onPress={onRequestDashboard ?? onPrimaryPress} style={[styles.primaryButton, {backgroundColor: primaryColor}]}>
      <Text style={[typeStyles.label, {color: p.onPrimary}]}>{t('ce.dashboard')}</Text>
    </TouchableOpacity>
  </View>;

  if (!modalVisible) return null;
  return <Modal visible={modalVisible} animationType="slide" onRequestClose={onBack ?? onSecondaryPress}>
    <SafeAreaView style={[styles.modalScreen, {backgroundColor: p.background}]}>{content}</SafeAreaView>
  </Modal>;
}

function ReviewIllustration({palette}: {palette: ReturnType<typeof usePalette>}) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(progress, {toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: true}));
    loop.start();
    return () => loop.stop();
  }, [progress]);

  const opacity = (inputRange: number[], outputRange: number[]) => progress.interpolate({inputRange, outputRange, extrapolate: 'clamp'});
  const translate = (inputRange: number[], outputRange: number[]) => progress.interpolate({inputRange, outputRange, extrapolate: 'clamp'});
  const scale = (inputRange: number[], outputRange: number[]) => progress.interpolate({inputRange, outputRange, extrapolate: 'clamp'});
  const Layer = ({style, children}: {style?: object; children: React.ReactNode}) => <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
  const Art = ({children}: {children: React.ReactNode}) => <Svg width="100%" height="100%" viewBox="0 0 240 210">{children}</Svg>;
  const documentStyle = {opacity: opacity([0, .1, .88, .96, 1], [0, 1, 1, 0, 0]), transform: [{translateY: translate([0, .1, .88, .96, 1], [18, 0, 0, -10, -10])}, {scale: scale([0, .1, .88, .96, 1], [.92, 1, 1, .95, .95])}]};
  const sealStyle = {opacity: opacity([0, .46, .53, .88, .96, 1], [0, 0, 1, 1, 0, 0]), transform: [{translateY: translate([0, .46, .56, 1], [-18, -18, 0, 0])}, {scale: scale([0, .46, .53, .56, .88, .96, 1], [.4, .4, 1.15, 1, 1, .7, .7])}]};
  const magnifierStyle = {opacity: opacity([0, .12, .26, .4, .54, .88, .96, 1], [0, 1, 1, 1, 1, 1, 0, 0]), transform: [{translateX: translate([0, .12, .26, .4, .54, .88, .96, 1], [-25, -8, 26, -4, 0, 0, 0, 0])}, {translateY: translate([0, .12, .26, .4, .54, .88, .96, 1], [-20, -10, -6, 16, 4, 4, 4, 4])}, {rotate: progress.interpolate({inputRange: [0, .12, .26, .4, .54, .88, .96, 1], outputRange: ['-12deg', '0deg', '6deg', '-5deg', '0deg', '0deg', '0deg', '0deg'], extrapolate: 'clamp'})}, {scale: scale([0, .12, .26, .4, .54, .88, .96, 1], [.85, 1, 1, 1, 1, 1, .9, .9])}]};
  const checkStyle = {opacity: opacity([0, .58, .66, .88, .96, 1], [0, 0, 1, 1, 0, 0]), transform: [{translateX: 92}, {translateY: 92}, {scale: scale([0, .58, .66, .88, .96, 1], [.001, .001, 1, 1, .001, .001])}, {translateX: -92}, {translateY: -92}]};
  const confettiStyle = {opacity: opacity([0, .6, .68, .82, .9, 1], [0, 0, 1, .9, 0, 0]), transform: [{translateY: translate([0, .6, .68, .82, .9, 1], [0, 0, 0, 4, 8, 8])}, {scale: scale([0, .6, .68, .82, .9, 1], [.6, .6, 1.06, 1.12, 1.15, 1.15])}]};

  return <View style={styles.reviewArt}>
    <Layer><Art><Circle cx="120" cy="105" r="78" fill={palette.warningBackground} opacity="0.75" /></Art></Layer>
    <Layer style={documentStyle}><Art>
      <Path d="M74 36C74 29.4 79.4 24 86 24H152C158.6 24 164 29.4 164 36V44H74V36Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
      <Path d="M84 24H156C162.6 24 168 29.4 168 36V154C168 160.6 162.6 166 156 166H96C89.4 166 84 160.6 84 154V24Z" fill={palette.surface} stroke="#475569" strokeWidth="2.5" />
      <Path d="M84 24C77.4 24 72 29.4 72 36C72 42.6 77.4 48 84 48V24Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
      <Rect x="132" y="54" width="24" height="28" rx="4" fill={palette.infoBackground} stroke={palette.info} strokeWidth="1.8" />
      <Circle cx="144" cy="64" r="4.5" fill={palette.info} /><Path d="M137 77C137 73.7 139.7 71 143 71H145C148.3 71 151 73.7 151 77" stroke={palette.info} strokeWidth="2.2" strokeLinecap="round" />
      {[[96, 56, 28], [96, 67, 24], [96, 78, 28], [96, 94, 58], [96, 106, 52], [96, 118, 44]].map(([x, y, width]) => <Rect key={`${x}-${y}`} x={x} y={y} width={width} height="4.5" rx="2.25" fill="#CBD5E1" />)}
      <Rect x="96" y="144" width="32" height="4.5" rx="2.25" fill="#64748B" />
    </Art></Layer>
    <Layer style={sealStyle}><Art><Path d="M151 156L146 178L153 173L158 178V156H151Z" fill="#F59E0B" stroke="#475569" strokeWidth="2" /><Path d="M165 156L170 178L163 173L158 178V156H165Z" fill="#D97706" stroke="#475569" strokeWidth="2" /><Circle cx="158" cy="146" r="14" fill="#FBBF24" stroke="#475569" strokeWidth="2.3" /><Circle cx="158" cy="146" r="9.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" /></Art></Layer>
    <Layer style={magnifierStyle}><Art><Path d="M74 110L53 131C50.5 133.5 50.5 137.5 53 140C55.5 142.5 59.5 142.5 62 140L83 119" fill="#FBBF24" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" /><Path d="M77 107L83 113" stroke="#475569" strokeWidth="3" strokeLinecap="round" /><Circle cx="92" cy="92" r="24" fill={palette.infoBackground} fillOpacity="0.72" stroke="#FBBF24" strokeWidth="5" /><Circle cx="92" cy="92" r="26.5" stroke="#475569" strokeWidth="2.3" fill="none" /><Circle cx="92" cy="92" r="21.5" stroke="#475569" strokeWidth="1.8" fill="none" /><Path d="M79 82C82 77 87 75 92 75" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" /></Art></Layer>
    <Layer style={{opacity: opacity([0, .14, .22, .44, .52, 1], [0, 0, .55, .55, 0, 0])}}><Art><Circle cx="92" cy="92" r="19" fill="#FDE047" /></Art></Layer>
    <Layer style={checkStyle}><Art><Circle cx="92" cy="92" r="15" fill={palette.success} stroke={palette.success} strokeWidth="2" /><Path d="M85.5 92.5L90 97L99 87.5" stroke={palette.onPrimary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Art></Layer>
    <Layer style={confettiStyle}><Art><Circle cx="62" cy="52" r="2.5" fill={palette.info} /><Circle cx="176" cy="94" r="2.5" fill={palette.accent} /><Circle cx="112" cy="18" r="2.5" fill={palette.success} /><Path d="M46 66L48 71L53 73L48 75L46 80L44 75L39 73L44 71L46 66Z" fill={palette.warning} /><Path d="M56 96C60 94 63 97 65 101" stroke={palette.danger} strokeWidth="2.5" strokeLinecap="round" /></Art></Layer>
  </View>;
}

const styles = StyleSheet.create({
  card: {borderWidth: StyleSheet.hairlineWidth, borderRadius: 22, padding: 20, alignItems: 'center', gap: 10},
  fullCard: {flex: 1, borderWidth: 0, borderRadius: 0, paddingHorizontal: 24, paddingTop: 30, paddingBottom: 24, justifyContent: 'center'},
  modalScreen: {flex: 1},
  backButton: {position: 'absolute', zIndex: 1, top: 8, left: 12, width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  illustration: {height: 210, alignItems: 'center', justifyContent: 'center'},
  reviewArt: {width: 240, height: 210},
  title: {textAlign: 'center'},
  subtitle: {textAlign: 'center', maxWidth: 310, lineHeight: 21},
  badge: {borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 3},
  dot: {width: 7, height: 7, borderRadius: 4},
  primaryButton: {alignSelf: 'stretch', minHeight: 48, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 9},
});
