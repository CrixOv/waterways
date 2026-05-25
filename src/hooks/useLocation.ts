import { useState, useEffect, useCallback, useRef } from 'react';
import * as Location from 'expo-location';
import { Coordinate } from '@/domain/types';
import { useMapStore } from '@/store/map.store';
import { useRouteStore } from '@/store/route.store';

interface LocationState {
  coordinate: Coordinate | null;
  heading: number | null;
  accuracy: number | null;
  isPermissionGranted: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook pro sledování GPS polohy uživatele.
 * Automaticky aktualizuje route store při aktivní navigaci.
 */
export function useLocation() {
  const [state, setState] = useState<LocationState>({
    coordinate: null,
    heading: null,
    accuracy: null,
    isPermissionGranted: false,
    isLoading: true,
    error: null,
  });

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const { setFollowingUser } = useMapStore();
  const { updatePosition, navigation } = useRouteStore();

  const requestPermission = useCallback(async () => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState((s) => ({
          ...s,
          isLoading: false,
          isPermissionGranted: false,
          error: 'Přístup k poloze byl zamítnut.',
        }));
        return false;
      }
      setState((s) => ({ ...s, isPermissionGranted: true }));
      return true;
    } catch {
      setState((s) => ({
        ...s,
        isLoading: false,
        error: 'Nepodařilo se získat oprávnění pro polohu.',
      }));
      return false;
    }
  }, []);

  const startTracking = useCallback(async () => {
    const granted = await requestPermission();
    if (!granted) return;

    // Aktuální poloha jednou ihned
    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const coord: Coordinate = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setState((s) => ({
        ...s,
        coordinate: coord,
        heading: loc.coords.heading ?? null,
        accuracy: loc.coords.accuracy ?? null,
        isLoading: false,
      }));
    } catch {
      setState((s) => ({ ...s, isLoading: false }));
    }

    // Kontinuální sledování
    subscriptionRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        distanceInterval: 10,      // update každých 10 m
        timeInterval: 3_000,       // nebo každé 3 sekundy
      },
      (loc) => {
        const coord: Coordinate = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
        setState((s) => ({
          ...s,
          coordinate: coord,
          heading: loc.coords.heading ?? null,
          accuracy: loc.coords.accuracy ?? null,
        }));

        // Aktualizujeme navigaci pokud běží
        if (navigation.isActive) {
          updatePosition(coord);
        }
      },
    );
  }, [requestPermission, navigation.isActive, updatePosition]);

  const stopTracking = useCallback(() => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
    setFollowingUser(false);
  }, [setFollowingUser]);

  useEffect(() => {
    void startTracking();
    return () => {
      subscriptionRef.current?.remove();
    };
  }, []);

  return {
    ...state,
    startTracking,
    stopTracking,
    requestPermission,
  };
}
