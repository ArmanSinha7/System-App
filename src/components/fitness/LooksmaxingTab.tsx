import * as React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { HologramCard } from '../HologramCard.tsx';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_SPACING } from '../../theme/tokens.ts';
import { SystemHaptics } from '../../services/haptics/index.ts';
import type {
  SkincareProductRecord,
  SkincareProfileRecord,
} from '../../database/repositories/fitnessLooksmaxingRepository.ts';
import type { QuickQuestPrefill } from '../common/QuickQuestModal.tsx';

export interface LooksmaxingTabProps {
  skincareProfile: SkincareProfileRecord | null;
  skincareProducts: SkincareProductRecord[];
  onCheckInRoutine: (phase: 'am' | 'pm' | 'sunscreen') => void;
  onAddProduct: (params: {
    productName: string;
    category: string;
    brand?: string;
    keyIngredients?: string[];
    routinePhase: 'am' | 'pm' | 'both' | 'weekly';
  }) => SkincareProductRecord;
  onDeleteProduct: (id: string) => void;
  onOpenQuickQuest: (prefill?: QuickQuestPrefill) => void;
}

export const LooksmaxingTab = React.memo(function LooksmaxingTab({
  skincareProfile,
  skincareProducts,
  onCheckInRoutine,
  onAddProduct,
  onDeleteProduct,
  onOpenQuickQuest,
}: LooksmaxingTabProps) {
  const [productModalOpen, setProductModalOpen] = React.useState(false);
  const [prodName, setProdName] = React.useState('');
  const [prodBrand, setProdBrand] = React.useState('');
  const [prodCat, setProdCat] = React.useState('Serum / Active');
  const [prodPhase, setProdPhase] = React.useState<'am' | 'pm' | 'both' | 'weekly'>('both');
  const [prodIngredients, setProdIngredients] = React.useState('');

  const handleSaveProduct = () => {
    if (!prodName.trim()) {
      Alert.alert('Validation Error', 'Enter a product name.');
      return;
    }
    try {
      onAddProduct({
        productName: prodName.trim(),
        category: prodCat.trim() || 'Treatment',
        brand: prodBrand.trim() || undefined,
        keyIngredients: prodIngredients
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        routinePhase: prodPhase,
      });
      setProdName('');
      setProdBrand('');
      setProdIngredients('');
      setProductModalOpen(false);
    } catch (err: any) {
      Alert.alert('SYSTEM NOTICE', err?.message || 'Unable to add skincare product.');
    }
  };

  return (
    <View style={styles.tabContent}>
      <HologramCard
        title="SKINCARE REGIMEN CHECKLIST"
        subtitle="Circadian AM/PM barrier protection and treatment cadence"
        badgeText="DERMATOLOGY"
        accentColor="#F43F5E"
      >
        <View style={styles.routineCheckRow}>
          <TouchableOpacity
            style={[
              styles.routineCheckBtn,
              skincareProfile?.amRoutineCompletedToday && styles.routineCheckDone,
            ]}
            onPress={() => {
              onCheckInRoutine('am');
              SystemHaptics.levelUp();
              Alert.alert('AM ROUTINE CHECK-IN', 'Morning cleansing, hydration & SPF 30+ verified.');
            }}
          >
            <Text style={styles.routineCheckBtnText}>
              {skincareProfile?.amRoutineCompletedToday ? '✓ AM VERIFIED' : '☀️ AM ROUTINE'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.routineCheckBtn,
              skincareProfile?.pmRoutineCompletedToday && styles.routineCheckDone,
            ]}
            onPress={() => {
              onCheckInRoutine('pm');
              SystemHaptics.levelUp();
              Alert.alert('PM ROUTINE CHECK-IN', 'Evening double cleanse & barrier moisturizer verified.');
            }}
          >
            <Text style={styles.routineCheckBtnText}>
              {skincareProfile?.pmRoutineCompletedToday ? '✓ PM VERIFIED' : '🌙 PM ROUTINE'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.routineCheckRow, { marginTop: 8 }]}>
          <TouchableOpacity
            style={[
              styles.routineCheckBtn,
              skincareProfile?.sunscreenAppliedToday && styles.routineCheckDone,
            ]}
            onPress={() => {
              onCheckInRoutine('sunscreen');
              SystemHaptics.levelUp();
              Alert.alert('SPF 50+ CHECK-IN', 'Photoprotection logged (+10 Vitality XP once daily).');
            }}
          >
            <Text style={styles.routineCheckBtnText}>
              {skincareProfile?.sunscreenAppliedToday ? '✓ SPF APPLIED' : '🛡️ SPF 50+ CHECK'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.questBtn}
            onPress={() =>
              onOpenQuickQuest({
                title: 'Zero-Miss AM/PM Skincare & Grooming',
                description: 'Execute cleanser, active serum, moisturizer, and broad-spectrum SPF.',
                branch: 'VIT',
                category: 'Health and fitness',
                sourceLabel: 'Looksmaxing Lab',
              })
            }
          >
            <Text style={styles.questBtnText}>⚔️ + QUEST</Text>
          </TouchableOpacity>
        </View>
      </HologramCard>

      <HologramCard
        title="PERSONAL SKINCARE SHELF"
        subtitle="Track active formulations, phases & discard depleted items"
        badgeText={`${skincareProducts.length} PRODUCTS`}
        accentColor="#A78BFA"
      >
        <TouchableOpacity
          onPress={() => setProductModalOpen(true)}
          style={styles.addProdBtn}
        >
          <Text style={styles.addProdBtnText}>+ ADD SKINCARE PRODUCT</Text>
        </TouchableOpacity>

        {skincareProducts.length === 0 ? (
          <Text style={{ color: '#64748B', fontSize: 11 }}>
            No products added yet. Tap above to add your cleanser, moisturizer, retinoid, or SPF.
          </Text>
        ) : (
          skincareProducts.map((p) => (
            <View key={p.id} style={styles.prodRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.prodTitle}>
                  {p.productName} {p.brand ? `(${p.brand})` : ''}
                </Text>
                <Text style={styles.prodSub}>
                  {p.category} • PHASE: {p.routinePhase.toUpperCase()}
                  {p.keyIngredients.length > 0 ? ` • ${p.keyIngredients.join(', ')}` : ''}
                </Text>
              </View>
              <DeleteActionButton
                compact
                itemName={p.productName}
                confirmTitle="Remove Product"
                onConfirm={() => onDeleteProduct(p.id)}
              />
            </View>
          ))
        )}
      </HologramCard>

      <HologramCard
        title="ANATOMICAL FACIAL AESTHETICS GUIDE"
        subtitle="Clinical maxillofacial science & dermal barrier principles"
        badgeText="EVIDENCE-BASED"
        accentColor="#42BFFF"
      >
        <Text style={styles.guideText}>
          Adult craniofacial sutures fuse cleanly by late adolescence. Focus strictly on interventions with real physiological efficacy:
        </Text>
        <Text style={styles.guideBullet}>• Body Fat Percentage: Systemic lean mass reduces submental & buccal fullness naturally.</Text>
        <Text style={styles.guideBullet}>• Cervical Spine Posture: Deep neck flexor strength eliminates forward-head laxity.</Text>
        <Text style={styles.guideBullet}>• Hydration & Electrolytes: Sodium/potassium equilibrium curbs transient facial bloating.</Text>
        <Text style={styles.guideBullet}>• Dermatological Protection: Daily SPF 30–50+ prevents UV elastosis and pigment spots.</Text>
      </HologramCard>

      <Modal visible={productModalOpen} transparent animationType="fade" onRequestClose={() => setProductModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={{ color: '#A78BFA', fontSize: 10, fontWeight: '800' }}>SKINCARE INVENTORY</Text>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '900', marginBottom: 10 }}>ADD PRODUCT</Text>

              <TextInput
                style={styles.modalInput}
                placeholder="Product Name (e.g., Niacinamide 5% Serum)"
                placeholderTextColor="#64748B"
                value={prodName}
                onChangeText={setProdName}
              />
              <TextInput
                style={[styles.modalInput, { marginTop: 8 }]}
                placeholder="Brand (optional)"
                placeholderTextColor="#64748B"
                value={prodBrand}
                onChangeText={setProdBrand}
              />
              <TextInput
                style={[styles.modalInput, { marginTop: 8 }]}
                placeholder="Category (Cleanser / Sunscreen / Retinoid)"
                placeholderTextColor="#64748B"
                value={prodCat}
                onChangeText={setProdCat}
              />
              <TextInput
                style={[styles.modalInput, { marginTop: 8 }]}
                placeholder="Key Actives (comma-separated)"
                placeholderTextColor="#64748B"
                value={prodIngredients}
                onChangeText={setProdIngredients}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                {(['am', 'pm', 'both', 'weekly'] as const).map((ph) => (
                  <TouchableOpacity
                    key={ph}
                    onPress={() => setProdPhase(ph)}
                    style={[styles.phasePill, prodPhase === ph && styles.phasePillActive]}
                  >
                    <Text style={[styles.phaseText, prodPhase === ph && { color: '#FFF' }]}>{ph.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              <TouchableOpacity
                onPress={() => setProductModalOpen(false)}
                style={{
                  flexGrow: 1,
                  minWidth: 105,
                  minHeight: 40,
                  padding: 11,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(148,163,184,0.35)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#94A3B8', fontWeight: '800' }}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveProduct}
                style={{
                  flexGrow: 2,
                  minWidth: 145,
                  minHeight: 40,
                  padding: 11,
                  borderRadius: 8,
                  backgroundColor: '#A78BFA',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#050911', fontWeight: '900' }}>+ ADD PRODUCT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  tabContent: { gap: SYSTEM_SPACING.md },
  routineCheckRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  routineCheckBtn: {
    flexGrow: 1,
    minWidth: 130,
    minHeight: 40,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(244,63,94,0.45)',
    backgroundColor: 'rgba(244,63,94,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  routineCheckDone: { borderColor: '#34D399', backgroundColor: 'rgba(52,211,153,0.18)' },
  routineCheckBtnText: { color: '#F8FAFC', fontSize: 10, fontWeight: '900' },
  questBtn: {
    flexGrow: 1,
    minWidth: 115,
    minHeight: 40,
    borderWidth: 1,
    borderColor: '#42BFFF',
    backgroundColor: 'rgba(66,191,255,0.14)',
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questBtnText: { color: '#42BFFF', fontSize: 10, fontWeight: '900' },
  addProdBtn: {
    marginBottom: 10,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A78BFA',
    backgroundColor: 'rgba(167,139,250,0.14)',
    alignItems: 'center',
  },
  addProdBtnText: { color: '#A78BFA', fontSize: 11, fontWeight: '900' },
  prodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.12)',
    gap: 8,
  },
  prodTitle: { color: '#F8FAFC', fontSize: 12, fontWeight: '800' },
  prodSub: { color: '#94A3B8', fontSize: 10, marginTop: 2 },
  guideText: { color: '#CBD5E1', fontSize: 12, lineHeight: 18, marginBottom: 8 },
  guideBullet: { color: '#94A3B8', fontSize: 11, lineHeight: 17, marginBottom: 4 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(4,8,16,0.88)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: '#0D1526', borderRadius: 14, borderWidth: 1.5, borderColor: '#A78BFA', padding: 16, maxHeight: '88%' },
  modalInput: {
    backgroundColor: '#070B14',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.35)',
    color: '#FFF',
    padding: 10,
  },
  phasePill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.28)',
    alignItems: 'center',
    backgroundColor: '#070B14',
  },
  phasePillActive: { borderColor: '#A78BFA', backgroundColor: 'rgba(167,139,250,0.2)' },
  phaseText: { color: '#94A3B8', fontSize: 10, fontWeight: '800' },
});
