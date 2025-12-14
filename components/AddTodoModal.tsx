

import { colors } from "@/lib/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface AddTodoModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (text: string, priority: "low" | "medium" | "high", dueDate?: number) => void;
  listColor: string;
}

export function AddTodoModal({
  visible,
  onClose,
  onAdd,
  listColor,
}: AddTodoModalProps) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const handleAdd = () => {
    if (text.trim()) {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      onAdd(text.trim(), priority, selectedDate?.getTime());
      setText("");
      setPriority("medium");
      setSelectedDate(null);
      onClose();
    }
  };

  const handlePrioritySelect = (p: "low" | "medium" | "high") => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    setPriority(p);
  };

  const quickDates = [
    { label: "Today", date: new Date() },
    {
      label: "Tomorrow",
      date: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    {
      label: "Next Week",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.container}>
          <View style={[styles.handle, { backgroundColor: listColor }]} />

          <Text style={styles.title}>Add New Task ✨</Text>

          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            placeholderTextColor={colors.textMuted}
            value={text}
            onChangeText={setText}
            autoFocus
            multiline
            maxLength={200}
          />

          <Text style={styles.sectionTitle}>Priority</Text>
          <View style={styles.priorityContainer}>
            {(["low", "medium", "high"] as const).map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityButton,
                  priority === p && styles.priorityButtonActive,
                  priority === p && {
                    backgroundColor:
                      p === "high"
                        ? colors.priorityHigh
                        : p === "medium"
                        ? colors.priorityMedium
                        : colors.priorityLow,
                  },
                ]}
                onPress={() => handlePrioritySelect(p)}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    priority === p && styles.priorityButtonTextActive,
                  ]}
                >
                  {p === "high" ? "🔥 High" : p === "medium" ? "⚡ Medium" : "🌱 Low"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Due Date (Optional)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.dateScroll}
          >
            <TouchableOpacity
              style={[
                styles.dateButton,
                !selectedDate && styles.dateButtonActive,
              ]}
              onPress={() => setSelectedDate(null)}
            >
              <Text
                style={[
                  styles.dateButtonText,
                  !selectedDate && styles.dateButtonTextActive,
                ]}
              >
                No Date
              </Text>
            </TouchableOpacity>
            {quickDates.map((qd) => (
              <TouchableOpacity
                key={qd.label}
                style={[
                  styles.dateButton,
                  selectedDate?.toDateString() === qd.date.toDateString() &&
                    styles.dateButtonActive,
                ]}
                onPress={() => setSelectedDate(qd.date)}
              >
                <Text
                  style={[
                    styles.dateButtonText,
                    selectedDate?.toDateString() === qd.date.toDateString() &&
                      styles.dateButtonTextActive,
                  ]}
                >
                  {qd.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.addButton,
                { backgroundColor: listColor },
                !text.trim() && styles.addButtonDisabled,
              ]}
              onPress={handleAdd}
              disabled={!text.trim()}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  container: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 20,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    minHeight: 60,
    maxHeight: 120,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  priorityContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: "center",
  },
  priorityButtonActive: {
    transform: [{ scale: 1.02 }],
  },
  priorityButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  priorityButtonTextActive: {
    color: "#FFFFFF",
  },
  dateScroll: {
    marginBottom: 24,
  },
  dateButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.background,
    marginRight: 10,
  },
  dateButtonActive: {
    backgroundColor: colors.primary,
  },
  dateButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  dateButtonTextActive: {
    color: "#FFFFFF",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  addButton: {
    flex: 2,
    flexDirection: "row",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

