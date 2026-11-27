import * as React from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { NavigationContext } from '@react-navigation/native';

// Single app-wide AppState listener shared by all animated components via useSyncExternalStore.
// Eliminates per-badge / per-card AppState listener leaks across tabs.
let appIsActiveSnapshot =
  AppState.currentState === 'active' || AppState.currentState === 'unknown';
const appActiveListeners = new Set<() => void>();
let appStateSubscriptionInstalled = false;

function ensureAppStateListener() {
  if (appStateSubscriptionInstalled) return;
  appStateSubscriptionInstalled = true;
  if (typeof AppState?.addEventListener === 'function') {
    AppState.addEventListener('change', (nextState: AppStateStatus) => {
      const nextActive = nextState === 'active';
      if (nextActive !== appIsActiveSnapshot) {
        appIsActiveSnapshot = nextActive;
        appActiveListeners.forEach((listener) => listener());
      }
    });
  }
}

function subscribeAppActive(listener: () => void): () => void {
  ensureAppStateListener();
  appActiveListeners.add(listener);
  return () => {
    appActiveListeners.delete(listener);
  };
}

function getAppActiveSnapshot(): boolean {
  return appIsActiveSnapshot;
}

export function useAppActive(): boolean {
  return React.useSyncExternalStore(
    subscribeAppActive,
    getAppActiveSnapshot,
    () => true
  );
}

/**
 * Safely returns whether the current screen is both navigation-focused and the app is active.
 * Uses NavigationContext directly (valid in both React Navigation screens and portals/modals)
 * without violating Rules of Hooks or registering duplicate AppState listeners.
 */
export function useSafeIsFocused(): boolean {
  const appActive = useAppActive();
  const navigation = React.useContext(NavigationContext) as
    | {
        isFocused?: () => boolean;
        addListener?: (event: string, cb: () => void) => () => void;
      }
    | undefined;

  const [navFocused, setNavFocused] = React.useState<boolean>(() =>
    navigation?.isFocused ? Boolean(navigation.isFocused()) : true
  );

  React.useEffect(() => {
    if (!navigation?.addListener || !navigation?.isFocused) {
      setNavFocused(true);
      return;
    }
    setNavFocused(Boolean(navigation.isFocused()));
    const unsubFocus = navigation.addListener('focus', () => setNavFocused(true));
    const unsubBlur = navigation.addListener('blur', () => setNavFocused(false));
    return () => {
      unsubFocus?.();
      unsubBlur?.();
    };
  }, [navigation]);

  return navFocused && appActive;
}
