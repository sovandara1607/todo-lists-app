

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { colors } from "@/lib/colors";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";

interface TodoItemProps {
  text: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  dueDate?: number;
  onToggle: () => void;
  onDelete: () => void;
  listColor: string;
}

export function TodoItem({
  text,
  completed,
  priority,
  dueDate,
  onToggle,
  onDelete,
  listColor,
}: TodoItemProps) {
  const handleToggle = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(
        completed
          ? Haptics.ImpactFeedbackStyle.Light
          : Haptics.ImpactFeedbackStyle.Medium
      );
    }
    onToggle();
  };

  const handleDelete = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    onDelete();
  };

  const getPriorityColor = () => {
    switch (priority) {
      case "high":
        return colors.priorityHigh;
      case "medium":
        return colors.priorityMedium;
      case "low":
        return colors.priorityLow;
    }
  };

  const formatDueDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const isOverdue =
    dueDate && !completed && new Date(dueDate) < new Date();

  return (
    <View style={[styles.container, completed && styles.completedContainer]}>
      <TouchableOpacity
        style={styles.checkbox}
        onPress={handleToggle}
        activeOpacity={0.7}
      >
        <View
          style={[
   
         styles.checkboxInner,
            completed && { backgroundColor: listColor, borderColor: listColor },
            !completed && { borderColor: listColor },
          ]}
        >
          {completed && (
            <Ionicons name="checkmark" size={14} color="#FFFFFF" />
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text
          style={[styles.text, completed && styles.completedText]}
          numberOfLines={2}
        >
          {text}
        </Text>
        <View style={styles.meta}>
          {!completed && (
            <View
              style={[
                styles.priorityBadge,
                { backgroundColor: `${getPriorityColor()}20` },
              ]}
            >
              <View
                style={[
                  styles.priorityDot,
                  { backgroundColor: getPriorityColor() },
                ]}
              />
              <Text
                style={[styles.priorityText, { color: getPriorityColor() }]}
              >
                {priority}
              </Text>
            </View>
          )}
          {dueDate && (
            <View
              style={[
                styles.dueDateBadge,
                isOverdue ? styles.overdueBadge : undefined,
              ]}
            >
              <Ionicons
                name="calendar-outline"
                size={12}
                color={isOverdue ? colors.error : colors.textSecondary}
              />
              <Text
                style={[
                  styles.dueDateText,
                  isOverdue ? styles.overdueText : undefined,
                ]}
              >
                {formatDueDate(dueDate)}
              </Text>
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleDelete}
        activeOpacity={0.7}
      >
        <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  completedContainer: {
    opacity: 0.7,
    backgroundColor: colors.surfaceHover,
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  text: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 22,
    marginBottom: 6,
  },
  completedText: {
    textDecorationLine: "line-through",
    color: colors.textMuted,
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "capitalize",
  },
  dueDateBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.borderLight,
    gap: 4,
  },
  overdueBadge: {
    backgroundColor: `${colors.error}15`,
  },
  dueDateText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  overdueText: {
    color: colors.error,
    fontWeight: "500",
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
});

