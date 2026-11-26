import * as React from 'react';
import {
  TouchableOpacity,
  Text,
  Alert,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';

export interface DeleteActionButtonProps {
  onConfirm: () => void;
  itemName: string;
  confirmTitle?: string;
  confirmMessage?: string;
  label?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const DeleteActionButton = React.memo(function DeleteActionButton({
  onConfirm,
  itemName,
  confirmTitle = 'Purge Record',
  confirmMessage,
  label = 'DELETE',
  compact = false,
  style,
}: DeleteActionButtonProps) {
  const handlePress = React.useCallback(() => {
    SystemHaptics.tap();
    Alert.alert(
      confirmTitle,
      confirmMessage || `Permanently delete "${itemName}" from the System registry? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            SystemHaptics.tap();
            onConfirm();
          },
        },
      ]
    );
  }, [confirmTitle, confirmMessage, itemName, onConfirm]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.75}
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      style={[styles.btn, compact ? styles.btnCompact : styles.btnRegular, style]}
      accessibilityRole="button"
      accessibilityLabel={`Delete ${itemName}`}
    >
      <Text style={[styles.text, compact && styles.textCompact]}>
        {compact ? '✕ DEL' : `🗑️ ${label}`}
      </Text>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  btn: {
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.45)',
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  btnRegular: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  text: {
    color: SYSTEM_COLORS.danger,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  textCompact: {
    fontSize: 9,
  },
});
