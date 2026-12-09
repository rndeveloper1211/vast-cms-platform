import type {LoginLocation} from './api/client';
import {getCurrentLocation} from './nativeLocation';

export async function getLoginLocation(): Promise<LoginLocation> {
  const result = await getCurrentLocation();
  return {latitude: result.latitude, longitude: result.longitude, accuracyMeters: result.accuracy};
}
