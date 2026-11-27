import * as React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Animated,
  Alert,
  ImageBackground,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MotivationalContextBanner } from '../../src/components/common/MotivationalContextBanner.tsx';
import { DeleteActionButton } from '../../src/components/common/DeleteActionButton.tsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  SYSTEM_COLORS,
  SYSTEM_RADII,
  SYSTEM_SPACING,
  SYSTEM_TYPOGRAPHY,
} from '../../src/theme/tokens.ts';
import { useSystemState } from '../../src/hooks/useSystemState.ts';
import { SystemHaptics } from '../../src/services/haptics/index.ts';
import {
  CyberneticGridBackground,
  PulsingGlowBorder,
  ShimmerBadge,
  SoundwaveVisualizer,
} from '../../src/components/effects/index.ts';
import type { CodexCategory, CodexEntry } from '../../src/types/domain.ts';

const CATEGORIES: Array<{ key: CodexCategory | 'ALL'; label: string; glyph: string }> = [
  { key: 'ALL', label: 'ALL', glyph: '❖' },
  { key: 'notes', label: 'NOTES', glyph: '📝' },
  { key: 'concepts', label: 'CONCEPTS', glyph: '🧠' },
  { key: 'formulas', label: 'FORMULAS', glyph: '📐' },
  { key: 'snippets', label: 'SNIPPETS', glyph: '💻' },
  { key: 'research', label: 'RESEARCH', glyph: '🔬' },
  { key: 'mistakes', label: 'MISTAKES', glyph: '⚠️' },
  { key: 'flashcards', label: 'FLASHCARDS', glyph: '⚡' },
  { key: 'questions', label: 'QUESTIONS', glyph: '❓' },
];

const CATEGORY_COLORS: Record<CodexCategory, { border: string; bg: string; text: string }> = {
  concepts: { border: '#42BFFF', bg: 'rgba(66, 191, 255, 0.15)', text: '#42BFFF' },
  formulas: { border: '#778CFF', bg: 'rgba(119, 140, 255, 0.15)', text: '#778CFF' },
  snippets: { border: '#34D399', bg: 'rgba(52, 211, 153, 0.15)', text: '#34D399' },
  research: { border: '#F5C66A', bg: 'rgba(245, 198, 106, 0.15)', text: '#F5C66A' },
  mistakes: { border: '#F87171', bg: 'rgba(248, 113, 113, 0.15)', text: '#F87171' },
  flashcards: { border: '#A78BFA', bg: 'rgba(167, 139, 250, 0.15)', text: '#A78BFA' },
  notes: { border: '#94A3B8', bg: 'rgba(148, 163, 184, 0.15)', text: '#CBD5E1' },
  questions: { border: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)', text: '#38BDF8' },
};

function isCardDue(card: CodexEntry): boolean {
  if (!card.nextReviewDate) return true;
  const today = new Date().toISOString().substring(0, 10);
  return card.nextReviewDate <= today;
}

