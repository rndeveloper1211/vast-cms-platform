import React from 'react';
import {Alert, ScrollView, StyleSheet, Text, View} from 'react-native';
import {createNativeStackNavigator, type NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppShell} from '@vast/cms-sdk/src/AppShell';
import {roleLabel, productRoles} from '@vast/cms-sdk/src/auth/roles';
import {LanguagesScreen} from '@vast/cms-sdk/src/features/settings/LanguagesScreen';
import {useAuth} from '@vast/cms-sdk/src/hooks/useAuth';
import {useTranslation} from '@vast/cms-sdk/src/i18n';
import {usePalette} from '@vast/cms-sdk/src/theme/context';
import {CmsButton} from '@vast/cms-sdk/src/ui/CmsButton';

export const connectRoles = productRoles['Vast Connect'];
export type ConnectRole = typeof connectRoles[number];

type Routes = {Home: undefined; Languages: undefined};
const Stack = createNativeStackNavigator<Routes>();

function AccountHome({navigation}: NativeStackScreenProps<Routes, 'Home'>) {
  const {session, logout} = useAuth();
  const {t} = useTranslation();
  const p = usePalette();
  if (!session || (session.role !== 'Customer' && session.role !== 'CustomerPoint')) return null;

  function confirmLogout() {
    Alert.alert(t('auth.logout'), t('profile.logoutConfirm'), [
      {text: t('profile.cancel'), style: 'cancel'},
      {text: t('auth.logout'), style: 'destructive', onPress: () => void logout()},
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={[styles.card, {backgroundColor: p.primary}]}>
        <Text style={[styles.role, {color: p.onPrimary}]}>{roleLabel(session.role)}</Text>
        <Text style={[styles.name, {color: p.onPrimary}]}>{session.name}</Text>
      </View>
      <CmsButton label={t('profile.language')} arrow onPress={() => navigation.navigate('Languages')} />
      <CmsButton label={t('auth.logout')} outline onPress={confirmLogout} />
    </ScrollView>
  );
}

function ConnectNavigator() {
  const {t} = useTranslation();
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={AccountHome} options={{title: 'Vast Connect'}} />
      <Stack.Screen name="Languages" component={LanguagesScreen} options={{title: t('profile.language')}} />
    </Stack.Navigator>
  );
}

export function ConnectModule() {
  return <AppShell brand="Vast Connect" preferenceNamespace="vast-connect.preferences" Main={ConnectNavigator} />;
}

const styles = StyleSheet.create({
  page: {padding: 20, gap: 14},
  card: {padding: 24, gap: 6, borderRadius: 20, marginBottom: 8},
  role: {fontSize: 15, fontWeight: '600'},
  name: {fontSize: 24, fontWeight: '700'},
});
