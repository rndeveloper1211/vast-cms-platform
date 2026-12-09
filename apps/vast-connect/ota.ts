import {Platform} from 'react-native';
import config from './ota.config.json';

function reportUpdateError(error: unknown) {
  console.warn('Vast Connect OTA update failed', error);
}

const baseURL = config.baseURL.trim();
const clientApiKey = config.clientApiKey.trim();
const hotUpdater = !__DEV__ && Platform.OS === 'android' && baseURL
  ? (require('@hot-updater/react-native') as typeof import('@hot-updater/react-native')).HotUpdater.init({
      baseURL,
      requestHeaders: clientApiKey ? {'x-api-key': clientApiKey} : undefined,
      onError: reportUpdateError,
    })
  : null;

export async function stageOtaUpdate() {
  if (!hotUpdater) {
    return;
  }

  try {
    const update = await hotUpdater.checkForUpdate({updateStrategy: 'appVersion'});
    await update?.updateBundle();
  } catch (error) {
    reportUpdateError(error);
  }
}