export default function CodexScreen() {
  const insets = useSafeAreaInsets();
  const {
    state,
    createCodexEntry,
    toggleCodexFavorite,
    recordSpacedReview,
    deleteCodexEntry,
    openQuickQuestModal,
  } = useSystemState();

  // Filter and Search States
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<CodexCategory | 'ALL'>('ALL');
  const [favoritesOnly, setFavoritesOnly] = React.useState(false);
  const [dueOnly, setDueOnly] = React.useState(false);

  // Create Entry Modal State
  const [createModalVisible, setCreateModalVisible] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] = React.useState<CodexCategory>('concepts');
  const [newSubject, setNewSubject] = React.useState('');
  const [newSummary, setNewSummary] = React.useState('');
  const [newContent, setNewContent] = React.useState('');
  const [newCodeLanguage, setNewCodeLanguage] = React.useState('');
  const [newTags, setNewTags] = React.useState('');
  const [newFlashcardPrompt, setNewFlashcardPrompt] = React.useState('');
  const [newFlashcardAnswer, setNewFlashcardAnswer] = React.useState('');

  // Spaced Repetition Study Modal State
  const [studyModalVisible, setStudyModalVisible] = React.useState(false);
  const [studyDeck, setStudyDeck] = React.useState<CodexEntry[]>([]);
  const [studyIndex, setStudyIndex] = React.useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = React.useState(false);
  const [sessionFinished, setSessionFinished] = React.useState(false);
  const [reviewStats, setReviewStats] = React.useState<{ ratedCount: number; avgRating: number }>({
    ratedCount: 0,
    avgRating: 0,
  });

  const cardFlipAnim = React.useRef(new Animated.Value(1)).current;

  const codexEntries = state?.codexEntries ?? [];

  // Filter entries
  const filteredEntries = React.useMemo(() => {
    return codexEntries.filter((entry) => {
      // Category filter
      if (selectedCategory !== 'ALL' && entry.category !== selectedCategory) {
        return false;
      }
      // Favorites filter
      if (favoritesOnly && !entry.isFavorite) {
        return false;
      }
      // Due filter
      if (dueOnly && !isCardDue(entry)) {
        return false;
      }
      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = entry.title.toLowerCase().includes(query);
        const matchSubject = entry.subject.toLowerCase().includes(query);
        const matchContent = entry.content.toLowerCase().includes(query);
        const matchSummary = entry.summary ? entry.summary.toLowerCase().includes(query) : false;
        const matchTags = entry.tags.some((t) => t.toLowerCase().includes(query));
        return matchTitle || matchSubject || matchContent || matchSummary || matchTags;
      }
      return true;
    });
  }, [codexEntries, selectedCategory, favoritesOnly, dueOnly, searchQuery]);

  // Compute summary stats & per-category counts in a single pass
  const { dueCount, favoritesCount, categoryCounts } = React.useMemo(() => {
    let due = 0;
    let fav = 0;
    const catMap: Record<string, number> = {};
    for (const e of codexEntries) {
      if (isCardDue(e)) due++;
      if (e.isFavorite) fav++;
      catMap[e.category] = (catMap[e.category] || 0) + 1;
    }
    return { dueCount: due, favoritesCount: fav, categoryCounts: catMap };
  }, [codexEntries]);

  // Toggle Favorite
  const handleToggleFavorite = (id: string) => {
    try {
      SystemHaptics.tap();
      toggleCodexFavorite(id);
    } catch (err: any) {
      Alert.alert('ARCHIVE ERROR', err?.message || 'Unable to update bookmark.');
    }
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    SystemHaptics.tap();
    setNewTitle('');
    setNewCategory('concepts');
    setNewSubject('');
    setNewSummary('');
    setNewContent('');
    setNewCodeLanguage('');
    setNewTags('');
    setNewFlashcardPrompt('');
    setNewFlashcardAnswer('');
    setCreateModalVisible(true);
  };

  // Submit Create Entry
  const handleSaveEntry = () => {
    if (!newTitle.trim()) {
      Alert.alert('TITLE REQUIRED', 'Enter an archival theorem title for this codex entry.');
      return;
    }
    if (!newSubject.trim()) {
      Alert.alert('SUBJECT REQUIRED', 'Define the domain subject (e.g. Algorithms, Metabolism, Architecture).');
      return;
    }
    if (!newContent.trim()) {
      Alert.alert('CONTENT REQUIRED', 'Provide the core theory, proof, code, or documentation.');
      return;
    }

    try {
      SystemHaptics.questComplete();
      const parsedTags = newTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      createCodexEntry({
        title: newTitle.trim(),
        category: newCategory,
        subject: newSubject.trim(),
        content: newContent.trim(),
        summary: newSummary.trim() || undefined,
        codeLanguage: newCodeLanguage.trim() || undefined,
        tags: parsedTags,
        flashcardPrompt: newFlashcardPrompt.trim() || newTitle.trim(),
        flashcardAnswer: newFlashcardAnswer.trim() || newSummary.trim() || newContent.trim(),
      });

      setCreateModalVisible(false);
      Alert.alert('CODEX RECORD COMMITTED', 'First-principles memory node successfully locked into SQLite vault.');
    } catch (err: any) {
      Alert.alert('ARCHIVE ERROR', err.message || 'Failed to commit codex entry.');
    }
  };

  // Launch Spaced Repetition Study Session
  const handleStartReviewSession = (specificDeck?: CodexEntry[]) => {
    SystemHaptics.tap();
    const deck = specificDeck || (dueCount > 0 ? codexEntries.filter(isCardDue) : codexEntries);

    if (deck.length === 0) {
      Alert.alert(
        'ARCHIVE EMPTY',
        'No codex entries found for spaced repetition review. Create entries first to activate recall.'
      );
      return;
    }

    setStudyDeck(deck);
    setStudyIndex(0);
    setIsAnswerRevealed(false);
    setSessionFinished(false);
    setReviewStats({ ratedCount: 0, avgRating: 0 });
    setStudyModalVisible(true);
  };

  // Reveal Answer in Study Session
  const handleRevealCardAnswer = () => {
    SystemHaptics.tap();
    Animated.sequence([
      Animated.timing(cardFlipAnim, { toValue: 0.35, duration: 120, useNativeDriver: true }),
      Animated.timing(cardFlipAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    setIsAnswerRevealed(true);
  };

  // Grade Recall in Study Session (0 to 5)
  const handleGradeRecall = (rating: 0 | 1 | 2 | 3 | 4 | 5) => {
    const currentCard = studyDeck[studyIndex];
    if (!currentCard) return;

    if (rating >= 4) {
      SystemHaptics.questComplete();
    } else {
      SystemHaptics.tap();
    }

    try {
      recordSpacedReview(currentCard.id, rating);
    } catch (err: any) {
      Alert.alert('ARCHIVE ERROR', err?.message || 'Failed to persist recall grade.');
      return;
    }

    // Update session stats
    setReviewStats((prev) => {
      const newCount = prev.ratedCount + 1;
      const newAvg = (prev.avgRating * prev.ratedCount + rating) / newCount;
      return { ratedCount: newCount, avgRating: newAvg };
    });

    if (studyIndex + 1 < studyDeck.length) {
      setIsAnswerRevealed(false);
      setStudyIndex((i) => i + 1);
    } else {
      setSessionFinished(true);
    }
  };

  const currentStudyCard = studyDeck[studyIndex];

  return (
    <CyberneticGridBackground
      style={styles.screen}
      lineColor="rgba(66, 191, 255, 0.06)"
      animatedGrid={true}
      showCrosshairs={true}
      showCoordinates={true}
    >
      <FlatList
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 8),
            paddingBottom: Math.max(insets.bottom, 24) + 80,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        data={filteredEntries}
        keyExtractor={(entry) => entry.id}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews={true}
        ListHeaderComponent={
          <View>
        {/* Atmospheric Vagabond Mastery Hero Banner */}
        <View style={styles.codexHeroWrapper}>
          <ImageBackground
            source={require('../../assets/images/musashi_vagabond.webp')}
            style={styles.codexHeroBg}
            imageStyle={{ opacity: 0.35, borderRadius: SYSTEM_RADII.md }}
            fadeDuration={0}
            resizeMode="cover"
          >
            <View style={styles.codexHeroOverlay}>
              <View style={styles.codexTagRow}>
                <ShimmerBadge
                  rank="S"
                  text="WAY OF MASTERY"
                  color="#F5C66A"
                  size="sm"
                  variant="solid"
                />
                <Text style={styles.codexPhilosopherTag}>MIYAMOTO MUSASHI // FIRST PRINCIPLES</Text>
              </View>
              <Text style={styles.codexHeroTitle}>DECONSTRUCT ALL PHENOMENA TO TRUTH</Text>
              <Text style={styles.codexHeroQuote}>
                "There is nothing outside of yourself that can ever enable you to get better, stronger, quicker, or smarter. Everything is within. Seek nothing outside yourself."
              </Text>
            </View>
          </ImageBackground>
        </View>

        {/* Cybernetic HUD Header */}
        <View style={styles.headerBox}>
          <PulsingGlowBorder
            color={SYSTEM_COLORS.accentPrimary}
            statusTag="[ ARCHIVAL MEMORY CORE // SM-2 ]"
            pulse={dueCount > 0}
          >
            <View style={styles.headerInner}>
              <View style={styles.headerTitleRow}>
                <View style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                  <Text style={styles.hudSubTitle}>VAULT OF FIRST PRINCIPLES</Text>
                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.hudMainTitle}>
                    KNOWLEDGE CODEX // VAULT OF MASTERY
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.createEntryButton, { borderColor: 'rgba(167,139,250,0.5)', backgroundColor: 'rgba(167,139,250,0.14)' }]}
                    onPress={() => {
                      SystemHaptics.tap();
                      openQuickQuestModal({
                        branch: 'INT',
                        category: 'Academic',
                        sourceLabel: 'Knowledge Codex',
                      });
                    }}
                  >
                    <Text style={[styles.createEntryButtonText, { color: '#A78BFA' }]}>⚔️ +QUEST</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.createEntryButton}
                    onPress={handleOpenCreateModal}
                  >
                    <Text style={styles.createEntryButtonIcon}>＋</Text>
                    <Text style={styles.createEntryButtonText}>CREATE ENTRY</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Stat Counters Telemetry Bar */}
              <View style={styles.statsBar}>
                <View style={styles.statSegment}>
                  <Text style={styles.statLabel}>ARCHIVED</Text>
                  <Text style={styles.statValue}>{codexEntries.length}</Text>
                  <Text style={styles.statUnit}>ENTRIES</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statSegment}>
                  <Text style={styles.statLabel}>DUE FOR REVIEW</Text>
                  <Text
                    style={[
                      styles.statValue,
                      { color: dueCount > 0 ? SYSTEM_COLORS.achievementGold : SYSTEM_COLORS.success },
                    ]}
                  >
                    {dueCount}
                  </Text>
                  <Text style={styles.statUnit}>CARDS</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statSegment}>
                  <Text style={styles.statLabel}>FAVORITES</Text>
                  <Text style={[styles.statValue, { color: SYSTEM_COLORS.achievementGold }]}>
                    {favoritesCount}
                  </Text>
                  <Text style={styles.statUnit}>STARS</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statSegment}>
                  <Text style={styles.statLabel}>KNOWLEDGE</Text>
                  <Text style={[styles.statValue, { color: SYSTEM_COLORS.accentPrimary }]}>
                    {state?.masterAttributes?.knowledgeScore ?? 50}
                  </Text>
                  <Text style={styles.statUnit}>SCORE</Text>
                </View>
              </View>

              {/* Flashcard Review Launcher Banner */}
              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.reviewBanner,
                  dueCount > 0 && styles.reviewBannerActive,
                ]}
                onPress={() => handleStartReviewSession()}
              >
                <View style={styles.reviewBannerContent}>
                  <View style={styles.reviewIconBox}>
                    <Text style={styles.reviewBannerIcon}>⚡</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewBannerTitle}>
                      {dueCount > 0
                        ? `ACTIVE RECALL DUE: ${dueCount} CARDS PENDING`
                        : 'ALL CARDS UP TO DATE // CRAM DRILL AVAILABLE'}
                    </Text>
                    <Text style={styles.reviewBannerSub}>
                      SM-2 SuperMemo algorithm dynamically adjusts recall interval based on your rating.
                    </Text>
                  </View>
                  <View style={styles.reviewBannerAction}>
                    <Text style={styles.reviewBannerActionText}>START FLASHCARD REVIEW ▶</Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </PulsingGlowBorder>
        </View>

        <MotivationalContextBanner
          context="focus_victory"
          compact
          onForgeQuest={(p) =>
            openQuickQuestModal({
              title: p.title,
              description: p.caption,
              branch: 'INT',
              category: 'Academic',
              sourceLabel: 'Codex Mastery',
            })
          }
          style={{ marginHorizontal: 14, marginBottom: 10 }}
        />

        {/* Search Bar Input */}
        <View style={styles.searchBarWrapper}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="SEARCH CODEX ARCHIVES [TITLE / SUBJECT / CONTENT]..."
            placeholderTextColor={SYSTEM_COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.searchClearBtn}
            >
              <Text style={styles.searchClearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Chips: Favorites Only & Due For Review */}
        <View style={styles.toggleChipsRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.toggleChip,
              favoritesOnly && styles.toggleChipActiveFav,
            ]}
            onPress={() => {
              SystemHaptics.tap();
              setFavoritesOnly((prev) => !prev);
            }}
          >
            <Text style={[styles.toggleChipIcon, favoritesOnly && { color: SYSTEM_COLORS.achievementGold }]}>
              {favoritesOnly ? '★' : '☆'}
            </Text>
            <Text
              style={[
                styles.toggleChipLabel,
                favoritesOnly && styles.toggleChipLabelActiveFav,
              ]}
            >
              FAVORITES ONLY
            </Text>
            {favoritesCount > 0 && (
              <View style={[styles.chipBadge, favoritesOnly && styles.chipBadgeActiveFav]}>
                <Text style={styles.chipBadgeText}>{favoritesCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.toggleChip,
              dueOnly && styles.toggleChipActiveDue,
            ]}
            onPress={() => {
              SystemHaptics.tap();
              setDueOnly((prev) => !prev);
            }}
          >
            <Text style={styles.toggleChipIcon}>⏰</Text>
            <Text
              style={[
                styles.toggleChipLabel,
                dueOnly && styles.toggleChipLabelActiveDue,
              ]}
            >
              DUE FOR REVIEW
            </Text>
            {dueCount > 0 && (
              <View style={[styles.chipBadge, dueOnly && styles.chipBadgeActiveDue]}>
                <Text style={styles.chipBadgeText}>{dueCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Category Filter Horizontal Pill Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScrollContent}
          style={styles.categoryScroll}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            const count =
              cat.key === 'ALL'
                ? codexEntries.length
                : (categoryCounts[cat.key] ?? 0);

            return (
              <TouchableOpacity
                key={cat.key}
                activeOpacity={0.7}
                style={[
                  styles.categoryPill,
                  isSelected && styles.categoryPillSelected,
                ]}
                onPress={() => {
                  SystemHaptics.tap();
                  setSelectedCategory(cat.key);
                }}
              >
                <Text style={styles.categoryPillGlyph}>{cat.glyph}</Text>
                <Text
                  style={[
                    styles.categoryPillText,
                    isSelected && styles.categoryPillTextSelected,
                  ]}
                >
                  {cat.label}
                </Text>
                <View
                  style={[
                    styles.categoryCountBadge,
                    isSelected && styles.categoryCountBadgeSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryCountText,
                      isSelected && styles.categoryCountTextSelected,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Section Header & Active Result Count */}
        <View style={styles.resultHeaderRow}>
          <Text style={styles.resultCountText}>
            CODEX NODES LOCATED: {filteredEntries.length} OF {codexEntries.length}
          </Text>
          {(searchQuery || selectedCategory !== 'ALL' || favoritesOnly || dueOnly) && (
            <TouchableOpacity
              onPress={() => {
                SystemHaptics.tap();
                setSearchQuery('');
                setSelectedCategory('ALL');
                setFavoritesOnly(false);
                setDueOnly(false);
              }}
            >
              <Text style={styles.resetFiltersText}>RESET FILTERS</Text>
            </TouchableOpacity>
          )}
        </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📂</Text>
            <Text style={styles.emptyTitle}>NO CODEX ENTRIES LOCATED</Text>
            <Text style={styles.emptySub}>
              {searchQuery || selectedCategory !== 'ALL' || favoritesOnly || dueOnly
                ? 'No knowledge records matched your current cybernetic search parameters.'
                : 'Initialize your first theorem, code snippet, or formula into the First-Principles Codex.'}
            </Text>
            <TouchableOpacity
              style={styles.emptyActionBtn}
              onPress={handleOpenCreateModal}
            >
              <Text style={styles.emptyActionBtnText}>＋ INITIALIZE NEW CODEX ENTRY</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item: entry }) => {
          const catColors = CATEGORY_COLORS[entry.category] || CATEGORY_COLORS.concepts;
          const isDue = isCardDue(entry);

          return (
            <View style={styles.entryCard}>
                  {/* Entry Header: Category, Subject & Star */}
                  <View style={styles.entryHeaderRow}>
                    <View style={styles.entryBadgesRow}>
                      <View
                        style={[
                          styles.catBadge,
                          { borderColor: catColors.border, backgroundColor: catColors.bg },
                        ]}
                      >
                        <Text style={[styles.catBadgeText, { color: catColors.text }]}>
                          {entry.category.toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.subjectBadge}>
                        <Text style={styles.subjectBadgeText}>{entry.subject.toUpperCase()}</Text>
                      </View>
                      {isDue && (
                        <View style={styles.dueBadge}>
                          <Text style={styles.dueBadgeText}>⏰ DUE NOW</Text>
                        </View>
                      )}
                    </View>

                    <TouchableOpacity
                      style={styles.starBtn}
                      onPress={() => handleToggleFavorite(entry.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Text
                        style={[
                          styles.starIcon,
                          entry.isFavorite && styles.starIconActive,
                        ]}
                      >
                        {entry.isFavorite ? '★' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.entryTitle}>{entry.title}</Text>

                  {entry.summary ? (
                    <Text style={styles.entrySummary}>{entry.summary}</Text>
                  ) : null}

                  <Text style={styles.entryContent} numberOfLines={4}>
                    {entry.content}
                  </Text>

                  {(entry.category === 'snippets' || entry.codeLanguage) && (
                    <View style={styles.codeSnippetBlock}>
                      <View style={styles.codeSnippetHeader}>
                        <Text style={styles.codeSnippetLang}>
                          [ {entry.codeLanguage ? entry.codeLanguage.toUpperCase() : 'CODE SNIPPET'} ]
                        </Text>
                        <Text style={styles.codeSnippetTag}>IMMUTABLE</Text>
                      </View>
                      <Text style={styles.codeSnippetText} numberOfLines={6}>
                        {entry.content}
                      </Text>
                    </View>
                  )}

                  {entry.tags && entry.tags.length > 0 && (
                    <View style={styles.tagsRow}>
                      {entry.tags.map((tag, tIdx) => (
                        <View key={`tag_${tIdx}`} style={styles.tagPill}>
                          <Text style={styles.tagPillText}>#{tag}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Footer / Spaced Repetition Telemetry + Quest + Delete */}
                  <View style={styles.entryFooterRow}>
                    <View style={styles.smTelemetryRow}>
                      <Text style={styles.smTelemetryText}>
                        INT: <Text style={styles.smTelemetryVal}>{entry.intervalDays}d</Text>
                      </Text>
                      <Text style={styles.smTelemetryDot}>•</Text>
                      <Text style={styles.smTelemetryText}>
                        EF: <Text style={styles.smTelemetryVal}>{(entry.easeFactor ?? 2.5).toFixed(2)}</Text>
                      </Text>
                      <Text style={styles.smTelemetryDot}>•</Text>
                      <Text style={styles.smTelemetryText}>
                        REPS: <Text style={styles.smTelemetryVal}>{entry.repetitions}</Text>
                      </Text>
                    </View>

                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <TouchableOpacity
                        onPress={() =>
                          openQuickQuestModal({
                            title: `Master ${entry.title}`,
                            description: entry.summary || entry.content.slice(0, 120),
                            branch: 'INT',
                            category: 'Academic',
                            sourceLabel: 'Knowledge Codex',
                          })
                        }
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 6,
                          borderRadius: 6,
                          borderWidth: 1,
                          borderColor: 'rgba(66,191,255,0.4)',
                          backgroundColor: 'rgba(66,191,255,0.1)',
                        }}
                      >
                        <Text style={{ color: '#42BFFF', fontSize: 9, fontWeight: '800' }}>+QUEST</Text>
                      </TouchableOpacity>
                      <DeleteActionButton
                        compact
                        itemName={entry.title}
                        confirmTitle="Delete Codex Entry"
                        confirmMessage={`Permanently delete "${entry.title}" from Knowledge Codex?`}
                        onConfirm={() => deleteCodexEntry(entry.id)}
                      />
                      <TouchableOpacity
                        style={styles.quickReviewBtn}
                        onPress={() => handleStartReviewSession([entry])}
                      >
                        <Text style={styles.quickReviewBtnText}>REVIEW ⚡</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            }}
          />

      {/* CREATE CODEX ENTRY MODAL */}
      <Modal
        visible={createModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalBox}>
            <PulsingGlowBorder
              color={SYSTEM_COLORS.accentPrimary}
              statusTag="[ ARCHIVE PROTOCOL // NEW THEOREM ]"
              pulse={false}
            >
              <View style={styles.modalInner}>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalSystemTag}>[ VAULT REGISTRATION // PROTOCOL 501 ]</Text>
                    <Text style={styles.modalTitle}>RECORD FIRST-PRINCIPLES CODEX</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setCreateModalVisible(false)}
                  >
                    <Text style={styles.modalCloseText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.modalScrollArea}
                  contentContainerStyle={styles.modalScrollContent}
                  showsVerticalScrollIndicator={false}
                >
                  {/* Category Picker */}
                  <Text style={styles.formLabel}>SELECT ARCHIVAL CATEGORY:</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.modalCategoryScroll}
                  >
                    {CATEGORIES.filter((c) => c.key !== 'ALL').map((c) => {
                      const isCatActive = newCategory === c.key;
                      return (
                        <TouchableOpacity
                          key={c.key}
                          style={[
                            styles.modalCatChip,
                            isCatActive && styles.modalCatChipActive,
                          ]}
                          onPress={() => {
                            SystemHaptics.tap();
                            setNewCategory(c.key as CodexCategory);
                          }}
                        >
                          <Text style={styles.modalCatGlyph}>{c.glyph}</Text>
                          <Text
                            style={[
                              styles.modalCatText,
                              isCatActive && styles.modalCatTextActive,
                            ]}
                          >
                            {c.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {/* Title */}
                  <Text style={styles.formLabel}>THEOREM / CONCEPT TITLE: *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Dynamic Programming 0/1 Knapsack Space Optimization"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    value={newTitle}
                    onChangeText={setNewTitle}
                  />

                  {/* Subject Domain */}
                  <Text style={styles.formLabel}>SUBJECT DOMAIN: *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Computer Science, Algorithms, Bioenergetics"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    value={newSubject}
                    onChangeText={setNewSubject}
                  />

                  {/* Executive Summary */}
                  <Text style={styles.formLabel}>EXECUTIVE FIRST PRINCIPLE / SUMMARY:</Text>
                  <TextInput
                    style={[styles.formInput, { height: 50 }]}
                    placeholder="Core axiom or 1-sentence synthesis..."
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    multiline
                    value={newSummary}
                    onChangeText={setNewSummary}
                  />

                  {/* Detailed Content */}
                  <Text style={styles.formLabel}>DEEP THEORY / PROOF / IMPLEMENTATION: *</Text>
                  <TextInput
                    style={[styles.formInput, { height: 90, textAlignVertical: 'top' }]}
                    placeholder="Elaborate proof, mathematical derivation, or full explanation..."
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    multiline
                    value={newContent}
                    onChangeText={setNewContent}
                  />

                  {/* Code Language (Optional) */}
                  <Text style={styles.formLabel}>CODE LANGUAGE (OPTIONAL):</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. typescript, python, cpp, sql"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    value={newCodeLanguage}
                    onChangeText={setNewCodeLanguage}
                    autoCapitalize="none"
                  />

                  {/* Tags */}
                  <Text style={styles.formLabel}>TAGS (COMMA SEPARATED):</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. dsa, memoization, optimization"
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    value={newTags}
                    onChangeText={setNewTags}
                    autoCapitalize="none"
                  />

                  {/* Active Recall Flashcard Section */}
                  <View style={styles.activeRecallDivider}>
                    <Text style={styles.activeRecallDividerText}>
                      [ ACTIVE RECALL FLASHCARD CONFIGURATION ]
                    </Text>
                  </View>

                  <Text style={styles.formLabel}>FLASHCARD PROMPT (QUESTION / STIMULUS):</Text>
                  <TextInput
                    style={[styles.formInput, { height: 50 }]}
                    placeholder="Prompt to display during active recall (defaults to title)..."
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    multiline
                    value={newFlashcardPrompt}
                    onChangeText={setNewFlashcardPrompt}
                  />

                  <Text style={styles.formLabel}>FLASHCARD ANSWER (PROOF / SOLUTION):</Text>
                  <TextInput
                    style={[styles.formInput, { height: 65, textAlignVertical: 'top' }]}
                    placeholder="Answer revealed upon card flip (defaults to summary/content)..."
                    placeholderTextColor={SYSTEM_COLORS.textMuted}
                    multiline
                    value={newFlashcardAnswer}
                    onChangeText={setNewFlashcardAnswer}
                  />

                  {/* Submit Button */}
                  <TouchableOpacity
                    style={styles.submitEntryBtn}
                    onPress={handleSaveEntry}
                  >
                    <Text style={styles.submitEntryBtnText}>
                      💾 COMMIT ENTRY TO KNOWLEDGE CODEX
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </PulsingGlowBorder>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* SPACED REPETITION STUDY MODAL (SM-2 0-5 GRADING) */}
      <Modal
        visible={studyModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setStudyModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { maxHeight: '92%' }]}>
            <PulsingGlowBorder
              color={SYSTEM_COLORS.accentPrimary}
              statusTag="[ ACTIVE RECALL // SM-2 VAULT ]"
              pulse={!sessionFinished}
            >
              <View style={styles.modalInner}>
                {/* Header */}
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalSystemTag}>
                      [ ACTIVE RECALL // SUPERMEMO SM-2 ENGINE ]
                    </Text>
                    <Text style={styles.modalTitle}>SPACED REPETITION STUDY CHAMBER</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setStudyModalVisible(false)}
                  >
                    <Text style={styles.modalCloseText}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Soundwave Visualizer: Cognitive Gamma Flow */}
                <View style={styles.soundwaveContainer}>
                  <SoundwaveVisualizer
                    barCount={11}
                    color={SYSTEM_COLORS.accentPrimary}
                    height={16}
                    active={!sessionFinished}
                    label="COGNITIVE GAMMA FLOW: 40Hz STABILITY"
                  />
                </View>

                {sessionFinished || !currentStudyCard ? (
                  /* Session Finished View */
                  <View style={styles.studyDoneBox}>
                    <Text style={styles.studyDoneEmoji}>🧠⚡</Text>
                    <Text style={styles.studyDoneTitle}>RECALL SESSION CONQUERED</Text>
                    <Text style={styles.studyDoneSub}>
                      All {studyDeck.length} cards in this review run have been graded.
                      SM-2 intervals and ease factors have been recalculated and saved to SQLite.
                    </Text>

                    <View style={styles.studyStatsPanel}>
                      <View style={styles.studyStatItem}>
                        <Text style={styles.studyStatLabel}>CARDS REVIEWED</Text>
                        <Text style={styles.studyStatValue}>{reviewStats.ratedCount}</Text>
                      </View>
                      <View style={styles.inspectorDivider} />
                      <View style={styles.studyStatItem}>
                        <Text style={styles.studyStatLabel}>AVG RECALL SCORE</Text>
                        <Text style={[styles.studyStatValue, { color: SYSTEM_COLORS.accentPrimary }]}>
                          {reviewStats.avgRating.toFixed(1)} / 5.0
                        </Text>
                      </View>
                      <View style={styles.inspectorDivider} />
                      <View style={styles.studyStatItem}>
                        <Text style={styles.studyStatLabel}>SYSTEM STATUS</Text>
                        <Text style={[styles.studyStatValue, { color: SYSTEM_COLORS.success }]}>
                          LOCKED
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.studyDoneCloseBtn}
                      onPress={() => setStudyModalVisible(false)}
                    >
                      <Text style={styles.studyDoneCloseBtnText}>
                        RETURN TO KNOWLEDGE CODEX
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  /* Flashcard Active Study View */
                  <ScrollView
                    style={styles.modalScrollArea}
                    contentContainerStyle={styles.studyScrollContent}
                    showsVerticalScrollIndicator={false}
                  >
                    {/* Progress Badge and Card Metadata */}
                    <View style={styles.studyMetaRow}>
                      <ShimmerBadge
                        label={`CARD ${studyIndex + 1} OF ${studyDeck.length}`}
                        size="sm"
                        variant="solid"
                        color={SYSTEM_COLORS.accentPrimary}
                        showRankIcon={false}
                      />
                      <View style={styles.studyCatBadge}>
                        <Text style={styles.studyCatBadgeText}>
                          {currentStudyCard.category.toUpperCase()} • {currentStudyCard.subject.toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.studyIntervalBadge}>
                        <Text style={styles.studyIntervalBadgeText}>
                          EF {(currentStudyCard.easeFactor ?? 2.5).toFixed(2)} • {currentStudyCard.intervalDays}d
                        </Text>
                      </View>
                    </View>

                    {/* Front of Card (Prompt / Stimulus) */}
                    <Animated.View style={[styles.studyCardBox, { opacity: cardFlipAnim }]}>
                      <Text style={styles.studyPromptLabel}>[ STIMULUS PROMPT // ACTIVE RECALL ]</Text>
                      <Text style={styles.studyCardTitle}>
                        {currentStudyCard.flashcardPrompt || currentStudyCard.title}
                      </Text>

                      {currentStudyCard.summary && (
                        <Text style={styles.studyCardSummary}>
                          {currentStudyCard.summary}
                        </Text>
                      )}

                      {/* Back of Card (Proof / Answer) */}
                      {isAnswerRevealed ? (
                        <View style={styles.revealedAnswerBox}>
                          <View style={styles.revealedDivider} />
                          <Text style={styles.revealedLabel}>
                            [ FIRST-PRINCIPLES PROOF & VERIFIED ANSWER ]
                          </Text>
                          <Text style={styles.revealedAnswerText}>
                            {currentStudyCard.flashcardAnswer || currentStudyCard.content}
                          </Text>

                          {/* Code Snippet if present */}
                          {(currentStudyCard.category === 'snippets' || currentStudyCard.codeLanguage) && (
                            <View style={styles.studyCodeBlock}>
                              <Text style={styles.studyCodeText}>
                                {currentStudyCard.content}
                              </Text>
                            </View>
                          )}
                        </View>
                      ) : (
                        <TouchableOpacity
                          style={styles.revealAnswerBtn}
                          onPress={handleRevealCardAnswer}
                        >
                          <Text style={styles.revealAnswerBtnText}>
                            🔍 REVEAL PROOF & ANSWER
                          </Text>
                        </TouchableOpacity>
                      )}
                    </Animated.View>

                    {/* SM-2 Recall Grading (0 to 5) - Visible when Answer is Revealed */}
                    {isAnswerRevealed && (
                      <View style={styles.gradingMatrixContainer}>
                        <Text style={styles.gradingMatrixLabel}>
                          GRADE YOUR RECALL ACUITY (0 TO 5):
                        </Text>
                        <View style={styles.gradesGrid}>
                          {/* 0: Blackout */}
                          <TouchableOpacity
                            style={[styles.gradeTile, styles.grade0]}
                            onPress={() => handleGradeRecall(0)}
                          >
                            <Text style={styles.gradeTileScore}>0</Text>
                            <Text style={styles.gradeTileName}>BLACKOUT</Text>
                            <Text style={styles.gradeTileHint}>Reset 1d</Text>
                          </TouchableOpacity>

                          {/* 1: Wrong */}
                          <TouchableOpacity
                            style={[styles.gradeTile, styles.grade1]}
                            onPress={() => handleGradeRecall(1)}
                          >
                            <Text style={styles.gradeTileScore}>1</Text>
                            <Text style={styles.gradeTileName}>WRONG</Text>
                            <Text style={styles.gradeTileHint}>Failed</Text>
                          </TouchableOpacity>

                          {/* 2: Hard */}
                          <TouchableOpacity
                            style={[styles.gradeTile, styles.grade2]}
                            onPress={() => handleGradeRecall(2)}
                          >
                            <Text style={styles.gradeTileScore}>2</Text>
                            <Text style={styles.gradeTileName}>HARD</Text>
                            <Text style={styles.gradeTileHint}>Struggle</Text>
                          </TouchableOpacity>

                          {/* 3: Pass */}
                          <TouchableOpacity
                            style={[styles.gradeTile, styles.grade3]}
                            onPress={() => handleGradeRecall(3)}
                          >
                            <Text style={styles.gradeTileScore}>3</Text>
                            <Text style={styles.gradeTileName}>PASS</Text>
                            <Text style={styles.gradeTileHint}>Hesitant</Text>
                          </TouchableOpacity>

                          {/* 4: Good */}
                          <TouchableOpacity
                            style={[styles.gradeTile, styles.grade4]}
                            onPress={() => handleGradeRecall(4)}
                          >
                            <Text style={styles.gradeTileScore}>4</Text>
                            <Text style={styles.gradeTileName}>GOOD</Text>
                            <Text style={styles.gradeTileHint}>SM-2 EF</Text>
                          </TouchableOpacity>

                          {/* 5: Mastered */}
                          <TouchableOpacity
                            style={[styles.gradeTile, styles.grade5]}
                            onPress={() => handleGradeRecall(5)}
                          >
                            <Text style={styles.gradeTileScore}>5</Text>
                            <Text style={styles.gradeTileName}>MASTERED</Text>
                            <Text style={styles.gradeTileHint}>Flawless</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </ScrollView>
                )}
              </View>
            </PulsingGlowBorder>
          </View>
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
  scrollContent: {
    padding: SYSTEM_SPACING.md,
    paddingBottom: SYSTEM_SPACING.xxl + 40,
  },
  headerBox: {
    marginBottom: SYSTEM_SPACING.md,
  },
  headerInner: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.cardPadding,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  hudSubTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  hudMainTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  createEntryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 4,
    shadowColor: SYSTEM_COLORS.accentPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 2,
  },
  createEntryButtonIcon: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 13,
    fontWeight: '900',
  },
  createEntryButtonText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 10,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingVertical: 8,
    paddingHorizontal: 6,
    marginBottom: SYSTEM_SPACING.sm,
  },
  statSegment: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 7.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  statValue: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 14,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
  },
  statUnit: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 7,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 22,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
  },
  reviewBanner: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.sm,
  },
  reviewBannerActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.08)',
  },
  reviewBannerContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  reviewIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewBannerIcon: {
    fontSize: 16,
  },
  reviewBannerTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  reviewBannerSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    marginTop: 2,
  },
  reviewBannerAction: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  reviewBannerActionText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingHorizontal: SYSTEM_SPACING.sm,
    height: 42,
    marginBottom: SYSTEM_SPACING.sm,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  searchClearBtn: {
    padding: 6,
  },
  searchClearText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 12,
  },
  toggleChipsRow: {
    flexDirection: 'row',
    gap: SYSTEM_SPACING.xs,
    marginBottom: SYSTEM_SPACING.sm,
  },
  toggleChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingVertical: 7,
    paddingHorizontal: 8,
    gap: 4,
  },
  toggleChipActiveFav: {
    borderColor: SYSTEM_COLORS.achievementGold,
    backgroundColor: 'rgba(245, 198, 106, 0.12)',
  },
  toggleChipActiveDue: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
  },
  toggleChipIcon: {
    fontSize: 12,
    color: SYSTEM_COLORS.textSecondary,
  },
  toggleChipLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  toggleChipLabelActiveFav: {
    color: SYSTEM_COLORS.achievementGold,
  },
  toggleChipLabelActiveDue: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  chipBadge: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  chipBadgeActiveFav: {
    backgroundColor: SYSTEM_COLORS.achievementGold,
  },
  chipBadgeActiveDue: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
  },
  chipBadgeText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 8,
    fontWeight: '800',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  categoryScroll: {
    marginBottom: SYSTEM_SPACING.sm,
  },
  categoryScrollContent: {
    gap: 6,
    paddingRight: SYSTEM_SPACING.md,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  categoryPillSelected: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.15)',
  },
  categoryPillGlyph: {
    fontSize: 11,
  },
  categoryPillText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  categoryPillTextSelected: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  categoryCountBadge: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  categoryCountBadgeSelected: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
  },
  categoryCountText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontWeight: '700',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  categoryCountTextSelected: {
    color: SYSTEM_COLORS.backgroundPrimary,
  },
  resultHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.sm,
  },
  resultCountText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  resetFiltersText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  emptyContainer: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.xxl,
    paddingHorizontal: SYSTEM_SPACING.lg,
    marginVertical: SYSTEM_SPACING.lg,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: SYSTEM_SPACING.sm,
  },
  emptyTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  emptySub: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.lg,
  },
  emptyActionBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.lg,
    paddingVertical: 10,
  },
  emptyActionBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  entryCard: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.md,
    marginBottom: SYSTEM_SPACING.sm,
  },
  entryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SYSTEM_SPACING.xs,
  },
  entryBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  catBadge: {
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  catBadgeText: {
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  subjectBadge: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  subjectBadgeText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  dueBadge: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderColor: SYSTEM_COLORS.achievementGold,
    borderWidth: 0.8,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dueBadgeText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
  },
  starBtn: {
    padding: 4,
  },
  starIcon: {
    fontSize: 18,
    color: SYSTEM_COLORS.textMuted,
  },
  starIconActive: {
    color: SYSTEM_COLORS.achievementGold,
    textShadowColor: 'rgba(245, 198, 106, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
  entryTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  entrySummary: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 6,
  },
  entryContent: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 10.5,
    lineHeight: 15,
    marginBottom: 6,
  },
  codeSnippetBlock: {
    backgroundColor: '#070B14',
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.25)',
    padding: SYSTEM_SPACING.sm,
    marginVertical: SYSTEM_SPACING.xs,
  },
  codeSnippetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  codeSnippetLang: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
  },
  codeSnippetTag: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  codeSnippetText: {
    color: '#34D399',
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    lineHeight: 14,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginVertical: 4,
  },
  tagPill: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagPillText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  entryFooterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: 8,
    marginTop: 6,
  },
  smTelemetryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  smTelemetryText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  smTelemetryVal: {
    color: SYSTEM_COLORS.textSecondary,
    fontWeight: '700',
  },
  smTelemetryDot: {
    color: SYSTEM_COLORS.borderSubtle,
    fontSize: 8,
  },
  quickReviewBtn: {
    backgroundColor: 'rgba(66, 191, 255, 0.12)',
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderWidth: 0.8,
    borderRadius: SYSTEM_RADII.xs,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  quickReviewBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
  },

  /* Modals */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 11, 20, 0.94)',
    justifyContent: 'center',
    padding: SYSTEM_SPACING.md,
  },
  modalBox: {
    maxHeight: '90%',
  },
  modalInner: {
    backgroundColor: SYSTEM_COLORS.backgroundSecondary,
    borderRadius: SYSTEM_RADII.md,
    padding: SYSTEM_SPACING.cardPadding,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SYSTEM_SPACING.sm,
  },
  modalSystemTag: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 2,
  },
  modalTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.sm,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalCloseText: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalScrollArea: {
    flexGrow: 0,
  },
  modalScrollContent: {
    paddingBottom: SYSTEM_SPACING.lg,
  },
  formLabel: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 3,
  },
  formInput: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    color: SYSTEM_COLORS.textMain,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  modalCategoryScroll: {
    marginBottom: 6,
  },
  modalCatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.pill,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
    gap: 3,
  },
  modalCatChipActive: {
    borderColor: SYSTEM_COLORS.accentPrimary,
    backgroundColor: 'rgba(66, 191, 255, 0.2)',
  },
  modalCatGlyph: {
    fontSize: 10,
  },
  modalCatText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  modalCatTextActive: {
    color: SYSTEM_COLORS.accentPrimary,
  },
  activeRecallDivider: {
    marginVertical: 10,
    paddingVertical: 4,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(66, 191, 255, 0.2)',
    alignItems: 'center',
  },
  activeRecallDividerText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  submitEntryBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.md,
  },
  submitEntryBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 10.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  /* Spaced Repetition Study Modal Styles */
  soundwaveContainer: {
    marginVertical: 4,
    paddingVertical: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: SYSTEM_RADII.xs,
  },
  studyScrollContent: {
    paddingBottom: SYSTEM_SPACING.lg,
  },
  studyMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginVertical: SYSTEM_SPACING.xs,
  },
  studyCatBadge: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexShrink: 1,
    maxWidth: '100%',
  },
  studyCatBadgeText: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  studyIntervalBadge: {
    backgroundColor: 'rgba(245, 198, 106, 0.15)',
    borderRadius: SYSTEM_RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  studyIntervalBadgeText: {
    color: SYSTEM_COLORS.achievementGold,
    fontSize: 9,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
  },
  studyCardBox: {
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.md,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    padding: SYSTEM_SPACING.md,
    marginVertical: SYSTEM_SPACING.sm,
  },
  studyPromptLabel: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  studyCardTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  studyCardSummary: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.sm,
  },
  revealAnswerBtn: {
    backgroundColor: SYSTEM_COLORS.cardElevated,
    borderColor: SYSTEM_COLORS.accentPrimary,
    borderWidth: 1,
    borderRadius: SYSTEM_RADII.sm,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: SYSTEM_SPACING.xs,
  },
  revealAnswerBtnText: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: 11,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  revealedAnswerBox: {
    marginTop: 4,
  },
  revealedDivider: {
    height: 1,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
    marginVertical: SYSTEM_SPACING.sm,
  },
  revealedLabel: {
    color: SYSTEM_COLORS.success,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  revealedAnswerText: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 11.5,
    lineHeight: 17,
    backgroundColor: 'rgba(52, 211, 153, 0.06)',
    padding: SYSTEM_SPACING.sm,
    borderRadius: SYSTEM_RADII.xs,
  },
  studyCodeBlock: {
    backgroundColor: '#070B14',
    borderRadius: SYSTEM_RADII.xs,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.3)',
    padding: SYSTEM_SPACING.sm,
    marginTop: SYSTEM_SPACING.xs,
  },
  studyCodeText: {
    color: '#34D399',
    fontSize: 9.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
  },
  gradingMatrixContainer: {
    marginTop: SYSTEM_SPACING.xs,
  },
  gradingMatrixLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '800',
    letterSpacing: 0.8,
    textAlign: 'center',
    marginBottom: 6,
  },
  gradesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  gradeTile: {
    flexBasis: '31%',
    flexGrow: 1,
    minWidth: 82,
    borderRadius: SYSTEM_RADII.xs,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
  },
  gradeTileScore: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
  },
  gradeTileName: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 2,
  },
  gradeTileHint: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 8,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    marginTop: 1,
  },
  grade0: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: '#EF4444',
  },
  grade1: {
    backgroundColor: 'rgba(248, 113, 113, 0.2)',
    borderColor: '#F87171',
  },
  grade2: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderColor: '#F59E0B',
  },
  grade3: {
    backgroundColor: 'rgba(245, 198, 106, 0.2)',
    borderColor: '#F5C66A',
  },
  grade4: {
    backgroundColor: 'rgba(0, 163, 255, 0.2)',
    borderColor: '#00A3FF',
  },
  grade5: {
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderColor: '#34D399',
  },
  studyDoneBox: {
    alignItems: 'center',
    paddingVertical: SYSTEM_SPACING.lg,
  },
  studyDoneEmoji: {
    fontSize: 36,
    marginBottom: SYSTEM_SPACING.xs,
  },
  studyDoneTitle: {
    color: SYSTEM_COLORS.accentPrimary,
    fontSize: SYSTEM_TYPOGRAPHY.sizes.md,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  studyDoneSub: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: SYSTEM_SPACING.md,
  },
  studyStatsPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SYSTEM_COLORS.card,
    borderRadius: SYSTEM_RADII.sm,
    borderWidth: 1,
    borderColor: SYSTEM_COLORS.borderSubtle,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: SYSTEM_SPACING.lg,
    width: '100%',
  },
  studyStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  studyStatLabel: {
    color: SYSTEM_COLORS.textMuted,
    fontSize: 7.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '700',
    marginBottom: 2,
  },
  studyStatValue: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 13,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
  },
  studyDoneCloseBtn: {
    backgroundColor: SYSTEM_COLORS.accentPrimary,
    borderRadius: SYSTEM_RADII.sm,
    paddingHorizontal: SYSTEM_SPACING.xl,
    paddingVertical: 10,
  },
  studyDoneCloseBtnText: {
    color: SYSTEM_COLORS.backgroundPrimary,
    fontSize: 10.5,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  inspectorDivider: {
    width: 1,
    height: 20,
    backgroundColor: SYSTEM_COLORS.borderSubtle,
  },
  codexHeroWrapper: {
    marginBottom: SYSTEM_SPACING.md,
    borderRadius: SYSTEM_RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(245, 198, 106, 0.35)',
    backgroundColor: '#0F172A',
  },
  codexHeroBg: {
    width: '100%',
  },
  codexHeroOverlay: {
    padding: SYSTEM_SPACING.md,
    backgroundColor: 'rgba(7, 11, 20, 0.72)',
  },
  codexTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  codexPhilosopherTag: {
    color: '#F5C66A',
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  codexHeroTitle: {
    color: SYSTEM_COLORS.textMain,
    fontSize: 12,
    fontWeight: SYSTEM_TYPOGRAPHY.weights.heavy,
    fontFamily: SYSTEM_TYPOGRAPHY.fontFamilyMono,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  codexHeroQuote: {
    color: SYSTEM_COLORS.textSecondary,
    fontSize: 10.5,
    lineHeight: 15,
    fontStyle: 'italic',
  },
});
