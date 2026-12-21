import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Brand } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

// CampusStore is light-only (app.json), so the navigation theme always uses the brand colours.
const campusStoreTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Brand.navy,
    background: Brand.pageBackground,
    card: Brand.card,
    text: Brand.textDark,
    border: Brand.border,
  },
};

// Root Stack: the (tabs) group (Home / Explore) is its first screen, and detail screens such as
// category/[id] are pushed on top of it, so they get a header with a Back button.
export default function RootLayout() {
  return (
    <ThemeProvider value={campusStoreTheme}>
      <AnimatedSplashOverlay />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Brand.card },
          headerTintColor: Brand.navy,
          headerTitleStyle: { fontWeight: '700', color: Brand.textDark },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: Brand.pageBackground },
        }}>
        {/* title is what the Back button on detail screens reads: "Home". */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
      </Stack>
    </ThemeProvider>
  );
}
