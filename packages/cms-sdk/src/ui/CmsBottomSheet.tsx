import React, {type ReactNode} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {usePalette} from '../theme/context';
import {typeStyles, uiRadius} from '../theme/ui';
import {CmsRadioButton, type CmsOption} from './CmsSelection';

type SheetProps = {visible: boolean; title: string; onClose: () => void};

export function CmsBottomSheet({visible, title, onClose, children}: SheetProps & {children: ReactNode}) {
  const p = usePalette();
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider style={[styles.overlay, {backgroundColor: p.backdrop}]}>
        <Pressable accessible={false} onPress={onClose} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={['bottom', 'left', 'right']} accessibilityViewIsModal
          onAccessibilityEscape={onClose} style={[styles.sheet, {backgroundColor: p.surface}]}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[typeStyles.section, styles.title, {color: p.text}]}>{title}</Text>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
              <Text style={[typeStyles.label, {color: p.accent}]}>Close</Text>
            </Pressable>
          </View>
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

export function CmsModalList({visible, title, options, value, onValueChange, onClose}: SheetProps & {
  options: readonly CmsOption[]; value: string | null; onValueChange: (value: string) => void;
}) {
  return (
    <CmsBottomSheet visible={visible} title={title} onClose={onClose}>
      <View accessibilityRole="radiogroup" accessibilityLabel={title}>
        {options.map(option => (
          <CmsRadioButton key={option.value} label={option.label} selected={option.value === value}
            disabled={option.disabled} onPress={() => {
              onValueChange(option.value);
              onClose();
            }} />
        ))}
      </View>
    </CmsBottomSheet>
  );
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'flex-end'},
  sheet: {maxHeight: '85%', paddingHorizontal: 16, paddingBottom: 8, borderTopLeftRadius: uiRadius.card, borderTopRightRadius: uiRadius.card},
  header: {flexDirection: 'row', alignItems: 'center', gap: 12},
  title: {flex: 1},
  close: {minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center'},
});
