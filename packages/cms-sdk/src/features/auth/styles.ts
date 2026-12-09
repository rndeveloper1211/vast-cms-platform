import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  centered: {textAlign: 'center'},
  formTitle: {alignItems: 'center', gap: 3, marginBottom: 6},
  fields: {gap: 8},
  eye: {minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center'},
  inline: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8},
  demoLink: {minHeight: 44, paddingHorizontal: 6, justifyContent: 'center', alignItems: 'center'},
  roleGroup: {gap: 2},
  roleOptions: {flexDirection: 'row', gap: 10},
  role: {flex: 1},
  success: {alignItems: 'center', gap: 12},
  welcomeButton: {minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, borderWidth: 1},
});
