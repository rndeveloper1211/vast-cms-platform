import React from 'react';
import {AppShell} from './AppShell';
import {MainNavigator} from './navigation/MainNavigator';

import {productRoles} from './auth/roles';

export const cmsRoles = productRoles['Vast CMS'];
export type CmsRole = typeof cmsRoles[number];
export {createCmsApi} from './api/client';
export type {CmsApi, LoginLocation, Role, Session, Snapshot} from './api/client';
export {useCurrentLocation} from './hooks/useCurrentLocation';
export type {CurrentLocation, LocationErrorCode} from './nativeLocation';
export {CmsQueryProvider} from './query/QueryProvider';
export {useCmsSnapshot, useRecordCollection, useSubmitHandover} from './query/hooks';
export {defaultTheme, palettes, parseThemeId} from './theme/colors';
export type {Palette, ThemeId} from './theme/colors';
export {I18nProvider, languageOptions, useTranslation} from './i18n';
export type {Language, TranslationKey} from './i18n';
export {ACTIVE_BRAND_LOGO, VAST_BRAND, VastBrandLockup, VastBrandMark} from './branding/VastBrand';
export {CmsThemeProvider, usePalette} from './theme/context';
export {CmsButton} from './ui/CmsButton';
export {CmsAppBar, CmsAppBarAction} from './ui/CmsAppBar';
export type {CmsAppBarProps, CmsAppBarActionProps} from './ui/CmsAppBar';
export {CmsStepIndicator} from './ui/CmsStepIndicator';
export type {CmsStepIndicatorProps} from './ui/CmsStepIndicator';
export {CmsRadioButton, CmsSwitch, CmsToggleButton, CmsTopTabs} from './ui/CmsSelection';
export type {CmsOption} from './ui/CmsSelection';
export {CmsBottomSheet, CmsModalList} from './ui/CmsBottomSheet';
export {CmsOtpBottomSheet} from './ui/CmsOtpBottomSheet';
export type {CmsOtpBottomSheetProps} from './ui/CmsOtpBottomSheet';
export {APP_BAR_HEIGHT, BASE_HEIGHT, BASE_WIDTH, hScale, hpScale, SCREEN_HEIGHT, SCREEN_WIDTH, STATUS_BAR_HEIGHT, wScale, wpScale} from './theme/ui';
export {CmsAlertModal, CmsToast} from './ui/CmsFeedback';
export type {CmsAlertAction, CmsAlertModalProps, CmsAlertVariant, CmsToastProps} from './ui/CmsFeedback';

export function CmsModule() {
  return <AppShell brand="Vast CMS" preferenceNamespace="vast-cms.preferences" Main={MainNavigator} />;
}
