import React, {useRef, useState, type ReactNode} from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {ChevronRight} from './icons';
import {apiErrorMessage, type Status} from '../api/client';
import {maxContentWidth, useLayout} from '../layout';
import {usePalette} from '../theme/context';
import {CmsButton as Action} from '../ui/CmsButton';
import {hScale, typeStyles, uiRadius, wScale} from '../theme/ui';
import {useCms, useRuntime} from './state';
import {useTranslation} from '../i18n';
import {VastBrandMark} from '../branding/VastBrand';

export {Action, usePalette};
export {VastBrandMark as BrandMark};

export function Copy({children, kind = 'body', muted = false, style}: {
  children: ReactNode; kind?: keyof typeof typeStyles; muted?: boolean; style?: StyleProp<TextStyle>;
}) {
  const p = usePalette();
  const {text} = useTranslation();
  const base = typeStyles[kind];
  return <Text style={[
    base,
    {color: muted ? p.textMuted : p.text},
    style,
  ]}>{typeof children === 'string' ? text(children) : children}</Text>;
}

function LegacyBrandMark({size = 34}: {size?: number}) {
  const p = usePalette();
  return (
    <Svg width={wScale(size)} height={hScale(size * 0.77)} viewBox="0 0 60 46" accessible={false}>
      <Path fill={p.primary} d="M1 4h15c5 0 8 2 11 6l10 15-10 16z" />
      <Path fill={p.accent} d="M59 4H45c-5 0-9 2-12 7L15 40h11c8 0 11-2 15-9z" />
    </Svg>
  );
}

export function Brand({name, centered}: {name: string; centered?: boolean}) {
  return (
    <View style={[styles.brand, centered && styles.center]}>
      <VastBrandMark />
      <Copy kind="section" style={styles.brandText}>{name}</Copy>
    </View>
  );
}

export function Link({label, onPress, chevron = false, accessibilityLabel = label}: {
  label: string; onPress: () => void; chevron?: boolean; accessibilityLabel?: string;
}) {
  const p = usePalette();
  const {text} = useTranslation();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={text(accessibilityLabel)} onPress={onPress} style={styles.link}>
      <Copy kind="label" style={[styles.buttonLabel, {color: p.accent}]}>{text(label)}</Copy>
      {chevron && <ChevronRight size={wScale(17)} color={p.accent} />}
    </Pressable>
  );
}

export function Field({label, prefix, trailing, style, ...input}: TextInputProps & {
  label: string; prefix?: string; trailing?: ReactNode;
}) {
  const p = usePalette();
  const {text} = useTranslation();
  return (
    <View style={styles.field}>
      <Copy kind="label">{text(label)}</Copy>
      <View style={[styles.inputWrap, {backgroundColor: p.surface, borderColor: p.border}]}>
        {prefix && <View style={[styles.prefix, {backgroundColor: p.infoBackground}]}><Copy kind="label">{prefix}</Copy></View>}
        <TextInput
          {...input}
          accessibilityLabel={text(label)}
          placeholder={input.placeholder ? text(input.placeholder) : input.placeholder}
          placeholderTextColor={p.textMuted}
          selectionColor={p.accent}
          style={[styles.input, {color: p.text, fontSize: wScale(16)}, style]}
        />
        {trailing}
      </View>
    </View>
  );
}

export function Card({children, style}: {children: ReactNode; style?: StyleProp<ViewStyle>}) {
  const p = usePalette();
  const {gap} = useLayout();
  return <View style={[styles.card, {padding: gap + 1, gap: gap - 3, backgroundColor: p.surface, borderColor: p.border}, style]}>{children}</View>;
}

export function Chip({value}: {value: Status}) {
  const p = usePalette();
  const tone = value === 'Pending' ? 'warning' : value === 'Handed over' ? 'info' : 'success';
  return (
    <View style={[styles.chip, {backgroundColor: p[(tone + 'Background') as 'warningBackground' | 'infoBackground' | 'successBackground']}]}>
      <Copy kind="small" style={{color: p[tone], fontWeight: '700'}}>{value}</Copy>
    </View>
  );
}

