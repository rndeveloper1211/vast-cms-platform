import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import type {LucideIcon} from 'lucide-react-native';
import {usePalette} from '../theme/context';
import {useTranslation} from '../i18n';
import {typeStyles, uiSpacing, wScale} from '../theme/ui';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

export type CmsAppBarProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  right?: React.ReactNode;
  includeTopInset?: boolean;
};

export type CmsAppBarActionProps = {
  onPress: () => void;
  disabled?: boolean;
} & (
  | {label: string; icon?: LucideIcon; accessibilityLabel?: string}
  | {label?: never; icon: LucideIcon; accessibilityLabel: string}
);

export function CmsAppBarAction({icon: Icon, label, accessibilityLabel, onPress, disabled}: CmsAppBarActionProps) {
  const p = usePalette();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{disabled: !!disabled}} disabled={disabled} onPress={onPress}
      style={({pressed}) => [styles.action, {backgroundColor: p.infoBackground, opacity: disabled ? 0.5 : pressed ? 0.7 : 1}]}>
      {Icon && <Icon color={p.info} size={label ? 17 : 21} accessible={false} />}
      {!!label && <Text numberOfLines={2} style={[typeStyles.small, styles.actionLabel, {color: p.info}]}>{label}</Text>}
    </Pressable>
  );
}

export function CmsAppBar({title, subtitle, onBack, right, includeTopInset = false}: CmsAppBarProps) {
  const p = usePalette();
  const {t, text} = useTranslation();
  const insets = useSafeAreaInsets();
  return <View style={[styles.bar, includeTopInset && {paddingTop: insets.top, minHeight: 56 + insets.top}, {backgroundColor: p.surface, borderBottomColor: p.border}]}>
    <Pressable accessibilityRole="button" accessibilityLabel={t('auth.back')} onPress={onBack} style={styles.back}>
      <ArrowLeft size={wScale(21)} color={p.text} />
    </Pressable>
    <View style={styles.copy}>
      <Text accessibilityRole="header" numberOfLines={1} style={[typeStyles.section, {color: p.text}]}>{text(title)}</Text>
      {subtitle && <Text numberOfLines={1} style={[typeStyles.small, {color: p.textMuted}]}>{text(subtitle)}</Text>}
    </View>
    {right}
  </View>;
}

const styles = StyleSheet.create({
  bar: {minHeight: 56, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: uiSpacing.small, gap: uiSpacing.small},
  back: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  copy: {flex: 1, gap: 1},
  action: {minHeight: 44, minWidth: 44, maxWidth: '48%', paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6},
  actionLabel: {flexShrink: 1, fontWeight: '700'},
});
