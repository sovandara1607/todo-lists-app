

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

interface ListCardProps {
  name: string;
  emoji: string;
  color: string;
  todoCount: number;
  completedCount: number;
  isShared: boolean;
  isOwner: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

export function ListCard({
  name,
  emoji,
  color,
  todoCount,
  completedCount,
  isShared,
  isOwner,
  onPress,
  onLongPress,
}: ListCardProps) {
  const progress = todoCount > 0 ? completedCount / todoCount : 0;
  const remaining = todoCount - completedCount;

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  const handleLongPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onLongPress?.();
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
    >
      <View style={[styles.colorBar, { backgroundColor: color }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.emoji}>{emoji}</Text>
          <View style={styles.badges}>
            {isShared && (
              <View style={styles.badge}>
                <Ionicons name="people" size={12} color={colors.primary} />
              </View>
            )}
            {!isOwner && (
              <View style={[styles.badge, styles.collaboratorBadge]}>
                <Ionicons name="link" size={12} color={colors.textSecondary} />
              </View>
            )}
          </View>
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <View style={styles.footer}>
          <View style={styles.progressContainer}>
 
           <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress * 100}%`, backgroundColor: color },
                ]}
              />
            </View>
          </View>
          <Text style={styles.count}>
            {remaining === 0 && todoCount > 0
              ? "All done! ✨"
              : `${remaining} remaining`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: "row",
  },
  colorBar: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  emoji: {
    fontSize: 32,
  },
  badges: {
    flexDirection: "row",
    gap: 6,
  },
  badge: {
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  collaboratorBadge: {
    backgroundColor: colors.borderLight,
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 12,
  },
  footer: {
    gap: 6,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: colors.borderLight,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  count: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});

