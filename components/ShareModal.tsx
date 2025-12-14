

import { colors } from "@/lib/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
    Modal,
    Platform,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

interface ShareModalProps {
  visible: boolean;
  onClose: () => void;
  shareCode: string | null;
  listName: string;
  onEnableSharing: () => void;
  onDisableSharing: () => void;
  isShared: boolean;
}

export function ShareModal({
  visible,
  onClose,
  shareCode,
  listName,
  onEnableSharing,
  onDisableSharing,
  isShared,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);


  const handleCopyCode = async () => {
    if (shareCode) {
      await Clipboard.setStringAsync(shareCode);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (shareCode) {
      try {
        await Share.share({
          message: `Join my "${listName}" todo list! Use code: ${shareCode}`,
        });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.container}>
          <View style={styles.handle} />

          <View style={styles.iconContainer}>
            <Ionicons name="people" size={40} color={colors.primary} />
          </View>

          <Text style={styles.title}>Share "{listName}"</Text>
          <Text style={styles.subtitle}>
            Invite others to collaborate on this list in real-time
          </Text>

          {isShared && shareCode ? (
            <>
              <View style={styles.codeContainer}>
                <Text style={styles.codeLabel}>Share Code</Text>
                <View style={styles.codeBox}>
                  <Text style={styles.code}>{shareCode}</Text>
                  <TouchableOpacity
                    style={styles.copyButton}
                    onPress={handleCopyCode}
                  >
                    <Ionicons
                      name={copied ? "checkmark" : "copy-outline"}
                      size={20}
                      color={copied ? colors.success : colors.primary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={styles.shareButton}
                onPress={handleShare}
              >
                <Ionicons name="share-outline" size={20} color="#FFFFFF" />
                <Text style={styles.shareButtonText}>Share with Friends</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.disableButton}
                onPress={onDisableSharing}
              >
                <Ionicons name="lock-closed-outline" size={18} color={colors.error} />
                <Text style={styles.disableButtonText}>Disable Sharing</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={styles.enableButton}
              onPress={onEnableSharing}
            >
              <Ionicons name="link-outline" size={20} color="#FFFFFF" />
              <Text style={styles.enableButtonText}>Enable Sharing</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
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
    alignItems: "center",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  codeContainer: {
    width: "100%",
    marginBottom: 20,
  },
  codeLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  codeBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
  },
  code: {
    flex: 1,
    fontSize: 28,
    fontWeight: "700",
    color: colors.primary,
    letterSpacing: 4,
    textAlign: "center",
  },
  copyButton: {
    padding: 8,
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    width: "100%",
    gap: 8,
    marginBottom: 12,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  disableButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
    marginBottom: 8,
  },
  disableButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.error,
  },
  enableButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    width: "100%",
    gap: 8,
    marginBottom: 16,
  },
  enableButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  closeButton: {
    paddingVertical: 12,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: colors.textSecondary,
  },
});

