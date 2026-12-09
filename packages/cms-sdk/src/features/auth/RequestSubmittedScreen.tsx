import React from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {View} from 'react-native';
import {CircleCheck} from '../../debug/icons';
import {Copy, usePalette} from '../../debug/ui';
import {wScale} from '../../theme/ui';
import type {AuthRoutes} from '../../navigation/routes';
import {CmsButton} from '../../ui/CmsButton';
import {AuthPage} from './AuthPage';
import {styles} from './styles';

export function RequestSubmittedScreen({brand, navigation, route}: NativeStackScreenProps<AuthRoutes, 'RequestSubmitted'> & {brand: string}) {
  const p = usePalette();
  return (
    <AuthPage brand={brand}>
      <View style={styles.success}>
        {/* <CircleCheck color={p.success} size={wScale(48)} /> */}
        <Copy kind="title">Request submitted</Copy>
        <Copy muted>Your demo access request is complete.</Copy>
        <Copy kind="label">Reference {route.params.reference}</Copy>
        <CmsButton label="Back to welcome" outline onPress={() => navigation.popToTop()} />
      </View>
    </AuthPage>
  );
}
