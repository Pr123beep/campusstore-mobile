import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Brand } from '@/constants/theme';
import { CartProvider } from '@/context/CartContext';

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

export default function RootLayout() {
  return (
    // One CartProvider around the whole stack: Home, category and cart screens all share it.
    <CartProvider>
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
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </CartProvider>
  );
}
