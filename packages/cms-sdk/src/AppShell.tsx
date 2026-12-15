import {BrandLogoContext} from './branding/VastBrand';
import React from 'react';
import {LayoutProvider} from './layout';
import {RuntimeProvider} from './debug/state';
import {RootNavigator} from './navigation/RootNavigator';
import type {Product} from './auth/roles';
import {CmsQueryProvider} from './query/QueryProvider';
import {I18nProvider} from './i18n';

export function AppShell({brand, preferenceNamespace, Main}: {
  brand: Product;
  preferenceNamespace: string;
  Main: React.ComponentType<{brand: string}>;
}) {
  return (
    <CmsQueryProvider>
      <I18nProvider>
        <LayoutProvider>
          <RuntimeProvider product={brand} namespace={preferenceNamespace}>
            <BrandLogoContext.Provider value={brand === 'Vast CMS' ? 'v-cms' : 'v-connect'}>
              <RootNavigator brand={brand} Main={Main} />
            </BrandLogoContext.Provider>
          </RuntimeProvider>
        </LayoutProvider>
      </I18nProvider>
    </CmsQueryProvider>
  );
}
