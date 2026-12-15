import {productRoles, roleLabel} from '../../auth/roles';
import {useRuntime} from '../../debug/state';
﻿import React from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Image, ScrollView, StyleSheet, useWindowDimensions, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Brand, Copy, usePalette} from '../../debug/ui';
import type {AuthRoutes} from '../../navigation/routes';
import {CmsButton} from '../../ui/CmsButton';
import {useTranslation} from '../../i18n';

const heroSource = require('../../assets/cash-handover.jpg');
const hero = Image.resolveAssetSource(heroSource);
const HERO_RATIO = hero?.width && hero.height ? hero.width / hero.height : 1.5;

export function WelcomeScreen({brand, navigation}: NativeStackScreenProps<AuthRoutes, 'Welcome'> & {brand: string}) {
  const {product} = useRuntime();
  const p = usePalette();
  const {t} = useTranslation();
  const {height} = useWindowDimensions();

  return (
    <SafeAreaView style={[styles.screen, {backgroundColor: p.surface}]}>
      <ScrollView bounces={false} contentContainerStyle={styles.page}>
        <View style={[styles.header, {minHeight: height < 650 ? 68 : 92}]}>
          <Brand name={brand} centered />
        </View>

        <View style={[styles.frame, {aspectRatio: HERO_RATIO, backgroundColor: p.infoBackground}]}>
          <Image
            source={heroSource}
            resizeMode="cover"
            accessible
            accessibilityLabel="A field officer hands a cash bag to a clerk"
            style={styles.image}
          />
        </View>

        <View style={styles.content}>
          <Copy kind="title">{t('welcome.title')}</Copy>
          <View style={[styles.underline, {backgroundColor: p.accent}]} />
          <Copy kind="label">{productRoles[product].map(roleLabel).join("  /  ")}</Copy>
          <CmsButton label={t('welcome.signIn')} arrow onPress={() => navigation.navigate('SignIn')} />
          <CmsButton label={t('welcome.requestAccess')} outline onPress={() => navigation.navigate('RequestAccess')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  page: {width: '100%', maxWidth: 560, alignSelf: 'center', paddingBottom: 20},
  header: {alignItems: 'center', justifyContent: 'center'},
  frame: {
    width: '100%',
    overflow: 'hidden',
    borderTopRightRadius: 42,
    borderBottomLeftRadius: 42,
  },
  image: {width: '100%', height: '100%'},
  content: {paddingHorizontal: 22, paddingTop: 22, gap: 12},
  underline: {
    width: 64,
    height: 4,
    marginBottom: 8,
    borderRadius: 4,
    opacity: 0.7,
    transform: [{rotate: '-4deg'}],
  },
});
