import * as React from 'react';
import {
  FlatList,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import type { PhotoCategory } from '../../src/types/domain.ts';
import {
  CyberneticGridBackground,
  AnimatedManaParticles,
  PulsingGlowBorder,
  ShimmerBadge,
} from '../../src/components/effects/index.ts';
import { ConsistencyCalendar } from '../../src/components/ConsistencyCalendar.tsx';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';

const CATEGORIES: PhotoCategory[] = [
  'Physique',
  'Fitness',
  'Academic',
  'Projects',
  'Achievements',
  'Lifestyle',
];

export default function TrackScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { state, importPhoto, deletePhoto, openQuickQuestModal } = useSystemState();
  const [selectedCategory, setSelectedCategory] = React.useState<PhotoCategory | 'ALL'>('ALL');

  // Photo import modal state
  const [importModalVisible, setImportModalVisible] = React.useState(false);
  const [pendingAsset, setPendingAsset] = React.useState<any>(null);
  const [photoCaption, setPhotoCaption] = React.useState('');
  const [chosenCategory, setChosenCategory] = React.useState<PhotoCategory>('Physique');
  const [selectedPhotoModal, setSelectedPhotoModal] = React.useState<any>(null);

  if (!state) {
    return (
      <CyberneticGridBackground
        backdropRoute="track"
        style={styles.screen}
        lineColor="rgba(245, 198, 106, 0.08)"
        animatedGrid={true}
        showCrosshairs={true}
        showCoordinates={true}
      >
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>INITIALIZING TRANSFORMATION SENSORS...</Text>
        </View>
      </CyberneticGridBackground>
    );
  }

  const { photos, profile } = state;
  const filteredPhotos =
    selectedCategory === 'ALL'
      ? photos
      : photos.filter((p) => p.category === selectedCategory);

  const handleCaptureCamera = async () => {
    try {
      SystemHaptics.tap();
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Denied',
          'Camera permission is required to capture transformation photos.'
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'Images' as any,
        allowsEditing: true,
        quality: 0.8,
        exif: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setPendingAsset(result.assets[0]);
        setImportModalVisible(true);
      }
    } catch (err: any) {
      Alert.alert('Camera Error', err.message);
    }
  };

  const handleImportGallery = async () => {
    try {
      SystemHaptics.tap();
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Denied',
          'Gallery permission is required to import transformation photos.'
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'Images' as any,
        allowsEditing: true,
        quality: 0.8,
        exif: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setPendingAsset(result.assets[0]);
        setImportModalVisible(true);
      }
    } catch (err: any) {
      Alert.alert('Gallery Error', err.message);
    }
  };

  const handleConfirmImport = () => {
    if (!pendingAsset) return;
    try {
      SystemHaptics.questComplete();
      importPhoto({
        sourceUri: pendingAsset.uri,
        category: chosenCategory,
        caption: photoCaption.trim() || undefined,
        width: pendingAsset.width,
        height: pendingAsset.height,
        rawExif: pendingAsset.exif,
      });
      setImportModalVisible(false);
      setPendingAsset(null);
      setPhotoCaption('');
      Alert.alert(
        'PHOTO IMPORTED',
        'Saved to encrypted app-private storage with EXIF GPS metadata stripped.'
      );
    } catch (err: any) {
      Alert.alert('Import Error', err.message);
    }
  };

  const calculateDaysSinceBaseline = (capturedAt: string) => {
    const baseTime = new Date(profile?.createdAt ?? Date.now()).getTime();
    const photoTime = new Date(capturedAt).getTime();
    if (!Number.isFinite(baseTime) || !Number.isFinite(photoTime)) return 0;
    const diff = Math.max(0, Math.round((photoTime - baseTime) / (1000 * 60 * 60 * 24)));
    return diff;
  };

  return (
    <CyberneticGridBackground
      backdropRoute="track"
      style={styles.screen}
      lineColor="rgba(245, 198, 106, 0.08)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <AnimatedManaParticles
        particleColor="#F5C66A"
        count={6}
        speed="slow"
      />

      <FlatList
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 92 },
        ]}
        showsVerticalScrollIndicator={false}
        data={filteredPhotos}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        keyExtractor={(photo) => photo.id}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews={false}
        ListFooterComponent={<View style={styles.bottomSpacer} />}
        ListHeaderComponent={
          <View>
            {/* Visual Transformation Chronicle Wrapped in PulsingGlowBorder */}
            <View style={styles.headerCardContainer}>
              <PulsingGlowBorder
                color="#F5C66A"
                statusTag="[CHRONICLE ENGINE]"
                pulse={false}
                cornerAccents={true}
                showStatusTag={true}
                pulseSpeed={2600}
              >
            <View style={styles.chronicleInner}>
              <View style={styles.chronicleTitleRow}>
                <View style={styles.chronicleTitleCol}>
                  <Text style={styles.chronicleSubtag}>SYSTEM PROTOCOL // RECORD ARCHIVE</Text>
                  <Text style={styles.chronicleHeading}>VISUAL TRANSFORMATION CHRONICLE</Text>
                </View>
                <ShimmerBadge
                  text={`${photos.length} ASSETS`}
                  rank="S"
                  color="#F5C66A"
                  size="md"
                  variant="solid"
                />
              </View>

              <Text style={styles.chronicleSpecs}>
                Encrypted Private Vault • Hardware EXIF Stripping • Longitudinal Analysis
              </Text>

              {/* Action Buttons */}
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.primaryBtn}
                  onPress={handleCaptureCamera}
                >
                  <Text style={styles.primaryBtnText}>📷 CAPTURE CAMERA</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.secondaryBtn}
                  onPress={handleImportGallery}
                >
                  <Text style={styles.secondaryBtnText}>🖼️ IMPORT GALLERY</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.buttonRow, { marginTop: 8 }]}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.auxBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    router.push('/photo-comparison');
                  }}
                >
                  <Text style={styles.auxBtnText}>BEFORE // AFTER SLIDER</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.auxBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    router.push('/photo-presentation');
                  }}
                >
                  <Text style={styles.auxBtnText}>LAUNCH SLIDESHOW</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                style={[styles.auxBtn, { marginTop: 8, borderColor: 'rgba(66,191,255,0.45)', backgroundColor: 'rgba(66,191,255,0.12)' }]}
                onPress={() => {
                  SystemHaptics.tap();
                  openQuickQuestModal({
                    title: 'Weekly Physique Checkpoint & Proof',
                    description: 'Capture progress checkpoint and hit training milestones.',
                    branch: 'VIT',
                    category: 'Physical',
                    sourceLabel: 'Transformation Chronicle',
                  });
                }}
              >
                <Text style={[styles.auxBtnText, { color: '#42BFFF' }]}>⚔️ + ISSUE TRANSFORMATION QUEST</Text>
              </TouchableOpacity>
            </View>
          </PulsingGlowBorder>
        </View>

        {/* 52-Week Temporal Consistency Heatmap Matrix */}
        <ConsistencyCalendar />

        {/* Category Filter Chips */}
        <View style={styles.filterSection}>
          <Text style={styles.filterSectionLabel}>[ ARCHIVE SECTOR FILTER ]</Text>
          <View style={styles.filterRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.filterChip,
                selectedCategory === 'ALL' && styles.filterChipActive,
              ]}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedCategory('ALL');
              }}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedCategory === 'ALL' && styles.filterTextActive,
                ]}
              >
                ALL ({photos.length})
              </Text>
            </TouchableOpacity>
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              const catCount = photos.filter((p) => p.category === cat).length;
              return (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.8}
                  style={[
                    styles.filterChip,
                    isActive && styles.filterChipActive,
                  ]}
                  onPress={() => {
                    SystemHaptics.tap();
                    setSelectedCategory(cat);
                  }}
                >
                  <Text
                    style={[
                      styles.filterText,
                      isActive && styles.filterTextActive,
                    ]}
                  >
                    {cat.toUpperCase()} ({catCount})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Chronological Photo Grid Section */}
        <View style={styles.gridHeaderRow}>
          <Text style={styles.gridSectionTitle}>
            CHRONOLOGICAL PHOTO TIMELINE
          </Text>
          <Text style={styles.gridSectionSubtitle}>
            Showing: {selectedCategory} ({filteredPhotos.length} records)
          </Text>
        </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyReticleTL} />
            <View style={styles.emptyReticleBR} />
            <Text style={styles.emptyTitle}>NO PROTOCOL PHOTOGRAPHS RECORDED</Text>
            <Text style={styles.emptyNotice}>
              Capture benchmark physique, workspace proof, or fitness progress photographs using the action buttons above.
              GPS metadata is automatically stripped on import to protect offline privacy.
            </Text>
          </View>
        }
        renderItem={({ item: photo }) => {
          const daysElapsed = calculateDaysSinceBaseline(photo.capturedAt);
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.photoCard}
              onPress={() => {
                SystemHaptics.tap();
                setSelectedPhotoModal(photo);
              }}
            >
              {/* HUD Targeting Reticles */}
              <View style={styles.cardReticleTL} />
              <View style={styles.cardReticleTR} />
              <View style={styles.cardReticleBL} />
              <View style={styles.cardReticleBR} />

              {/* Thumbnail Container */}
              <View style={styles.thumbnailContainer}>
                <Image
                  source={{ uri: photo.thumbnailUri || photo.localUri }}
                  style={styles.thumbnail}
                  fadeDuration={0}
                  resizeMode="cover"
                />

                {/* HUD Lens Crosshair */}
                <View pointerEvents="none" style={styles.hudCrosshairBox}>
                  <View style={styles.hudCrosshairH} />
                  <View style={styles.hudCrosshairV} />
                </View>
              </View>

              {/* Cybernetic Metadata Panel */}
              <View style={styles.photoMeta}>
                <View style={styles.tagRow}>
                  <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(66,191,255,0.4)', backgroundColor: 'rgba(66,191,255,0.12)' }}>
                    <Text style={{ color: '#42BFFF', fontSize: 9, fontWeight: '800' }}>{photo.category.toUpperCase()}</Text>
                  </View>
                  <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: '#F5C66A' }}>
                    <Text style={{ color: '#050914', fontSize: 9, fontWeight: '900' }}>DAY {daysElapsed}</Text>
                  </View>
                </View>

                <Text style={styles.photoDate}>
                  TIMESTAMP: {photo.capturedAt.slice(0, 10)}
                </Text>

                {photo.caption ? (
                  <Text style={styles.photoCaption} numberOfLines={2}>
                    {photo.caption}
                  </Text>
                ) : (
                  <Text style={styles.photoEmptyCaption}>
                    [ NO METRIC NOTE RECORDED ]
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Import Modal */}
      <Modal
        visible={importModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setImportModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalReticleTL} />
            <View style={styles.modalReticleTR} />
            <View style={styles.modalReticleBL} />
            <View style={styles.modalReticleBR} />

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>
                [ CLASSIFY TRANSFORMATION PHOTO ]
              </Text>

              {pendingAsset && (
                <View style={styles.previewImageWrapper}>
                  <Image
                    source={{ uri: pendingAsset.uri }}
                    style={styles.previewImage}
                    fadeDuration={0}
                    resizeMode="contain"
                  />
                </View>
              )}

              <Text style={styles.modalLabel}>TARGET CATEGORY ARCHIVE</Text>
              <View style={styles.chipRow}>
                {CATEGORIES.map((c) => (
                  <TouchableOpacity
                    key={c}
                    activeOpacity={0.8}
                    style={[
                      styles.catChip,
                      chosenCategory === c && styles.catChipActive,
                    ]}
                    onPress={() => {
                      SystemHaptics.tap();
                      setChosenCategory(c);
                    }}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        chosenCategory === c && styles.catChipTextActive,
                      ]}
                    >
                      {c.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalLabel}>
                METRIC CAPTION / MILESTONE NOTE (OPTIONAL)
              </Text>
              <TextInput
                style={styles.modalInput}
                value={photoCaption}
                onChangeText={setPhotoCaption}
                placeholder="e.g. Day 30 Physique Checkpoint (68.5 kg)"
                placeholderTextColor={SYSTEM_COLORS.textMuted}
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.modalCancelBtn}
                  onPress={() => {
                    SystemHaptics.tap();
                    setImportModalVisible(false);
                    setPendingAsset(null);
                  }}
                >
                  <Text style={styles.modalCancelText}>DISCARD</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.modalConfirmBtn}
                  onPress={handleConfirmImport}
                >
                  <Text style={styles.modalConfirmText}>
                    SECURE TO PRIVATE STORAGE
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Full Photo Modal */}
      <Modal
        visible={Boolean(selectedPhotoModal)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPhotoModal(null)}
      >
        <View style={styles.fullModalBackdrop}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.fullCloseBtn, { top: Math.max(insets.top, 14) }]}
            onPress={() => {
              SystemHaptics.tap();
              setSelectedPhotoModal(null);
            }}
          >
            <Text style={styles.fullCloseText}>[ CLOSE VIEW ]</Text>
          </TouchableOpacity>

          {selectedPhotoModal && (
            <View style={styles.fullContainer}>
              <View style={styles.fullImageFrame}>
                <Image
                  source={{ uri: selectedPhotoModal.thumbnailUri || selectedPhotoModal.localUri }}
                  style={styles.fullImage}
                  fadeDuration={0}
                  resizeMode="contain"
                />
                <View style={styles.cardReticleTL} />
                <View style={styles.cardReticleTR} />
                <View style={styles.cardReticleBL} />
                <View style={styles.cardReticleBR} />
              </View>

              <View style={styles.fullMetaBox}>
                <View style={styles.fullBadgeRow}>
                  <ShimmerBadge
                    text={selectedPhotoModal.category.toUpperCase()}
                    rank="C"
                    color="#42BFFF"
                    size="md"
                    variant="holo"
                  />
                  <ShimmerBadge
                    text={`DAY ${calculateDaysSinceBaseline(selectedPhotoModal.capturedAt)}`}
                    rank="S"
                    color="#F5C66A"
                    size="md"
                    variant="solid"
                  />
                </View>
                <Text style={styles.fullTitle}>
                  TIMESTAMP: {selectedPhotoModal.capturedAt.slice(0, 10)}
                </Text>
                {selectedPhotoModal.caption ? (
                  <Text style={styles.fullCaption}>
                    {selectedPhotoModal.caption}
                  </Text>
                ) : null}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                  <DeleteActionButton
                    itemName={selectedPhotoModal.caption || selectedPhotoModal.category}
                    confirmTitle="Delete Photo"
                    confirmMessage="Permanently delete this transformation photograph from your private archive?"
                    onConfirm={() => {
                      const idToDelete = selectedPhotoModal.id;
                      try {
                        deletePhoto(idToDelete);
                        setSelectedPhotoModal(null);
                      } catch (err: any) {
                        Alert.alert('DELETE ERROR', err?.message || 'Unable to delete photo.');
                      }
                    }}
                  />
                </View>
              </View>
            </View>
          )}
        </View>
      </Modal>
    </CyberneticGridBackground>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SYSTEM_COLORS.backgroundPrimary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.xxl + 24,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.5,
  },
  headerCardContainer: {
    marginBottom: SYSTEM_SPACING.md,
  },
  chronicleInner: {
    padding: SYSTEM_SPACING.sm,
  },
  chronicleTitleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  chronicleTitleCol: {
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  chronicleSubtag: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  chronicleHeading: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
  },
  chronicleSpecs: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: SYSTEM_SPACING.md,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    minWidth: 130,
    backgroundColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F5C66A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 3,
  },
  primaryBtnText: {
    color: '#070B14',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  secondaryBtn: {
    flex: 1,
    minWidth: 130,
    borderWidth: 1.5,
    borderColor: '#F5C66A',
    backgroundColor: 'rgba(245, 198, 106, 0.1)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  auxBtn: {
    flex: 1,
    minWidth: 130,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.35)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  auxBtnText: {
    color: '#42BFFF',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  filterSection: {
    marginBottom: SYSTEM_SPACING.md,
  },
  filterSectionLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterChip: {
    backgroundColor: '#0A0F1E',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 6,
    marginBottom: 6,
  },
  filterChipActive: {
    borderColor: '#F5C66A',
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    shadowColor: '#F5C66A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  filterText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#F5C66A',
    fontWeight: '800',
  },
  gridHeaderRow: {
    marginBottom: SYSTEM_SPACING.sm,
  },
  gridSectionTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  gridSectionSubtitle: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  emptyBox: {
    position: 'relative',
    backgroundColor: 'rgba(10, 16, 30, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.lg,
    alignItems: 'center',
  },
  emptyReticleTL: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#F5C66A',
  },
  emptyReticleBR: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 8,
    height: 8,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#F5C66A',
  },
  emptyTitle: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1,
    marginBottom: 6,
  },
  emptyNotice: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
    textAlign: 'center',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  photoCard: {
    width: '48.5%',
    backgroundColor: 'rgba(10, 16, 30, 0.85)',
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.3)',
    overflow: 'hidden',
    marginBottom: SYSTEM_SPACING.md,
    position: 'relative',
    shadowColor: '#42BFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cardReticleTL: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 6,
    height: 6,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: '#42BFFF',
    zIndex: 5,
  },
  cardReticleTR: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 6,
    height: 6,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: '#42BFFF',
    zIndex: 5,
  },
  cardReticleBL: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    width: 6,
    height: 6,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: '#42BFFF',
    zIndex: 5,
  },
  cardReticleBR: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 6,
    height: 6,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: '#42BFFF',
    zIndex: 5,
  },
  thumbnailContainer: {
    position: 'relative',
    width: '100%',
    height: 140,
    backgroundColor: '#050811',
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  scanlineOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-around',
    opacity: 0.25,
  },
  scanlineBar: {
    height: 1,
    backgroundColor: 'rgba(66, 191, 255, 0.8)',
    width: '100%',
  },
  hudCrosshairBox: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 16,
    height: 16,
    transform: [{ translateX: -8 }, { translateY: -8 }],
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.45,
  },
  hudCrosshairH: {
    position: 'absolute',
    width: 14,
    height: 1,
    backgroundColor: '#42BFFF',
  },
  hudCrosshairV: {
    position: 'absolute',
    height: 14,
    width: 1,
    backgroundColor: '#42BFFF',
  },
  photoMeta: {
    padding: SYSTEM_SPACING.sm,
    backgroundColor: 'rgba(8, 13, 24, 0.95)',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  photoDate: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  photoCaption: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 4,
  },
  photoEmptyCaption: {
    color: 'rgba(100, 116, 139, 0.7)',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    marginTop: 4,
  },
  bottomSpacer: {
    height: 40,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.94)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalCard: {
    position: 'relative',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.lg,
    borderWidth: 1.5,
    borderColor: '#F5C66A',
    padding: SYSTEM_SPACING.lg,
    maxHeight: '88%',
    shadowColor: '#F5C66A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  modalReticleTL: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#F5C66A',
  },
  modalReticleTR: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#F5C66A',
  },
  modalReticleBL: {
    position: 'absolute',
    bottom: -1,
    left: -1,
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#F5C66A',
  },
  modalReticleBR: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#F5C66A',
  },
  modalTitle: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    marginBottom: SYSTEM_SPACING.md,
    textAlign: 'center',
    letterSpacing: 1.2,
  },
  previewImageWrapper: {
    position: 'relative',
    width: '100%',
    height: 180,
    borderRadius: SYSTEM_RADII.md,
    overflow: 'hidden',
    backgroundColor: '#050811',
    marginBottom: SYSTEM_SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.3)',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewScanlines: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-around',
    opacity: 0.2,
  },
  modalLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
    marginTop: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 4,
  },
  catChip: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginRight: 6,
    marginBottom: 6,
  },
  catChipActive: {
    borderColor: '#F5C66A',
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
  },
  catChipText: {
    color: SYSTEM_COLORS.textSecondary,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '600',
  },
  catChipTextActive: {
    color: '#F5C66A',
    fontWeight: '800',
  },
  modalInput: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderGlow,
    borderRadius: SYSTEM_RADII.sm,
    color: SYSTEM_COLORS.textMain,
    paddingHorizontal: SYSTEM_SPACING.sm,
    paddingVertical: 8,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
  },
  modalBtnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
    marginTop: SYSTEM_SPACING.lg,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    marginRight: 6,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    borderRadius: SYSTEM_RADII.sm,
  },
  modalCancelText: {
    color: SYSTEM_COLORS.textMuted,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
  },
  modalConfirmBtn: {
    flex: 1.6,
    backgroundColor: '#F5C66A',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 10,
    alignItems: 'center',
    marginLeft: 6,
  },
  modalConfirmText: {
    color: '#070B14',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  fullModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullCloseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  fullCloseText: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    letterSpacing: 1.2,
  },
  fullContainer: {
    width: '90%',
    height: '75%',
    alignItems: 'center',
  },
  fullImageFrame: {
    position: 'relative',
    width: '100%',
    height: '80%',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.4)',
    borderRadius: SYSTEM_RADII.md,
    overflow: 'hidden',
    backgroundColor: '#050811',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  fullMetaBox: {
    marginTop: SYSTEM_SPACING.md,
    alignItems: 'center',
  },
  fullBadgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  fullTitle: {
    color: SYSTEM_COLORS.textMain,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.bold,
    letterSpacing: 0.8,
  },
  fullCaption: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.xs,
    marginTop: 4,
    textAlign: 'center',
  },
});
