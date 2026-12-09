import React, {useEffect} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {CmsModule} from '@vast/cms-sdk';
import {stageOtaUpdate} from './ota';

export default function App() {
  useEffect(() => {
    void stageOtaUpdate();
  }, []);

  return (
    <SafeAreaProvider>
      <CmsModule brand="Vast Connect" preferenceNamespace="vast-connect.preferences" demoMode />
    </SafeAreaProvider>
  );
}
