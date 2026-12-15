import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {usePalette} from '../theme/context';
import {typeStyles} from '../theme/ui';
import {useTranslation} from '../i18n';

export type CmsStepIndicatorProps = {
  steps: readonly string[];
  /** Zero-based position of the current step. */
  currentIndex: number;
};

export function CmsStepIndicator({steps, currentIndex}: CmsStepIndicatorProps) {
  const p = usePalette();
  const {text} = useTranslation();
  if (!Number.isInteger(currentIndex) || currentIndex < 0 || currentIndex >= steps.length) {
    return null;
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
    <View accessible accessibilityRole="progressbar" accessibilityLiveRegion="polite"
      accessibilityValue={{text: `Step ${currentIndex + 1} of ${steps.length}, ${text(steps[currentIndex])}`}}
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
            <Text numberOfLines={2} style={[typeStyles.label, styles.label, {color: current ? p.text : p.textMuted}]}>
              {text(label)}
            </Text>
          </View>
        );
      })}
    </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {minWidth: '100%'},
  row: {flexDirection: 'row'},
  step: {width: 82, gap: 4},
  track: {flexDirection: 'row', alignItems: 'center'},
  line: {flex: 1, height: 2},
  marker: {
    minWidth: 30, minHeight: 30, borderRadius: 20, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  label: {textAlign: 'center', paddingHorizontal: 2, minHeight: 30},
});
