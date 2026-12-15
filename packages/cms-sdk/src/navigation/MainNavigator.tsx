import React, {useEffect} from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {PortalTabBar} from './PortalTabBar';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Activity} from '../debug/portal/ActivityScreen';
import {Home} from '../debug/portal/HomeScreen';
import {Outlets} from '../debug/portal/OutletsScreen';
import {Profile} from '../debug/portal/ProfileScreen';
import {Wallet} from '../debug/portal/WalletScreen';
import type {PortalTabs, WorkRoutes} from './routes';
import {useCms, useRuntime} from '../debug/state';
import {usePalette} from '../debug/ui';
import {Collections, HandoverDetail, Handovers, Notifications, PickupRoute, Team} from '../debug/WorkScreens';
import {CeDocumentsScreen} from '../features/ce/screens/CeDocumentsScreen';
import {CreateProfileScreen} from '../features/ce/screens/CreateProfileScreen';
import {CeProfileStatusScreen} from '../features/ce/screens/CeProfileStatusScreen';
import {CeProfileScreen} from '../features/ce/screens/CeProfileScreen';
import {CmsAppBar} from '../ui/CmsAppBar';
import {LanguagesScreen} from '../features/settings/LanguagesScreen';
import {useTranslation} from '../i18n';

const Work = createNativeStackNavigator<WorkRoutes>();
const Tabs = createBottomTabNavigator<PortalTabs>();

export function MainNavigator({brand}: {brand: string}) {
  const p = usePalette();
  const {t} = useTranslation();
  const runtime = useRuntime();
  const role = useCms(state => state.session?.role);

  useEffect(() => {
    void runtime.refresh();
  }, [runtime]);

  if (role !== 'CE' && role !== 'Distributor') {
    return null;
  }

  return (
    <>
      <StatusBar
        {...({backgroundColor: p.background} as any)}
        barStyle={p.onPrimary === '#FFFFFF' ? 'dark-content' : 'light-content'}
      />
    <Work.Navigator
      screenOptions={{
        headerShown: true,
        header: ({navigation, options, route}) => <CmsAppBar includeTopInset title={String(options.title ?? route.name)} onBack={() => navigation.goBack()} />,
      }}
      screenLayout={({route, children}) => route.name === 'Tabs' ? children : (
        <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.screen, {backgroundColor: p.background}]}>
          {children}
        </SafeAreaView>
      )}>
      <Work.Screen name="Tabs" options={{headerShown: false}}>
        {({navigation}) => (
          <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, {backgroundColor: p.background}]}> 
            <Tabs.Navigator tabBar={props => <PortalTabBar {...props} />}
              screenOptions={{headerShown: false}}>
              <Tabs.Screen name="Home">{props => role === 'CE'
                ? <CeProfileStatusScreen brand={brand} onProfile={() => navigation.navigate('CeProfileDetails')} onPickups={() => navigation.navigate('Collections')} onTransactions={() => navigation.navigate('Transactions')} onNotifications={() => navigation.navigate('Notifications')} onEdit={() => navigation.navigate('CreateProfile')} />
                : <Home {...props} brand={brand} />}</Tabs.Screen>
              {role !== 'CE' && <Tabs.Screen name="Activity" component={Activity} />}
              <Tabs.Screen name="Wallet" component={Wallet} />
              {role === 'Distributor' && <Tabs.Screen name="Outlets" component={Outlets} />}
              <Tabs.Screen name="Profile">
                {() => <Profile brand={brand}
                  openCeProfile={role === 'CE' ? () => navigation.navigate('CeProfileDetails') : undefined}
                  openLanguages={() => navigation.navigate('Languages')} />}
              </Tabs.Screen>
            </Tabs.Navigator>
          </SafeAreaView>
        )}
      </Work.Screen>
      {role === 'CE' && <Work.Screen name="Collections" component={Collections} options={{title: t('ce.cashPickup')}} />}
      {role === 'CE' && <Work.Screen name="Transactions" component={Activity} options={{title: t('nav.transactions')}} />}
      <Work.Screen name="Notifications" component={Notifications} options={{title: t('nav.notifications')}} />
      <Work.Screen name="Languages" component={LanguagesScreen} options={{title: t('profile.language')}} />
      {role === 'CE' && <Work.Screen name="CreateProfile" options={{headerShown: false}}>
        {({navigation}) => <CreateProfileScreen onOpenDocuments={() => navigation.navigate('CeDocuments')} />}
      </Work.Screen>}
      {role === 'CE' && <Work.Screen name="CeProfileDetails" options={{headerShown: false}}>
        {({navigation}) => <CeProfileScreen brand={brand} onBack={navigation.goBack}
          onOpenDocuments={() => navigation.navigate('CeDocuments')} />}
      </Work.Screen>}
      {role === 'CE' && <Work.Screen name="CeDocuments" options={{headerShown: false}}>
        {({navigation}) => <CeDocumentsScreen onBack={navigation.goBack}
          onGoHome={() => navigation.navigate('Tabs', {screen: 'Home'} as never)} />}
      </Work.Screen>}
      <Work.Screen name="HandoverDetail" component={HandoverDetail} options={{title: 'Handover details'}} />
      <Work.Screen name="PickupRoute" component={PickupRoute} options={{title: 'Pickup route'}} />
      {role === 'Distributor' ? (
        <Work.Group navigationKey="distributor">
          <Work.Screen name="Handovers" component={Handovers} />
          <Work.Screen name="Reconciliation" component={Handovers} />
          <Work.Screen name="Team" component={Team} options={{title: 'RCE team'}} />
        </Work.Group>
      ) : null}
    </Work.Navigator>
    </>
  );
}

const styles = StyleSheet.create({screen: {flex: 1}});
