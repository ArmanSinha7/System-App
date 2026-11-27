import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SYSTEM_COLORS, SYSTEM_RADII, SYSTEM_TYPOGRAPHY } from '../../theme/tokens.ts';
import { RoadmapTopicItem } from '../../types/roadmap10Stages.ts';
import { DeleteActionButton } from '../common/DeleteActionButton.tsx';

export interface RoadmapTopicDetailModalProps {
  topic: RoadmapTopicItem | null;
  onClose: () => void;
  onToggle: (topicId: string) => void;
  onSaveNotes: (topicId: string, notes: string, evidenceUrl: string) => void;
  onDelete?: (topicId: string) => void;
  onCreateQuest?: (topic: RoadmapTopicItem) => void;
}

const DETAIL_IMPORTANCE_STYLES = StyleSheet.create({
  MajorProject: { backgroundColor: 'rgba(239, 68, 68, 0.2)', borderColor: '#EF4444' },
  MajorPractical: { backgroundColor: 'rgba(245, 158, 11, 0.2)', borderColor: '#F59E0B' },
  Complex: { backgroundColor: 'rgba(168, 85, 247, 0.2)', borderColor: '#A855F7' },
  Important: { backgroundColor: 'rgba(56, 189, 248, 0.2)', borderColor: '#38BDF8' },
  Default: { backgroundColor: 'rgba(148, 163, 184, 0.2)', borderColor: '#94A3B8' },
});

function getImportanceStyle(importance: string) {
  return DETAIL_IMPORTANCE_STYLES[importance as keyof typeof DETAIL_IMPORTANCE_STYLES] ?? DETAIL_IMPORTANCE_STYLES.Default;
}

