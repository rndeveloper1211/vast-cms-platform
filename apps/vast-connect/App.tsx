import React, {useEffect} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ConnectModule} from '@vast/connect-sdk';
import {stageOtaUpdate} from './ota';

export default function App() {
  useEffect(() => {
    void stageOtaUpdate();
  }, []);

  return (
    <SafeAreaProvider>
      <ConnectModule />
    </SafeAreaProvider>
  );
}
