
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const USER_ID_KEY = "todo_app_user_id";

// Generate a simple unique ID
function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Get or create a persistent user ID
export async function getUserId(): Promise<string> {
  if (Platform.OS === "web") {
    // Use localStorage for web
    let userId = localStorage.getItem(USER_ID_KEY);
    if (!userId) {
      userId = generateUserId();
      localStorage.setItem(USER_ID_KEY, userId);
    }
    return userId;
  } else {
    // Use SecureStore for native
    let userId = await SecureStore.getItemAsync(USER_ID_KEY);
    if (!userId) {
      userId = generateUserId();
      await SecureStore.setItemAsync(USER_ID_KEY, userId);
    }
    return userId;
  }
}

