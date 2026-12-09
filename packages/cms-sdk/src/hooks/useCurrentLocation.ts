import {useCallback, useEffect, useRef, useState} from 'react';
import {getCurrentLocation, type CurrentLocation, type LocationErrorCode} from '../nativeLocation';

export function useCurrentLocation() {
  const mounted = useRef(true);
  const [location, setLocation] = useState<CurrentLocation | null>(null);
  const [address, setAddress] = useState<CurrentLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{code: LocationErrorCode; message: string} | null>(null);
  useEffect(() => () => { mounted.current = false; }, []);
  const getLocation = useCallback(async () => {
    if (mounted.current) { setLoading(true); setError(null); }
    try {
      const result = await getCurrentLocation();
      if (mounted.current) { setLocation(result); setAddress(result); }
      return result;
    } catch (failure) {
      const value = {code: (failure as {code?: LocationErrorCode})?.code ?? 'LOCATION_ERROR', message: failure instanceof Error ? failure.message : 'Could not get location.'};
      if (mounted.current) setError(value);
      throw value;
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);
  return {location, address, loading, error, getLocation, refresh: getLocation};
}
