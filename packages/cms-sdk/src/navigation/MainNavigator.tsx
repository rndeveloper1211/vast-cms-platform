import React, {useEffect} from 'react';
import {StyleSheet} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {PortalTabBar} from './PortalTabBar';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Activity, Home, Outlets, Profile, Wallet} from '../debug/PortalScreens';
import type {PortalTabs, WorkRoutes} from './routes';
import {useCms, useRuntime} from '../debug/state';
import {usePalette} from '../debug/ui';
import {CollectionDetail, Collections, HandoverDetail, Handovers, Notifications, PickupRoute, SubmitHandover, Team} from '../debug/WorkScreens';

const Work = createNativeStackNavigator<WorkRoutes>();
const Tabs = createBottomTabNavigator<PortalTabs>();

export function MainNavigator({brand}: {brand: string}) {
  const p = usePalette();
  const runtime = useRuntime();
  const role = useCms(state => state.session?.role);

  useEffect(() => {
    void runtime.refresh();
  }, [runtime]);

  if (!role) {
    return null;
  }

  return (
    <Work.Navigator
      screenOptions={{headerTintColor: p.text, headerStyle: {backgroundColor: p.surface}}}
      screenLayout={({route, children}) => route.name === 'Tabs' ? children : (
        <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.screen, {backgroundColor: p.background}]}>
          {children}
        </SafeAreaView>
      )}>
      <Work.Screen name="Tabs" options={{headerShown: false}}>
        {({navigation}) => (
          <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, {backgroundColor: p.background}]}>
            <Tabs.Navigator tabBar={props => <PortalTabBar {...props}
              openCollections={role === 'RCE' ? () => navigation.navigate('Collections') : undefined} />}
              screenOptions={{headerShown: false}}>
              <Tabs.Screen name="Home">{props => <Home {...props} brand={brand} />}</Tabs.Screen>
              <Tabs.Screen name="Activity" component={Activity} />
              <Tabs.Screen name="Wallet" component={Wallet} />
              {role === 'Distributor' && <Tabs.Screen name="Outlets" component={Outlets} />}
              <Tabs.Screen name="Profile" component={Profile} />
            </Tabs.Navigator>
          </SafeAreaView>
        )}
      </Work.Screen>
      <Work.Screen name="Notifications" component={Notifications} />
      <Work.Screen name="HandoverDetail" component={HandoverDetail} options={{title: 'Handover details'}} />
      <Work.Screen name="PickupRoute" component={PickupRoute} options={{title: 'Pickup route'}} />
      {role === 'RCE' ? (
        <Work.Group navigationKey="rce">
          <Work.Screen name="Collections" component={Collections} options={{title: 'Assigned collections'}} />
          <Work.Screen name="CollectionDetail" component={CollectionDetail} options={{title: 'Collection details'}} />
          <Work.Screen name="SubmitHandover" component={SubmitHandover} options={{title: 'Submit handover'}} />
        </Work.Group>
      ) : (
        <Work.Group navigationKey="distributor">
          <Work.Screen name="Handovers" component={Handovers} />
          <Work.Screen name="Reconciliation" component={Handovers} />
          <Work.Screen name="Team" component={Team} options={{title: 'RCE team'}} />
        </Work.Group>
      )}
    </Work.Navigator>
  );
}

const styles = StyleSheet.create({screen: {flex: 1}});
