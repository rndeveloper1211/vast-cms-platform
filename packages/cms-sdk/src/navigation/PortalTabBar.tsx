import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import Svg, {Path} from 'react-native-svg';
import {Clock3, ReceiptText, Store, UserRound, Wallet as WalletIcon} from '../debug/icons';
import {BrandMark, usePalette} from '../debug/ui';
import type {PortalTabs} from './routes';

const sideIcons = {Activity: Clock3, Wallet: WalletIcon, Outlets: Store, Profile: UserRound};

export function PortalTabBar({state, navigation, insets, openCollections}: BottomTabBarProps & {openCollections?: () => void}) {
  const p = usePalette();
  const [width, setWidth] = useState(0);
  const center = width / 2;
  const edge = 'M0 18 H' + (center - 48) +
    ' C' + (center - 25) + ' 18 ' + (center - 28) + ' 1 ' + center + ' 1' +
    ' S' + (center + 25) + ' 18 ' + (center + 48) + ' 18 H' + width;

  function tab(name: keyof PortalTabs) {
    const route = state.routes.find(item => item.name === name);
    if (!route) return null;

    const selected = route.key === state.routes[state.index].key;
    const tint = selected ? p.accent : p.textMuted;
    const Icon = name === 'Home' ? null : sideIcons[name];
    return (
      <Pressable accessibilityRole="tab" accessibilityLabel={name + ' tab'} accessibilityState={{selected}}
        onPress={() => {
          const event = navigation.emit({type: 'tabPress', target: route.key, canPreventDefault: true});
          if (!selected && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        }}
        onLongPress={() => navigation.emit({type: 'tabLongPress', target: route.key})}
        style={[styles.tab, name === 'Home' && styles.home]}>
        {Icon ? <Icon size={22} color={tint} strokeWidth={selected ? 2.6 : 1.9} /> : (
          <View style={[styles.badge, {backgroundColor: p.surface, borderColor: selected ? p.accent : p.border}]}>
            <BrandMark size={30} />
          </View>
        )}
        <Text style={[styles.label, {color: tint}]}>{name}</Text>
      </Pressable>
    );
  }

  return (
    <View style={{backgroundColor: p.surface, paddingBottom: insets.bottom}}>
      <View accessibilityRole="tablist" style={[styles.row, {backgroundColor: p.background}]}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" accessible={false}>
              <Path d={edge + ' V200 H0 Z'} fill={p.surface} />
              <Path d={edge} fill="none" stroke={p.border} strokeWidth={1.5} />
            </Svg>
          </View>
        )}
        <View style={styles.side}>{tab('Activity')}{tab('Wallet')}</View>
        {tab('Home')}
        <View style={styles.side}>
          {openCollections ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Assigned collections" onPress={openCollections} style={styles.tab}>
              <ReceiptText size={22} color={p.textMuted} />
              <Text style={[styles.label, {color: p.textMuted}]}>Collections</Text>
            </Pressable>
          ) : tab('Outlets')}
          {tab('Profile')}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'stretch', minHeight: 76},
  side: {flex: 1, flexDirection: 'row', paddingTop: 19},
  tab: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 4},
  home: {flex: 0, minWidth: 64},
  badge: {width: 46, height: 46, borderRadius: 23, borderWidth: 2, alignItems: 'center', justifyContent: 'center'},
  label: {fontSize: 12, fontWeight: '600', textAlign: 'center'},
});
