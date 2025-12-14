
import { CreateListModal } from "@/components/CreateListModal";
import { EmptyState } from "@/components/EmptyState";
import { JoinListModal } from "@/components/JoinListModal";
import { ListCard } from "@/components/ListCard";
import { api } from "@/convex/_generated/api";
import { colors } from "@/lib/colors";
import { getUserId } from "@/lib/userId";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Check if Convex is properly configured
const isConvexConfigured = !!process.env.EXPO_PUBLIC_CONVEX_URL && 
  process.env.EXPO_PUBLIC_CONVEX_URL !== "https://placeholder.convex.cloud";

// Setup screen component (rendered before hooks)
function SetupScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.loadingContainer}>
        <Text style={styles.setupTitle}>🚀 Setup Required</Text>
        <Text style={styles.setupText}>
          To use this app, you need to set up Convex:
        </Text>
        <Text style={styles.setupCode}>
          1. Run: npx convex dev
        </Text>
        <Text style={styles.setupCode}>
          2. This will generate your Convex URL
        </Text>
        <Text style={styles.setupCode}>
          3. Restart the app
        </Text>
      </View>
    </SafeAreaView>
  );
}

export default function HomeScreen() {
  // Show setup screen if Convex isn't configured
  if (!isConvexConfigured) {
    return <SetupScreen />;
  }

  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [convexError, setConvexError] = useState<string | null>(null);

  useEffect(() => {
    getUserId().then(setUserId);
  }, []);

  // Now we can safely use hooks since we know Convex is configured
  const lists = useQuery(
    api.lists.getUserLists,
    userId ? { userId } : "skip"
  );

  const createList = useMutation(api.lists.createList);
  const joinList = useMutation(api.lists.joinList);

  const handleCreateList = async (name: string, emoji: string, color: string) => {
    if (!userId) return;
    try {
      await createList({ name, emoji, color, userId });
    } catch (error) {
      setConvexError("Failed to create list. Make sure Convex is properly configured.");
    }
  };

  const handleJoinList = async (code: string): Promise<boolean> => {
    if (!userId) return false;
    try {
      const listId = await joinList({ shareCode: code, userId });
      return listId !== null;
    } catch (error) {
      setConvexError("Failed to join list. Make sure Convex is properly configured.");
      return false;
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // The query will automatically refresh
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleAddPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setShowCreateModal(true);
  };

  const ownedLists = lists?.filter((l: any) => l.isOwner) || [];
  const sharedLists = lists?.filter((l: any) => !l.isOwner) || [];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello! 👋</Text>
          <Text style={styles.title}>Your Todo Lists</Text>
        </View>
        <TouchableOpacity
          style={styles.joinButton}
          onPress={() => setShowJoinModal(true)}
        >
          <Ionicons name="link" size={20} color={colors.primary} />
          <Text style={styles.joinButtonText}>Join</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {lists === undefined ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading your lists...</Text>
          </View>
        ) : lists.length === 0 ? (
          <>
            {convexError && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{convexError}</Text>
              </View>
            )}
            <EmptyState
              emoji="📝"
              title="No lists yet"
              subtitle="Create your first todo list to get started, or join a shared list with a code!"
            />
          </>
        ) : (
          <>
            {ownedLists.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>My Lists</Text>
                <View style={styles.listGrid}>
                  {ownedLists.map((list: any) => (
                    <ListCard
                      key={list._id}
                      name={list.name}
                      emoji={list.emoji}
        
              color={list.color}
                      todoCount={list.todoCount}
                      completedCount={list.completedCount}
                      isShared={list.isShared}
                      isOwner={list.isOwner}
                      onPress={() => router.push(`/list/${list._id}`)}
                    />
                  ))}
                </View>
              </View>
            )}

            {sharedLists.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Shared with Me</Text>
                <View style={styles.listGrid}>
                  {sharedLists.map((list: any) => (
                    <ListCard
                      key={list._id}
                      name={list.name}
                      emoji={list.emoji}
                      color={list.color}
                      todoCount={list.todoCount}
                      completedCount={list.completedCount}
                      isShared={list.isShared}
                      isOwner={list.isOwner}
                      onPress={() => router.push(`/list/${list._id}`)}
                    />
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddPress}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <CreateListModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateList}
      />

      <JoinListModal
        visible={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoin={handleJoinList}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  joinButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  joinButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  setupTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 16,
    textAlign: "center",
  },
  setupText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 12,
    textAlign: "center",
    lineHeight: 24,
  },
  setupCode: {
    fontSize: 14,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    color: colors.primary,
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    textAlign: "center",
  },
  errorContainer: {
    backgroundColor: `${colors.error}15`,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  listGrid: {
    gap: 12,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
