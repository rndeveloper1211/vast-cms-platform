import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {usePalette} from '../theme/context';
import {typeStyles} from '../theme/ui';

export type CmsStepIndicatorProps = {
  steps: readonly string[];
  /** Zero-based position of the current step. */
  currentIndex: number;
};

export function CmsStepIndicator({steps, currentIndex}: CmsStepIndicatorProps) {
  const p = usePalette();
  if (!Number.isInteger(currentIndex) || currentIndex < 0 || currentIndex >= steps.length) {
    return null;
  }

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLiveRegion="polite"
      accessibilityValue={{text: `Step ${currentIndex + 1} of ${steps.length}, ${steps[currentIndex]}`}}
      style={styles.row}>
      {steps.map((label, index) => {
        const complete = index < currentIndex;
        const current = index === currentIndex;
        return (
          <View key={index} style={styles.step}>
            <View style={styles.track}>
              <View style={[styles.line, index > 0 && {backgroundColor: index <= currentIndex ? p.primary : p.border}]} />
              <View style={[styles.marker, {
                borderColor: complete || current ? p.primary : p.border,
                backgroundColor: current ? p.primary : p.surface,
              }]}>
                <Text style={[typeStyles.label, {color: current ? p.onPrimary : p.text}]}>
                  {complete ? '✓' : index + 1}
                </Text>
              </View>
              <View style={[styles.line, index < steps.length - 1 && {backgroundColor: complete ? p.primary : p.border}]} />
            </View>
            <Text style={[typeStyles.label, styles.label, {color: current ? p.text : p.textMuted}]}>
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row'},
  step: {flex: 1, gap: 4},
  track: {flexDirection: 'row', alignItems: 'center'},
  line: {flex: 1, height: 2},
  marker: {
    minWidth: 30, minHeight: 30, borderRadius: 20, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  label: {textAlign: 'center', paddingHorizontal: 2},
});
