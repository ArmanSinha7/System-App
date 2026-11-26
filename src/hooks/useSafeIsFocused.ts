import * as React from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

/**
 * Safely returns whether the current screen is both navigation-focused and the app is foreground active.
 * Falls back cleanly to `true` when rendered inside isolated unit environments or detached modals
 * outside a NavigationContainer, so ambient animation loops automatically pause on blurred tabs!
 */
export function useSafeIsFocused(): boolean {
  let navFocused = true;
  try {
    navFocused = useIsFocused();
  } catch {
    navFocused = true;
  }

  const [appActive, setAppActive] = React.useState<boolean>(
    AppState.currentState === 'active' || AppState.currentState === 'unknown'
  );

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      setAppActive(nextState === 'active');
    });
    return () => {
      sub.remove();
    };
  }, []);

  return navFocused && appActive;
}
