import React from 'react';
import {LayoutProvider} from './layout';
import {DemoApp} from './debug/DemoApp';
import {CmsQueryProvider} from './query/QueryProvider';

export {createCmsApi} from './api/client';
export type {CmsApi, LoginLocation, Role, Session, Snapshot} from './api/client';
export {useCurrentLocation} from './hooks/useCurrentLocation';
export type {CurrentLocation, LocationErrorCode} from './nativeLocation';
export {CmsQueryProvider} from './query/QueryProvider';
export {useCmsSnapshot, useRecordCollection, useSubmitHandover} from './query/hooks';
export {defaultTheme, palettes, parseThemeId} from './theme/colors';
export type {Palette, ThemeId} from './theme/colors';
export {CmsThemeProvider, usePalette} from './theme/context';
export {CmsButton} from './ui/CmsButton';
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

export type CmsModuleProps = {
  brand: 'Vast Connect' | 'Vast CMS';
  preferenceNamespace: string;
  demoMode?: boolean; // ab use nahi hota, backward compatibility ke liye rakha hai
};

export function CmsModule(props: CmsModuleProps) {
  return (
    <CmsQueryProvider>
      <LayoutProvider>
        <DemoApp {...props} />
      </LayoutProvider>
    </CmsQueryProvider>
  );
}