export const RoadmapTopicDetailModal = React.memo(
  function RoadmapTopicDetailModal({
    topic,
    onClose,
    onToggle,
    onSaveNotes,
    onDelete,
    onCreateQuest,
  }: RoadmapTopicDetailModalProps) {
    const [notesInput, setNotesInput] = React.useState('');
    const [evidenceInput, setEvidenceInput] = React.useState('');
    const questTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    React.useEffect(() => {
      return () => {
        if (questTimerRef.current) clearTimeout(questTimerRef.current);
      };
    }, []);

    React.useEffect(() => {
      if (topic) {
        setNotesInput(topic.personalNotes || '');
        setEvidenceInput(topic.evidenceUrl || '');
      }
    }, [topic]);

    if (!topic) return null;

    const handleSave = () => {
      onSaveNotes(topic.id, notesInput, evidenceInput);
    };

    return (
      <Modal
        visible={!!topic}
        animationType="slide"
        transparent={true}
        onRequestClose={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View style={styles.modalMetaRow}>
                  <Text style={styles.modalCategoryBadge}>
                    {topic.categoryName || topic.categoryId}
                  </Text>
                  <View style={[styles.importanceBadge, getImportanceStyle(topic.importance)]}>
                    <Text style={styles.importanceText}>{topic.importance.toUpperCase()}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.modalCloseBtn} onPress={onClose}>
                  <Text style={styles.modalCloseText}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.modalTopicTitle}>{topic.title}</Text>
              <Text style={styles.modalTopicDesc}>{topic.description}</Text>

              {/* Why it matters */}
              <View style={styles.whyMattersBox}>
                <Text style={styles.whyMattersTitle}>WHY THIS MATTERS IN PRODUCTION:</Text>
                <Text style={styles.whyMattersText}>{topic.whyItMatters}</Text>
              </View>

              {/* Core Concepts */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>KEY CONCEPTS TO INTERNALIZE:</Text>
                {topic.concepts.map((c: string, i: number) => (
                  <Text key={i} style={styles.modalBullet}>⚡ {c}</Text>
                ))}
              </View>

              {/* Practical Exercises */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>PRACTICAL ENGINEERING ASSIGNMENTS:</Text>
                {topic.practicalAssignments.map((a: string, i: number) => (
                  <Text key={i} style={styles.modalBullet}>🛠️ {a}</Text>
                ))}
              </View>

              {/* Tools & Libraries */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>LIBRARIES & TOOLS:</Text>
                <View style={styles.toolChipRow}>
                  {topic.librariesAndTools.map((tool: string, idx: number) => (
                    <View key={idx} style={styles.toolChip}>
                      <Text style={styles.toolChipText}>{tool}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Personal Notes Input */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>CODEX NOTES & LEARNING LOG:</Text>
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="Document your personal derivations, implementation notes, or key learnings..."
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  multiline
                  numberOfLines={4}
                  value={notesInput}
                  onChangeText={setNotesInput}
                />
              </View>

              {/* Evidence URL Input */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>EVIDENCE / GITHUB REPO URL:</Text>
                <TextInput
                  style={[styles.modalTextInput, { height: 44 }]}
                  placeholder="https://github.com/username/project-repo"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  value={evidenceInput}
                  onChangeText={setEvidenceInput}
                />
                <TouchableOpacity style={styles.saveNotesBtn} onPress={handleSave}>
                  <Text style={styles.saveNotesBtnText}>COMMIT NOTES & EVIDENCE</Text>
                </TouchableOpacity>
              </View>

              {/* Completion Toggle Button */}
              <TouchableOpacity
                style={[
                  styles.modalCompleteBtn,
                  topic.isCompleted && styles.modalCompleteBtnActive,
                ]}
                onPress={() => onToggle(topic.id)}
              >
                <Text style={styles.modalCompleteBtnText}>
                  {topic.isCompleted
                    ? '✓ TOPIC COMPLETED (TAP TO REVERT)'
                    : `MARK COMPLETED (+${topic.xpReward} XP)`}
                </Text>
              </TouchableOpacity>

              {(onCreateQuest || onDelete) && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10, alignItems: 'center' }}>
                  {onCreateQuest && (
                    <TouchableOpacity
                      style={{
                        flexGrow: 1,
                        minWidth: 150,
                        minHeight: 40,
                        paddingVertical: 11,
                        paddingHorizontal: 10,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: 'rgba(66, 191, 255, 0.5)',
                        backgroundColor: 'rgba(66, 191, 255, 0.14)',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onPress={() => {
                        onClose();
                        if (questTimerRef.current) clearTimeout(questTimerRef.current);
                        questTimerRef.current = setTimeout(() => onCreateQuest(topic), 250);
                      }}
                    >
                      <Text style={{ color: '#42BFFF', fontSize: 11, fontWeight: '800' }}>
                        ⚔️ + CREATE QUEST
                      </Text>
                    </TouchableOpacity>
                  )}
                  {onDelete && (
                    <DeleteActionButton
                      itemName={topic.title}
                      confirmTitle="Delete Topic"
                      confirmMessage={`Permanently delete "${topic.title}" from the Stage Roadmap?`}
                      onConfirm={() => {
                        onClose();
                        onDelete(topic.id);
                      }}
                    />
                  )}
                </View>
              )}
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    maxHeight: '85%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
  },
  modalMetaRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  modalCategoryBadge: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    color: '#38BDF8',
    fontWeight: '800',
    flexShrink: 1,
  },
  importanceBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  importanceText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 8,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  modalCloseBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalTopicTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  modalTopicDesc: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 14,
  },
  whyMattersBox: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#38BDF8',
    marginBottom: 14,
  },
  whyMattersTitle: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    color: '#38BDF8',
    marginBottom: 4,
  },
  whyMattersText: {
    fontSize: 11,
    color: '#E2E8F0',
    lineHeight: 16,
  },
  modalSection: {
    marginBottom: 14,
  },
  modalSectionTitle: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    color: '#A855F7',
    marginBottom: 6,
  },
  modalBullet: {
    fontSize: 11,
    color: '#CBD5E1',
    lineHeight: 18,
    marginBottom: 4,
  },
  toolChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  toolChip: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderColor: 'rgba(56, 189, 248, 0.3)',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  toolChipText: {
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    color: '#7DD3FC',
  },
  modalTextInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    color: '#F8FAFC',
    padding: 10,
    fontSize: 11,
    textAlignVertical: 'top',
    marginBottom: 8,
  },
  saveNotesBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    borderColor: '#38BDF8',
    borderWidth: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  saveNotesBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 10,
    fontWeight: '800',
    color: '#38BDF8',
  },
  modalCompleteBtn: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    borderColor: '#22C55E',
    borderWidth: 1.5,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  modalCompleteBtnActive: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: '#EF4444',
  },
  modalCompleteBtnText: {
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 12,
    fontWeight: '900',
    color: '#F8FAFC',
  },
});
