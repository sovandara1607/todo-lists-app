

import { authClient } from "@/lib/auth-client";
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Get Convex URL from environment
// To set this up, run: npx convex dev
// This will create a .env.local file with your Convex URL
const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;

if (!convexUrl) {
  console.warn(
    "⚠️ EXPO_PUBLIC_CONVEX_URL is not set. " +
    "Run 'npx convex dev' to set up Convex and get your deployment URL."
  );
}

// Use a placeholder URL if not set (will show connection errors until properly configured)
const convex = new ConvexReactClient(
  convexUrl || "https://placeholder.convex.cloud",
  {
    unsavedChangesWarning: false,
  }
);

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ConvexProvider client={convex}>
        <ConvexBetterAuthProvider client={convex} authClient={authClient}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="list/[id]" />
          </Stack>
        </ConvexBetterAuthProvider>
      </ConvexProvider>
    </SafeAreaProvider>
  );
}
