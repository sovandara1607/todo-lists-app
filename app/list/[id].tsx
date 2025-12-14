

import { AddTodoModal } from "@/components/AddTodoModal";
import { EmptyState } from "@/components/EmptyState";
import { ShareModal } from "@/components/ShareModal";
import { TodoItem } from "@/components/TodoItem";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { colors } from "@/lib/colors";
import { getUserId } from "@/lib/userId";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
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

export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    getUserId().then(setUserId);
  }, []);

  const listId = id as Id<"lists">;
  const list = useQuery(api.lists.getList, { listId });
  const todos = useQuery(api.todos.getListTodos, { listId });
  const collaborators = useQuery(api.lists.getCollaborators, { listId });

  const createTodo = useMutation(api.todos.createTodo);
  const toggleTodo = useMutation(api.todos.toggleTodo);
  const deleteTodo = useMutation(api.todos.deleteTodo);
  const clearCompleted = useMutation(api.todos.clearCompleted);
  const enableSharing = useMutation(api.lists.enableSharing);
  const disableSharing = useMutation(api.lists.disableSharing);
  const deleteList = useMutation(api.lists.deleteList);

  const handleAddTodo = async (
    text: string,
    priority: "low" | "medium" | "high",
    dueDate?: number
  ) => {
    if (!userId) return;
    await createTodo({ listId, text, priority, dueDate, userId });
  };

  const handleToggleTodo = async (todoId: Id<"todos">) => {
    await toggleTodo({ todoId });
  };

  const handleDeleteTodo = async (todoId: Id<"todos">) => {
    await deleteTodo({ todoId });
  };

  const handleClearCompleted = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await clearCompleted({ listId });
  };

  const handleEnableSharing = async () => {
    await enableSharing({ listId });
  };

  const handleDisableSharing = async () => {
    await disableSharing({ listId });
  };

  const handleDeleteList = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    await deleteList({ listId });
    router.back();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleAddPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setShowAddModal(true);
  };

  if (!list) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isOwner = list.createdBy === userId;
  const incompleteTodos = todos?.filter((t: any) => !t.completed) || [];
  const completedTodos = todos?.filter((t: any) => t.completed) || [];
  const progress = todos && todos.length > 0 
    ? completedTodos.length / todos.length 
    : 0;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          {isOwner && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => setShowShareModal(true)}
            >
              <Ionicons
                name={list.isShared ? "people" : "person-add-outline"}
                size={22}
                color={list.isShared ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>
          )}
          {isOwner && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleDeleteList}
            >
              <Ionicons name="trash-outline" size={22} color={colors.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.listHeader}>
        <View style={[styles.emojiContainer, { backgroundColor: `${list.color}20` }]}>
          <Text style={styles.emoji}>{list.emoji}</Text>
        </View>
        <Text style={styles.listName}>{list.name}</Text>
        
        {list.isShared && collaborators && collaborators.length > 0 && (
          <View style={styles.collaboratorsRow}>
            <Ionicons name="people" size={14} color={colors.textSecondary} />
            <Text style={styles.collaboratorsText}>
              {collaborators.length + 1} collaborator{collaborators.length > 0 ? "s" : ""}
            </Text>
          </View>
        )}

        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%`, backgroundColor: list.color },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {completedTodos.length} of {todos?.length || 0} completed
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={list.color}
          />
        }
      >
        {todos === undefined ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading tasks...</Text>
          </View>
        ) : todos.length === 0 ? (
          <EmptyState
            emoji="✨"
            title="No tasks yet"
            subtitle="Add your first task to get started!"
          />
        ) : (
          <>
            {incompleteTodos.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  To Do ({incompleteTodos.length})
                </Text>
                {incompleteTodos.map((todo: any) => (
                  <TodoItem
                    key={todo._id}
                    text={todo.text}
                    completed={todo.completed}
                    priority={todo.priority}
                    dueDate={todo.dueDate}
                    onToggle={() => handleToggleTodo(todo._id)}
                    onDelete={() => handleDeleteTodo(todo._id)}
                    listColor={list.color}
                  />
                ))}
              </View>
            )}

            {completedTodos.length > 0 && (
              <View style={styles.section}>
                <View style={styles.completedHeader}>
                  <Text style={styles.sectionTitle}>
                    Completed ({completedTodos.length})
                  </Text>
                  <TouchableOpacity onPress={handleClearCompleted}>
                    <Text style={styles.clearButton}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                {completedTodos.map((todo: any) => (
                  <TodoItem
                    key={todo._id}
                    text={todo.text}
                    completed={todo.completed}
                    priority={todo.priority}
                    dueDate={todo.dueDate}
                    onToggle={() => handleToggleTodo(todo._id)}
                    onDelete={() => handleDeleteTodo(todo._id)}
                    listColor={list.color}
                  />
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: list.color }]}
        onPress={handleAddPress}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <AddTodoModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddTodo}
        listColor={list.color}
      />

      <ShareModal
        visible={showShareModal}
        onClose={() => setShowShareModal(false)}
        shareCode={list.shareCode || null}
        listName={list.name}
        isShared={list.isShared}
        onEnableSharing={handleEnableSharing}
        onDisableSharing={handleDisableSharing}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    padding: 8,
  },
  listHeader: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emojiContainer: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emoji: {
    fontSize: 36,
  },
  listName: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  collaboratorsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  collaboratorsText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  progressSection: {
    width: "100%",
    maxWidth: 300,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.borderLight,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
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
    paddingTop: 60,
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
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
  completedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  clearButton: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.primary,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

