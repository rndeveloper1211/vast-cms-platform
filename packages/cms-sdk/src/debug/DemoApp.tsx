import React from 'react';
import {RootNavigator} from '../navigation/RootNavigator';
import {RuntimeProvider} from './state';

export function DemoApp({brand, preferenceNamespace}: {brand: string; preferenceNamespace: string}) {
  return (
    <RuntimeProvider namespace={preferenceNamespace}>
      <RootNavigator brand={brand} />
    </RuntimeProvider>
  );
}
