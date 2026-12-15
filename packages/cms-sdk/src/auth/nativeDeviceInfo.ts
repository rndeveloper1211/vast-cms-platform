import {NativeModules} from 'react-native';
import {getDeviceId} from './deviceKey';

type NativeDeviceInfo = {
  deviceId: string;
  manufacturer: string;
  model: string;
  deviceName: string;
};

export async function getNativeDeviceInfo(): Promise<NativeDeviceInfo> {
  const module = NativeModules.VastDeviceInfo as {getDeviceInfo: () => Promise<NativeDeviceInfo>} | undefined;
  if (!module?.getDeviceInfo) throw new Error('Native device info module is unavailable. Rebuild the Android app.');
  const [nativeInfo, deviceId] = await Promise.all([
    module.getDeviceInfo(),
    getDeviceId(),
  ]);
  return {...nativeInfo, deviceId};
}
