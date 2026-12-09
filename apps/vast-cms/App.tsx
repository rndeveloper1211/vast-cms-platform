import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {CmsModule} from '@vast/cms-sdk';

export default function App() {
  return (
    <SafeAreaProvider>
      <CmsModule brand="Vast CMS" preferenceNamespace="vast-cms.preferences" />
    </SafeAreaProvider>
  );
}
