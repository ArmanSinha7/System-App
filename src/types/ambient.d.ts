declare module 'expo-router' {
  import * as React from 'react';
  export const Tabs: any;
  export const Stack: any;
  export function useRouter(): {
    push: (href: string) => void;
    replace: (href: string) => void;
    back: () => void;
  };
  export function Link(props: { href: string; children: React.ReactNode; asChild?: boolean }): React.ReactElement;
}

declare module 'expo-sqlite' {
  export interface SQLiteDatabase {
    execSync(source: string): void;
    runSync(source: string, ...params: any[]): { changes: number; lastInsertRowId: number };
    getFirstSync<T>(source: string, ...params: any[]): T | null;
    getAllSync<T>(source: string, ...params: any[]): T[];
    withTransactionSync(task: () => void): void;
  }
  export function openDatabaseSync(databaseName: string): SQLiteDatabase;
}

declare module 'expo-secure-store' {
  export function getItemAsync(key: string): Promise<string | null>;
  export function setItemAsync(key: string, value: string): Promise<void>;
  export function deleteItemAsync(key: string): Promise<void>;
}

declare module 'expo-local-authentication' {
  export function hasHardwareAsync(): Promise<boolean>;
  export function isEnrolledAsync(): Promise<boolean>;
  export function authenticateAsync(options?: {
    promptMessage?: string;
    fallbackLabel?: string;
    disableDeviceFallback?: boolean;
  }): Promise<{ success: boolean; error?: string }>;
}

declare module 'expo-image-picker' {
  export function requestCameraPermissionsAsync(): Promise<{ status: string; granted: boolean }>;
  export function requestMediaLibraryPermissionsAsync(): Promise<{ status: string; granted: boolean }>;
  export function launchCameraAsync(options?: any): Promise<{
    canceled: boolean;
    assets?: Array<{ uri: string; width: number; height: number; fileSize?: number; exif?: Record<string, any> }>;
  }>;
  export function launchImageLibraryAsync(options?: any): Promise<{
    canceled: boolean;
    assets?: Array<{ uri: string; width: number; height: number; fileSize?: number; exif?: Record<string, any> }>;
  }>;
}

declare module 'expo-notifications' {
  export function requestPermissionsAsync(): Promise<{ status: string; granted: boolean }>;
  export function scheduleNotificationAsync(request: any): Promise<string>;
  export function cancelAllScheduledNotificationsAsync(): Promise<void>;
}

declare module 'node:test' {
  export function describe(name: string, fn: () => void | Promise<void>): void;
  export function it(name: string, fn: () => void | Promise<void>): void;
}

declare module 'node:assert/strict' {
  export function equal(actual: any, expected: any, message?: string): void;
  export function notEqual(actual: any, expected: any, message?: string): void;
  export function deepEqual(actual: any, expected: any, message?: string): void;
  export function throws(block: () => any, error?: RegExp | Function, message?: string): void;
}
