import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Assignment 1 — static CampusStore Home screen.
// Only core components here: SafeAreaView, ScrollView, View, Text, TextInput.
// Every piece of text sits inside a <Text>, never directly inside a <View>.

export default function HomeScreen() {
  return (
    // edges: keep content clear of the notch / status bar and the screen sides.
    // The bottom edge is left to the tab bar.
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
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
        {/* Uncontrolled for now: no value/onChangeText yet (that comes in A2). */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles…"
            placeholderTextColor="#7A8599"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="Search campus essentials"
          />
        </View>

        {/* ---------- Shop by Category ---------- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures, labs and late-night study sessions —
            stationery, snacks, study gear, water bottles and room essentials, all in one
            place on campus.
          </Text>
          <Text style={styles.sectionNote}>Category cards are coming in the next update.</Text>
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
    </SafeAreaView>
  );
}

// Colours used across the screen
const NAVY = '#1B2A4A';
const ORANGE = '#F59E0B';
const PAGE_BG = '#F4F6FB';
const TEXT_DARK = '#1F2937';
const TEXT_MUTED = '#5B6475';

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

  // Shop by Category
  section: {
    gap: 8,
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
  sectionNote: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#8A93A6',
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
