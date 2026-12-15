import React from 'react';
import {ActivityIndicator, Pressable, StyleSheet, Text, View} from 'react-native';
import {ArrowLeft, MapPin} from 'lucide-react-native';
import {CmsBottomSheet} from '../../../ui/CmsBottomSheet';
import {usePalette} from '../../../theme/context';
import {typeStyles} from '../../../theme/ui';

export type LocationOption = {id: number; name: string};
export type LocationMode = 'state' | 'district';

export function CeLocationBottomSheet({visible, mode, states, districts, loading, onClose, onStateSelect, onDistrictSelect, onBack}: {
  visible: boolean;
  mode: LocationMode;
  states: LocationOption[];
  districts: LocationOption[];
  loading?: boolean;
  onClose: () => void;
  onStateSelect: (state: LocationOption) => void;
  onDistrictSelect: (district: LocationOption) => void;
  onBack?: () => void;
}) {
  const p = usePalette();
  const options = (mode === 'state' ? states : districts) ?? [];
  const title = mode === 'state' ? 'Select state' : 'Select district';

  return <CmsBottomSheet visible={visible} title={title} onClose={onClose}>
    {mode === 'district' && <Pressable accessibilityRole="button" onPress={onBack} style={styles.back}>
      <ArrowLeft color={p.accent} size={18} />
      <Text style={[typeStyles.label, {color: p.accent}]}>Change state</Text>
    </Pressable>}
    {loading ? <View style={styles.empty}><ActivityIndicator color={p.accent} /><Text style={[typeStyles.body, {color: p.textMuted}]}>Loading {mode}s...</Text></View>
      : options.length === 0 ? <View style={styles.empty}><MapPin color={p.textMuted} size={22} /><Text style={[typeStyles.body, {color: p.textMuted}]}>No {mode}s available</Text></View>
      : options.map(option => <Pressable key={option.id} accessibilityRole="button" onPress={() => mode === 'state' ? onStateSelect(option) : onDistrictSelect(option)} style={[styles.option, {borderBottomColor: p.border}]}>
        <MapPin color={p.accent} size={19} />
        <Text style={[typeStyles.body, styles.optionText, {color: p.text}]}>{option.name}</Text>
      </Pressable>)}
  </CmsBottomSheet>;
}

const styles = StyleSheet.create({
  back: {minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8},
  option: {minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth},
  optionText: {flex: 1},
  empty: {minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 10},
});
