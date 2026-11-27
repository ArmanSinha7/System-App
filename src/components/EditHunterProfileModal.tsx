import * as React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Image,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../theme/tokens.ts';
import {
  PRESET_HUNTER_AVATARS,
  THEME_AURA_OPTIONS,
  resolveAvatarSource,
  type HunterAvatarOption,
} from '../constants/avatars.ts';
import { HunterLicenseCard } from './effects/HunterLicenseCard.tsx';
import { SystemHaptics } from '../services/haptics/index.ts';
import { SystemRankTier } from './effects/ShimmerBadge.tsx';

export interface EditHunterProfileModalProps {
  visible: boolean;
  initialName?: string;
  initialTitle?: string;
  initialGuild?: string;
  initialAvatarUri?: string;
  initialThemeAura?: string;
  currentLevel?: number;
  currentRank?: SystemRankTier;
  onSave: (params: {
    displayName: string;
    activeTitle: string;
    guildName: string;
    avatarUri: string;
    themeAura: string;
  }) => void;
  onClose: () => void;
}

export const EditHunterProfileModal = React.memo(function EditHunterProfileModal({
  visible,
  initialName = 'PLAYER ONE',
  initialTitle = 'SYSTEM AWAKENED HUNTER',
  initialGuild = 'AHJIN GUILD',
  initialAvatarUri = 'sung_jinwoo_hero',
  initialThemeAura = '#42BFFF',
  currentLevel = 1,
  currentRank = 'S',
  onSave,
  onClose,
}: EditHunterProfileModalProps) {
  const [hunterName, setHunterName] = React.useState(initialName);
  const [activeTitle, setActiveTitle] = React.useState(initialTitle);
  const [guildName, setGuildName] = React.useState(initialGuild);
  const [selectedAvatarUri, setSelectedAvatarUri] = React.useState(initialAvatarUri);
  const [selectedThemeAura, setSelectedThemeAura] = React.useState(initialThemeAura);

  // Sync state when modal opens or initial values change
  React.useEffect(() => {
    if (visible) {
      setHunterName(initialName);
      setActiveTitle(initialTitle);
      setGuildName(initialGuild);
      setSelectedAvatarUri(initialAvatarUri || 'sung_jinwoo_hero');
      setSelectedThemeAura(initialThemeAura || '#42BFFF');
    }
  }, [visible, initialName, initialTitle, initialGuild, initialAvatarUri, initialThemeAura]);

  const handlePickCustomPhoto = async () => {
    try {
      SystemHaptics.tap();
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Media gallery access is required to choose a custom hunter photo.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedUri = result.assets[0].uri;
        setSelectedAvatarUri(pickedUri);
        SystemHaptics.levelUp();
      }
    } catch (err: any) {
      Alert.alert('Image Selection Error', err.message || 'Could not import image.');
    }
  };

  const handleSelectPresetAvatar = (avatar: HunterAvatarOption) => {
    SystemHaptics.tap();
    setSelectedAvatarUri(avatar.id);
  };

  const handleSelectAura = (color: string) => {
    SystemHaptics.tap();
    setSelectedThemeAura(color);
  };

  const handleSave = () => {
    const trimmedName = hunterName.trim() || 'HUNTER';
    const trimmedTitle = activeTitle.trim() || 'SYSTEM AWAKENED HUNTER';
    const trimmedGuild = guildName.trim() || 'AHJIN GUILD';

    SystemHaptics.levelUp();
    onSave({
      displayName: trimmedName,
      activeTitle: trimmedTitle,
      guildName: trimmedGuild,
      avatarUri: selectedAvatarUri,
      themeAura: selectedThemeAura,
    });
    onClose();
  };

  const isCustomPhoto =
    selectedAvatarUri.startsWith('file://') ||
    selectedAvatarUri.startsWith('content://') ||
    selectedAvatarUri.startsWith('http://') ||
    selectedAvatarUri.startsWith('https://');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={[styles.modalContainer, { borderColor: selectedThemeAura }]}>
          {/* Top Cybernetic Brackets */}
          <View style={[styles.cornerTL, { borderColor: selectedThemeAura }]} />
          <View style={[styles.cornerTR, { borderColor: selectedThemeAura }]} />
          <View style={[styles.cornerBL, { borderColor: selectedThemeAura }]} />
          <View style={[styles.cornerBR, { borderColor: selectedThemeAura }]} />

          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
              <Text style={[styles.systemTag, { color: selectedThemeAura }]}>
                // SYSTEM IDENTIFICATION MATRIX
              </Text>
              <Text style={styles.modalTitle}>CUSTOMIZE HUNTER CREDENTIALS</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeButton, { borderColor: selectedThemeAura + '60' }]}
            >
              <Text style={[styles.closeButtonText, { color: selectedThemeAura }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Live Interactive Card Preview */}
            <View style={styles.previewSection}>
              <Text style={styles.sectionHeader}>// LIVE HOLOGRAPHIC LICENSE PREVIEW</Text>
              <HunterLicenseCard
                hunterName={hunterName.trim().toUpperCase() || 'HUNTER'}
                designation={activeTitle.trim().toUpperCase() || 'SYSTEM AWAKENED HUNTER'}
                rank={currentRank}
                level={currentLevel}
                guildName={guildName.trim().toUpperCase() || 'AHJIN GUILD'}
                avatarUri={selectedAvatarUri}
                themeAura={selectedThemeAura}
                licenseId={`HL-7092-LV${currentLevel}`}
                verificationHash="0x9F42A1...C884"
              />
            </View>

            {/* Form Inputs: Name, Title, Guild */}
            <View style={styles.formSection}>
              <Text style={styles.sectionHeader}>// CREDENTIAL PARAMETERS</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>HUNTER CODENAME / DISPLAY NAME</Text>
                <TextInput
                  style={[styles.textInput, { borderColor: selectedThemeAura + '60' }]}
                  value={hunterName}
                  onChangeText={setHunterName}
                  placeholder="e.g. SUNG JIN-WOO or KAIRO"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  maxLength={32}
                  autoCapitalize="characters"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ACTIVE DESIGNATION / TITLE</Text>
                <TextInput
                  style={[styles.textInput, { borderColor: selectedThemeAura + '60' }]}
                  value={activeTitle}
                  onChangeText={setActiveTitle}
                  placeholder="e.g. SHADOW MONARCH or THE REGRESSING KNIGHT"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  maxLength={48}
                  autoCapitalize="characters"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>AFFILIATED GUILD / FACTION</Text>
                <TextInput
                  style={[styles.textInput, { borderColor: selectedThemeAura + '60' }]}
                  value={guildName}
                  onChangeText={setGuildName}
                  placeholder="e.g. AHJIN GUILD or REGRESSION CORPS"
                  placeholderTextColor={SYSTEM_COLORS.textMuted}
                  maxLength={32}
                  autoCapitalize="characters"
                />
              </View>
            </View>

            {/* Theme Mana Aura Selection */}
            <View style={styles.formSection}>
              <Text style={styles.sectionHeader}>// SOVEREIGN MANA AURA PALETTE</Text>
              <Text style={styles.sectionSub}>
                Tints identification holograms, energy shields, and license card accents.
              </Text>
              <View style={styles.auraRow}>
                {THEME_AURA_OPTIONS.map((aura) => {
                  const isSelected = selectedThemeAura === aura.id;
                  return (
                    <TouchableOpacity
                      key={aura.id}
                      activeOpacity={0.8}
                      onPress={() => handleSelectAura(aura.id)}
                      style={[
                        styles.auraChip,
                        { borderColor: isSelected ? aura.id : 'rgba(148, 163, 184, 0.2)' },
                        isSelected && {
                          backgroundColor: aura.id + '25',
                          shadowColor: aura.id,
                          shadowOpacity: 0.6,
                          shadowRadius: 8,
                          elevation: 4,
                        },
                      ]}
                    >
                      <View style={[styles.auraCircle, { backgroundColor: aura.id }]} />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.auraName,
                          { color: isSelected ? aura.id : SYSTEM_COLORS.textSecondary },
                        ]}
                      >
                        {aura.name}
                      </Text>
                      {isSelected && (
                        <View style={[styles.auraActiveDot, { backgroundColor: aura.id }]} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Custom Photo Upload Button */}
            <View style={styles.formSection}>
              <Text style={styles.sectionHeader}>// CUSTOM AVATAR CAPTURE / IMPORT</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePickCustomPhoto}
                style={[
                  styles.customPhotoButton,
                  { borderColor: isCustomPhoto ? selectedThemeAura : 'rgba(66, 191, 255, 0.4)' },
                ]}
              >
                <View style={[styles.customPhotoLeft, { flex: 1, minWidth: 0, marginRight: 8 }]}>
                  <Text style={styles.customPhotoIcon}>📷</Text>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[
                        styles.customPhotoTitle,
                        { color: isCustomPhoto ? selectedThemeAura : SYSTEM_COLORS.textMain },
                      ]}
                    >
                      {isCustomPhoto ? 'CUSTOM PHOTO SELECTED' : 'CHOOSE PHOTO FROM GALLERY'}
                    </Text>
                    <Text style={styles.customPhotoSub}>
                      {isCustomPhoto ? 'Tap to change photo' : 'Square 1:1 image recommended'}
                    </Text>
                  </View>
                </View>
                {isCustomPhoto && (
                  <View style={[styles.customPhotoActiveTag, { backgroundColor: selectedThemeAura + '25' }]}>
                    <Text style={[styles.customPhotoActiveText, { color: selectedThemeAura }]}>
                      ACTIVE
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Preset Canon Manhwa Avatars Grid */}
            <View style={styles.formSection}>
              <Text style={styles.sectionHeader}>
                // CANON MANHWA HERO PRESETS ({PRESET_HUNTER_AVATARS.length})
              </Text>
              <Text style={styles.sectionSub}>
                Solo Leveling, Eternally Regressing Knight, Vagabond, Vinland Saga & Legends.
              </Text>
              <View style={styles.avatarGrid}>
                {PRESET_HUNTER_AVATARS.map((avatar) => {
                  const isSelected = selectedAvatarUri === avatar.id;
                  return (
                    <TouchableOpacity
                      key={avatar.id}
                      activeOpacity={0.8}
                      onPress={() => handleSelectPresetAvatar(avatar)}
                      style={[
                        styles.avatarCard,
                        {
                          borderColor: isSelected
                            ? selectedThemeAura
                            : 'rgba(148, 163, 184, 0.2)',
                          backgroundColor: isSelected
                            ? selectedThemeAura + '18'
                            : SYSTEM_COLORS.backgroundSecondary,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.avatarImageWrapper,
                          {
                            borderColor: isSelected ? selectedThemeAura : 'rgba(255, 255, 255, 0.15)',
                          },
                        ]}
                      >
                        <Image source={avatar.source} fadeDuration={0} style={styles.presetImage} resizeMode="cover" />
                        {isSelected && (
                          <View
                            style={[
                              styles.selectedAvatarBadge,
                              { backgroundColor: selectedThemeAura },
                            ]}
                          >
                            <Text style={styles.selectedAvatarCheck}>✓</Text>
                          </View>
                        )}
                      </View>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.avatarCardName,
                          { color: isSelected ? selectedThemeAura : SYSTEM_COLORS.textMain },
                        ]}
                      >
                        {avatar.name}
                      </Text>
                      <Text numberOfLines={1} style={styles.avatarCardTitle}>
                        {avatar.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Modal Footer Action Buttons */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClose}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelButtonText}>CANCEL</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSave}
              style={[
                styles.saveButton,
                {
                  backgroundColor: selectedThemeAura,
                  shadowColor: selectedThemeAura,
                  shadowOpacity: 0.6,
                  shadowRadius: 10,
                  elevation: 5,
                },
              ]}
            >
              <Text style={styles.saveButtonText}>⚔ COMMIT IDENTIFICATION</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 15, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '92%',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: 14,
    height: 14,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderTopLeftRadius: SYSTEM_RADII.lg,
    zIndex: 10,
  },
  cornerTR: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 14,
    height: 14,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderTopRightRadius: SYSTEM_RADII.lg,
    zIndex: 10,
  },
  cornerBL: {
    position: 'absolute',
    bottom: -1,
    left: -1,
    width: 14,
    height: 14,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderBottomLeftRadius: SYSTEM_RADII.lg,
    zIndex: 10,
  },
  cornerBR: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 14,
    height: 14,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderBottomRightRadius: SYSTEM_RADII.lg,
    zIndex: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SYSTEM_SPACING.lg,
    paddingTop: SYSTEM_SPACING.lg,
    paddingBottom: SYSTEM_SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.15)',
  },
  systemTag: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9.5,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  modalTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyHeader,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.lg,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    color: SYSTEM_COLORS.textMain,
    letterSpacing: 0.6,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  closeButtonText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 14,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
  },
  scrollArea: {
    flexGrow: 1,
  },
  scrollContent: {
    padding: SYSTEM_SPACING.lg,
    paddingBottom: SYSTEM_SPACING.xl,
  },
  previewSection: {
    marginBottom: SYSTEM_SPACING.lg,
  },
  sectionHeader: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    color: SYSTEM_COLORS.textMuted,
    letterSpacing: 0.8,
    marginBottom: SYSTEM_SPACING.xs,
  },
  sectionSub: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 11,
    color: SYSTEM_COLORS.textSecondary,
    marginBottom: SYSTEM_SPACING.md,
  },
  formSection: {
    marginBottom: SYSTEM_SPACING.xl,
  },
  inputGroup: {
    marginBottom: SYSTEM_SPACING.md,
  },
  inputLabel: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.md,
    paddingVertical: SYSTEM_SPACING.sm,
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
  },
  auraRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  auraChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    minWidth: '47%',
    flex: 1,
    gap: 8,
  },
  auraCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  auraName: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 11,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    flex: 1,
  },
  auraActiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  customPhotoButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.md,
  },
  customPhotoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customPhotoIcon: {
    fontSize: 22,
  },
  customPhotoTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.5,
  },
  customPhotoSub: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 10,
    color: SYSTEM_COLORS.textMuted,
  },
  customPhotoActiveTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SYSTEM_RADII.xs,
  },
  customPhotoActiveText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  avatarCard: {
    flexBasis: '30%',
    flexGrow: 1,
    minWidth: 84,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
  },
  avatarImageWrapper: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 6,
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
  },
  presetImage: {
    width: '100%',
    height: '100%',
  },
  selectedAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedAvatarCheck: {
    color: '#05070F',
    fontSize: 10,
    fontWeight: '900',
  },
  avatarCardName: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    textAlign: 'center',
  },
  avatarCardTitle: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyBody,
    fontSize: 8.5,
    color: SYSTEM_COLORS.textMuted,
    textAlign: 'center',
    marginTop: 1,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SYSTEM_SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.15)',
    backgroundColor: SYSTEM_COLORS.card,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    color: SYSTEM_COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  saveButton: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: SYSTEM_RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    color: '#05070F',
    letterSpacing: 0.8,
  },
});