export function SectionHeading({title, action, onPress}: {title: string; action?: string; onPress?: () => void}) {
  const {compact} = useLayout();
  return (
    <View style={[styles.headingRow, compact && styles.headingStack]}>
      <Copy kind="section" style={!compact && styles.flex}>{title}</Copy>
      {action && onPress && <Link label={action} onPress={onPress} chevron />}
    </View>
  );
}

export function Panel({children, scrollEnabled = true, style}: {children: ReactNode; scrollEnabled?: boolean; style?: StyleProp<ViewStyle>}) {
  const p = usePalette();
  const {gutter, gap} = useLayout();
  return (
    <ScrollView scrollEnabled={scrollEnabled} automaticallyAdjustKeyboardInsets style={[{backgroundColor: p.background}, style]} contentContainerStyle={[styles.panel, {paddingHorizontal: gutter, gap}]}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Notice({title, error = false, loading = false}: {title: string; error?: boolean; loading?: boolean}) {
  const p = usePalette();
  return (
    <View style={styles.notice} accessibilityLiveRegion={error ? 'assertive' : 'polite'}>
      {loading && <ActivityIndicator color={p.accent} />}
      <Copy style={[styles.noticeText, error && {color: p.danger}]}>{title}</Copy>
    </View>
  );
}

export function DataState({children}: {children: ReactNode}) {
  const phase = useCms(state => state.phase);
  const error = useCms(state => state.error);
  const snapshot = useCms(state => state.snapshot);
  const runtime = useRuntime();
  if (phase === 'error') {
    return <Panel><Notice title={error} error /><Action label="Retry" onPress={() => void runtime.refresh()} /></Panel>;
  }
  if (!snapshot || phase === 'loading') {
    return <Panel><Notice title="Loading CMS data..." loading /></Panel>;
  }
  return <>{children}</>;
}

export function useOperation(fallback: string) {
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(action: () => Promise<void>) {
    if (locked.current) {
      return;
    }
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(apiErrorMessage(failure, fallback));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return {busy, error, run, setError};
}

export function money(amount: number, decimals = false): string {
  return (amount < 0 ? '−' : '') + '₹' + Math.abs(amount).toLocaleString('en-IN', {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export const styles = StyleSheet.create({
  flex: {flex: 1},
  brand: {flexDirection: 'row', alignItems: 'center', gap: wScale(7)},
  center: {alignSelf: 'center'},
  brandText: {fontSize: wScale(23), lineHeight: hScale(28), letterSpacing: wScale(-0.7), flexShrink: 1},
  buttonLabel: {flexShrink: 1, textAlign: 'center'},
  link: {minHeight: hScale(38), flexDirection: 'row', alignItems: 'center', gap: wScale(2)},
  field: {gap: hScale(6)},
  inputWrap: {minHeight: hScale(48), flexDirection: 'row', borderRadius: uiRadius.control, borderWidth: 1, overflow: 'hidden'},
  prefix: {alignItems: 'center', justifyContent: 'center', paddingHorizontal: wScale(13)},
  input: {flex: 1, minWidth: 0, paddingVertical: hScale(9), paddingHorizontal: wScale(12)},
  card: {borderWidth: StyleSheet.hairlineWidth, borderRadius: uiRadius.card, elevation: 1},
  chip: {alignSelf: 'flex-start', paddingHorizontal: wScale(9), paddingVertical: hScale(4), borderRadius: uiRadius.pill},
  headingRow: {minHeight: hScale(31), flexDirection: 'row', alignItems: 'center', gap: wScale(8)},
  headingStack: {flexDirection: 'column', alignItems: 'flex-start', gap: 0},
  panel: {width: '100%', maxWidth: maxContentWidth, alignSelf: 'center', paddingTop: hScale(9), paddingBottom: hScale(14)},
  notice: {alignItems: 'center', paddingVertical: hScale(14), gap: hScale(9)},
  noticeText: {textAlign: 'center'},
});
