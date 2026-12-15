import React from 'react';
import {Pressable, ScrollView, StyleSheet, Switch, Text, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {usePalette} from '../theme/context';
import {typeStyles, uiRadius} from '../theme/ui';
import type {LucideIcon} from 'lucide-react-native';
import {useTranslation} from '../i18n';

type BooleanControl = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

export type CmsOption<Value extends string = string> = {value: Value; label: string; disabled?: boolean};

export function CmsToggleButton({label, value, onValueChange, disabled}: BooleanControl) {
  const p = usePalette();
  const {text} = useTranslation();
  return (
    <Pressable accessibilityRole="togglebutton" accessibilityState={{checked: value, disabled}}
      disabled={disabled} onPress={() => onValueChange(!value)}
      style={[styles.toggle, {backgroundColor: value ? p.primary : p.surface, borderColor: p.primary, opacity: disabled ? 0.5 : 1}]}>
      <Text style={[typeStyles.label, {color: value ? p.onPrimary : p.primary}]}>{text(label)}</Text>
    </Pressable>
  );
}

export function CmsSwitch({label, value, onValueChange, disabled}: BooleanControl) {
  const p = usePalette();
  const {text} = useTranslation();
  return (
    <View style={styles.row}>
      <Text accessible={false} style={[typeStyles.label, styles.flex, {color: p.text}]}>{text(label)}</Text>
      <Switch accessibilityLabel={text(label)} value={value} disabled={disabled} onValueChange={onValueChange}
        trackColor={{false: p.border, true: p.accent}} ios_backgroundColor={p.border}
        thumbColor={value ? p.onPrimary : p.surface} />
    </View>
  );
}

export function CmsRadioButton({label, selected, onPress, disabled, icon: Icon}: {
  label: string; selected: boolean; onPress: () => void; disabled?: boolean; icon?: LucideIcon;
}) {
  const p = usePalette();
  const {text} = useTranslation();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{checked: selected, disabled}}
      disabled={disabled} onPress={onPress} style={[styles.row, {opacity: disabled ? 0.5 : 1}]}>
      <View style={[styles.ring, {borderColor: selected ? p.accent : p.textMuted}]}>
        {selected && <View style={[styles.dot, {backgroundColor: p.accent}]} />}
      </View>
      {Icon && <Icon size={18} color={selected ? p.accent : p.textMuted} />}
      <Text style={[typeStyles.label, styles.flex, {color: p.text}]}>{text(label)}</Text>
    </Pressable>
  );
}

export function CmsTopTabs<Value extends string>({options, value, onValueChange}: {
  options: readonly CmsOption<Value>[]; value: Value; onValueChange: (value: Value) => void;
}) {
  const p = usePalette();
  return (
    <View accessibilityRole="tablist" style={[styles.strip, {backgroundColor: p.background, borderColor: p.border}]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {options.map(option => {
          const selected = value === option.value;
          return (
            <Pressable key={option.value} accessibilityRole="tab" accessibilityState={{selected, disabled: option.disabled}}
              disabled={option.disabled} onPress={() => onValueChange(option.value)}
              style={[styles.tab, {opacity: option.disabled ? 0.5 : 1}]}>
              {selected && (
                <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                  <Svg accessible={false} width="100%" height="100%" viewBox="0 0 120 48" preserveAspectRatio="none">
                    <Path d="M0 48 C13 48 13 3 36 3 H84 C107 3 107 48 120 48 Z" fill={p.surface} />
                    <Path d="M0 48 C13 48 13 3 36 3 H84 C107 3 107 48 120 48" fill="none" stroke={p.accent} strokeWidth={2} />
                  </Svg>
                </View>
              )}
              <Text numberOfLines={1} style={[typeStyles.label, {color: selected ? p.accent : p.textMuted}]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  row: {minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12},
  toggle: {minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, borderWidth: 1, borderRadius: uiRadius.control},
  strip: {borderWidth: StyleSheet.hairlineWidth, borderRadius: uiRadius.control, overflow: 'hidden'},
  tabRow: {flexGrow: 1},
  tab: {flexGrow: 1, minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 22, paddingVertical: 8},
  ring: {width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center'},
  dot: {width: 10, height: 10, borderRadius: 5},
});
