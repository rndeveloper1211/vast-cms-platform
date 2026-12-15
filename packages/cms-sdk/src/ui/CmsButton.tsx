import React from 'react';
import {ActivityIndicator, Pressable, StyleSheet, Text} from 'react-native';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import type {LucideIcon} from 'lucide-react-native';
import {usePalette} from '../theme/context';
import {hScale, typeStyles, uiRadius, wScale} from '../theme/ui';
import {useTranslation} from '../i18n';

export function CmsButton({label, onPress, outline = false, disabled = false, busy = false, icon: Icon, arrow = false, pill = false, accentColor}: {
  label: string; onPress: () => void; outline?: boolean; disabled?: boolean; busy?: boolean;
  icon?: LucideIcon; arrow?: boolean; pill?: boolean; accentColor?: string;
}) {
  const p = usePalette();
  const {text} = useTranslation();
  const accent = accentColor ?? p.accent;
  const filledText = p.onPrimary;
  const color = outline ? accent : filledText;
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={text(label)} accessibilityState={{disabled: off, busy}}
      disabled={off}
      onPress={onPress}
      style={({pressed}) => [
        styles.action,
        pill && styles.pill,
        {backgroundColor: outline ? p.surface : accent, borderColor: accent, opacity: off ? 0.55 : pressed ? 0.82 : 1},
      ]}>
      {busy ? <ActivityIndicator color={color} /> : Icon ? <Icon size={wScale(20)} color={color} /> : null}
      <Text style={[typeStyles.label, styles.buttonLabel, {color}]}>{text(label)}</Text>
      {arrow && !busy && <ArrowRight size={wScale(20)} color={color} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  action: {minHeight: hScale(46), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: wScale(9), borderWidth: 1, borderRadius: uiRadius.control, paddingHorizontal: wScale(12), paddingVertical: hScale(9)},
  pill: {alignSelf: 'center', minWidth: 136, minHeight: 44, borderRadius: 40, marginTop: 4},
  buttonLabel: {flexShrink: 1, textAlign: 'center'},
});
