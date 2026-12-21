import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar, { FLOATING_CART_BAR_SPACE } from '@/components/FloatingCartBar';
import { Brand } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import { describeLoadError } from '@/utils/load-error';
import { supabase, supabaseConfigError } from '@utils/supabase';

// CampusStore Home: the A1 header, a controlled search box and the live category grid.
// Every piece of text sits inside a <Text>, never directly inside a <View>.

// One row as the database returns it: ids are numbers in PostgreSQL.
type CategoryRow = {
  id: number;
  name: string;
  image: string;
};

// Route params are strings, so ids are normalised once, here, when the data arrives.
const toCategory = (row: CategoryRow): Category => ({
  id: String(row.id),
  name: row.name,
  image: row.image,
});

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; categories: Category[] };

export default function HomeScreen() {
  // Missing .env is known before any request, so it starts as an error instead of a crash.
  const [loadState, setLoadState] = useState<LoadState>(() =>
    supabase ? { status: 'loading' } : { status: 'error', message: supabaseConfigError ?? '' }
  );
  // Bumped by "Try again" to run the effect once more.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    // Set to false by the cleanup: a response that arrives after this screen unmounted (or after
    // a newer request started) is ignored instead of updating stale state.
    let isActive = true;

    async function loadCategories() {
      try {
        const { data, error } = await client
          .from('category')
          .select('id, name, image')
          .order('id', { ascending: true });
        if (!isActive) return;
        if (error) {
          // A20: a plain sentence, not the raw error ("TypeError: Failed to fetch")
          setLoadState({ status: 'error', message: describeLoadError(error) });
          return;
        }
        setLoadState({ status: 'ready', categories: ((data ?? []) as CategoryRow[]).map(toCategory) });
      } catch (err) {
        // fetch itself failed: offline, DNS, blocked request…
        if (!isActive) return;
        setLoadState({
          status: 'error',
          message: describeLoadError(err instanceof Error ? err : { message: 'Network request failed' }),
        });
      }
    }

    loadCategories();
    return () => {
      isActive = false;
    };
  }, [attempt]);

  const retry = () => {
    setLoadState({ status: 'loading' });
    setAttempt((n) => n + 1);
  };

  // Controlled input: the TextInput always shows searchQuery, and every keystroke updates it.
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();
  // Only used to make room for the floating bar; the bar reads its own totals.
  const { totalItems } = useCart();

  // One dynamic route serves every category: /category/1, /category/2, ...
  // push() runs inside the press callback, so navigation only happens when a card is tapped.
  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    // edges: keep content clear of the notch / status bar and the screen sides.
    // The bottom edge is left to the tab bar.
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          // while the cart bar floats above the tab bar, the last card must still scroll clear of it
          totalItems > 0 && { paddingBottom: 100 + FLOATING_CART_BAR_SPACE },
        ]}
        keyboardShouldPersistTaps="handled">
        {/* ---------- Header ---------- */}
        <View style={styles.header}>
          {/* Row 1: logo badge + app name/tagline, side by side */}
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>CS</Text>
            </View>
            <View style={styles.brandTextBox}>
              <Text style={styles.appName}>CampusStore</Text>
              <Text style={styles.tagline}>Ready for your next class</Text>
            </View>
            {/* Account entry. Browsing never needs an account. /profile checks the session itself:
                a guest is sent on to the sign-in form, a signed-in student sees their profile. */}
            <Pressable
              style={({ pressed }) => [styles.accountButton, pressed && styles.accountButtonPressed]}
              onPress={() => router.push('/profile')}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Account">
              <Text style={styles.accountIcon}>👤</Text>
            </Pressable>
          </View>

          {/* Row 2: campus location */}
          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.locationText}>North Campus · Hostel Block C</Text>
          </View>

          {/* Row 3: quick info pills */}
          <View style={styles.pillRow}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>Open 8 AM – 11 PM</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>Student prices</Text>
            </View>
          </View>
        </View>

        {/* ---------- Search ---------- */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search notebooks, snacks, bottles…"
            placeholderTextColor="#7A8599"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="Search campus essentials"
          />
          {/* The clear button only exists while there is something to clear. */}
          {searchQuery.length > 0 ? (
            <Pressable
              style={({ pressed }) => [styles.clearButton, pressed && styles.clearButtonPressed]}
              onPress={() => setSearchQuery('')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Preview only: the catalogue is not filtered yet. Spaces alone do not count. */}
        {trimmedQuery.length > 0 ? (
          <Text style={styles.searchPreview} accessibilityLiveRegion="polite">
            Searching for: “{trimmedQuery}”
          </Text>
        ) : null}

        {/* ---------- Shop by Category ---------- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures, labs and late-night study sessions —
            stationery, snacks, study gear, water bottles and room essentials, all in one
            place on campus.
          </Text>
          {loadState.status === 'loading' ? (
            <View style={styles.stateBox} accessibilityLiveRegion="polite">
              <ActivityIndicator color={NAVY} />
              <Text style={styles.stateText}>Loading categories…</Text>
            </View>
          ) : loadState.status === 'error' ? (
            <View style={[styles.stateBox, styles.errorBox]} accessibilityLiveRegion="polite">
              <Text style={styles.stateTitle}>Couldn’t load categories</Text>
              <Text style={styles.stateText}>{loadState.message}</Text>
              {supabase ? (
                <Pressable
                  style={({ pressed }) => [styles.retryButton, pressed && styles.retryPressed]}
                  onPress={retry}
                  accessibilityRole="button"
                  accessibilityLabel="Try loading categories again">
                  <Text style={styles.retryText}>Try again</Text>
                </Pressable>
              ) : null}
            </View>
          ) : loadState.categories.length === 0 ? (
            <View style={styles.stateBox}>
              <Text style={styles.stateTitle}>No categories yet</Text>
              <Text style={styles.stateText}>
                The campus store hasn’t added any categories. Check back soon.
              </Text>
            </View>
          ) : (
            // One reusable card per fetched category; the normalised id is the stable key.
            <View style={styles.categoryGrid}>
              {loadState.categories.map((category) => (
                <View key={category.id} style={styles.categoryCell}>
                  <CategoryCard category={category} onPress={handleCategoryPress} />
                </View>
              ))}
            </View>
          )}
        </View>

        {/* ---------- Campus tip ---------- */}
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>Exam week tip</Text>
          <Text style={styles.tipText}>
            Stock up on highlighters, sticky notes and a refillable bottle before the library
            gets crowded.
          </Text>
        </View>
      </ScrollView>

      {/* Hidden while the cart is empty; floats above the tab bar otherwise */}
      <FloatingCartBar aboveTabBar />
    </SafeAreaView>
  );
}

// Colours used across the screen (shared CampusStore palette in constants/theme.ts)
const NAVY = Brand.navy;
const ORANGE = Brand.orange;
const PAGE_BG = Brand.pageBackground;
const TEXT_DARK = Brand.textDark;
const TEXT_MUTED = Brand.textMuted;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PAGE_BG,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100, // room so the last card is not hidden behind the tab bar
    gap: 20,
  },

  // Header
  header: {
    backgroundColor: NAVY,
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: ORANGE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    color: NAVY,
  },
  brandTextBox: {
    flex: 1, // takes the remaining width so long text wraps instead of overflowing
  },
  accountButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountButtonPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  accountIcon: {
    fontSize: 20,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tagline: {
    fontSize: 15,
    color: '#C9D3E8',
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationIcon: {
    fontSize: 14,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap', // pills drop to a new line on narrow phones
    gap: 8,
  },
  pill: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  // Search
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE1EC',
    paddingHorizontal: 14,
    gap: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: TEXT_DARK,
    // web only: hide the browser's square focus outline inside our rounded search box
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E6EAF2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonPressed: {
    backgroundColor: '#D3D9E6',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
    color: TEXT_MUTED,
  },
  searchPreview: {
    marginTop: -8, // sits just under the search box
    paddingHorizontal: 4,
    fontSize: 14,
    fontWeight: '600',
    color: NAVY,
  },

  // Shop by Category
  section: {
    gap: 8,
  },
  stateBox: {
    marginTop: 6,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE1EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    gap: 8,
  },
  errorBox: {
    borderColor: '#F3C1BC',
    backgroundColor: '#FFF5F4',
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: TEXT_DARK,
    textAlign: 'center',
  },
  stateText: {
    fontSize: 14,
    lineHeight: 20,
    color: TEXT_MUTED,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 4,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: NAVY,
  },
  retryPressed: {
    opacity: 0.85,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: TEXT_DARK,
  },
  sectionIntro: {
    fontSize: 15,
    lineHeight: 22,
    color: TEXT_MUTED,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
    marginHorizontal: -5, // cancels the outer cell padding so the grid lines up with the text
    rowGap: 10,
  },
  categoryCell: {
    width: '33.333%', // three cards per row
    paddingHorizontal: 5,
  },

  // Tip card
  tipCard: {
    backgroundColor: '#FFF6E0',
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: ORANGE,
    padding: 16,
    gap: 4,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: TEXT_DARK,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
    color: TEXT_MUTED,
  },
});
