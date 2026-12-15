import React, {createContext, useContext} from 'react';
import {vastCmsLogoPaths} from '../features/ce/components/VastCmsLogoAnimation';
import {StyleSheet, Text, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {usePalette} from '../theme/context';
import {hScale, typeStyles, uiRadius, uiSpacing, wScale} from '../theme/ui';
import {vwiLogoPaths} from '../features/ce/components/VwiLogoAnimation';
import {vastConnectLogoPaths} from '../features/ce/components/VastConnectLogoAnimation';

export type BrandLogoType = 'v-shape' | 'vwi' | 'v-connect' | 'v-cms';

/** Change this single const when a different brand mark should be used. */
export const ACTIVE_BRAND_LOGO: BrandLogoType = 'v-cms';
export const BrandLogoContext = createContext<BrandLogoType>(ACTIVE_BRAND_LOGO);

export const VAST_BRAND = {
  name: 'Vast CMS',
  subtitle: 'Sign in to your cash management account',
} as const;

function VShapeMark({size = 34}: {size?: number}) {
  const p = usePalette();
  return (
    <Svg width={wScale(size)} height={hScale(size * 0.77)} viewBox="0 0 60 46" accessible={false}>
      <Path fill={p.primary} d="M1 4h15c5 0 8 2 11 6l10 15-10 16z" />
      <Path fill={p.accent} d="M59 4H45c-5 0-9-2-12 7L15 40h11c8 0 11-2 15-9z" />
    </Svg>
  );
}

const badgePaths = {vwi: vwiLogoPaths, 'v-connect': vastConnectLogoPaths, 'v-cms': vastCmsLogoPaths};

function BrandMark({size = 34, variant}: {size?: number; variant: BrandLogoType}) {
  const p = usePalette();
  if (variant === 'v-shape') {
    return <VShapeMark size={size} />;
  }

  const paths = badgePaths[variant];
  const diameter = wScale(size);
  return (
    <View style={{
      width: diameter,
      height: diameter,
      borderRadius: diameter / 2,
      overflow: 'hidden',
      backgroundColor: p.primary,
    }}>
      <Svg width={diameter} height={diameter} viewBox="0 0 800 800" accessible={false}>
        <Path d={paths.lower} fill={p.accent} fillRule="evenodd" />
        <Path d={paths.lettering} fill={p.onPrimary} fillRule="evenodd" />
      </Svg>
    </View>
  );
}

/** Shared inline logo for screen headers, tabs and splash content. */
export function VastBrandMark({size}: {size?: number}) {
  return <BrandMark size={size} variant={useContext(BrandLogoContext)} />;
}

export function VastBrandLockup({
  name = VAST_BRAND.name,
  subtitle = VAST_BRAND.subtitle,
}: {name?: string; subtitle?: string}) {
  const p = usePalette();
  return (
    <View style={[styles.lockup, {backgroundColor: p.surface, borderColor: p.border}]}>
      <VastBrandMark size={38} />
      <View style={styles.copy}>
        <Text style={[typeStyles.title, {color: p.text}]}>{name}</Text>
        <Text style={[typeStyles.small, {color: p.textMuted}]}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    minWidth: wScale(250),
    minHeight: hScale(64),
    flexDirection: 'row',
    alignItems: 'center',
    gap: uiSpacing.medium,
    paddingHorizontal: uiSpacing.medium,
    paddingVertical: uiSpacing.small,
    borderWidth: 1,
    borderRadius: uiRadius.card,
  },
  copy: {flex: 1, gap: 2},
});
