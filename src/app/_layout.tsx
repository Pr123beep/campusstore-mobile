import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import SessionLifecycle from '@/components/SessionLifecycle';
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

// Root Stack: the (tabs) group (Home / Explore) is its first screen, and detail screens such as
// category/[id] are pushed on top of it, so they get a header with a Back button.
// CartProvider wraps the whole Stack exactly once, so every screen shares one basket and it is not
// reset when a screen is pushed or popped. SessionLifecycle (A19) sits inside it: it runs the native
// token-refresh lifecycle and empties the basket on every sign-out.
export default function RootLayout() {
  return (
    <CartProvider>
      <SessionLifecycle />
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
          {/* Singular: at most ONE cart screen in the history. Without it, a quick double tap on
              View Cart pushed /cart twice, and Back led to a second copy of the cart (A15 fix). */}
          <Stack.Screen name="cart" options={{ title: 'My Cart' }} dangerouslySingular />
          {/* Account form (A16). Singular for the same reason as the cart. */}
          <Stack.Screen name="signup" options={{ title: 'Account' }} dangerouslySingular />
          <Stack.Screen name="profile" options={{ title: 'Profile' }} dangerouslySingular />
        </Stack>
      </ThemeProvider>
    </CartProvider>
  );
}
