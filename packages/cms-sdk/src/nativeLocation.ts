import {NativeModules, Platform} from 'react-native';

export type LocationErrorCode = 'NO_ACTIVITY' | 'NO_PERMISSION' | 'GPS_DENIED' | 'GPS_OFF' | 'TIMEOUT' | 'NO_LOCATION' | 'LOCATION_ERROR' | 'BLOCKED';
export type CurrentLocation = {
  latitude: number; longitude: number; accuracy: number; altitude: number | null; speed: number | null;
  timestamp: number; isMock: boolean; fullAddress?: string | null; houseNo?: string | null;
  street?: string | null; area?: string | null; city?: string | null; district?: string | null;
  state?: string | null; pincode?: string | null; country?: string | null; countryCode?: string | null;
  geocodeError?: string;
};

type NativeLocationModule = {getCurrentLocation: () => Promise<CurrentLocation>};

export function getCurrentLocation(): Promise<CurrentLocation> {
  if (Platform.OS !== 'android' || !NativeModules.VastLocation) {
    return Promise.reject(Object.assign(new Error('Android location module is unavailable.'), {code: 'LOCATION_ERROR' as const}));
  }
  return (NativeModules.VastLocation as NativeLocationModule).getCurrentLocation().catch(error => {
    const code = error?.code === 'NO_PERMISSION' && error?.message?.toLowerCase().includes('blocked') ? 'BLOCKED' : error?.code;
    throw Object.assign(new Error(error?.message || 'Could not get location.'), {code});
  });
}
