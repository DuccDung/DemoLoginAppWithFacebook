import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  StyleSheet,
  View,
  Button,
  Alert,
  Modal,
  Text,
  Image,
  Pressable,
} from "react-native";
import app from "./firebaseSetup";

import {
  getAuth,
  FacebookAuthProvider,
  signInWithCredential,
} from "firebase/auth";

import { AccessToken, LoginManager } from "react-native-fbsdk-next";

export default function App() {
  const [successUser, setSuccessUser] = useState(null);

  console.log("App is running");

  const signInWithFacebook = async () => {
    try {
      const result = await LoginManager.logInWithPermissions([
        "public_profile",
      ]);

      if (result.isCancelled) {
        console.log("User cancelled login");
        return;
      }

      const data = await AccessToken.getCurrentAccessToken();

      if (!data) {
        throw new Error("Something went wrong obtaining access token");
      }

      const auth = getAuth(app);

      const credential = FacebookAuthProvider.credential(
        data.accessToken.toString(),
      );

      const userCredential = await signInWithCredential(auth, credential);

      console.log("Firebase user:", userCredential.user);

      setSuccessUser({
        name:
          userCredential.user.displayName ||
          userCredential.user.email ||
          "Facebook user",
        photoURL: userCredential.user.photoURL,
      });
    } catch (error) {
      console.log("Facebook login error:", error);
      Alert.alert(
        "Login failed",
        error instanceof Error ? error.message : "Please try again",
      );
    }
  };

  const closeSuccessPopup = () => {
    setSuccessUser(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttonWrapper}>
        <Button title="Login with Facebook" onPress={signInWithFacebook} />
      </View>

      <Modal
        transparent
        animationType="fade"
        visible={Boolean(successUser)}
        onRequestClose={closeSuccessPopup}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {successUser?.photoURL ? (
              <Image
                source={{ uri: successUser.photoURL }}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarInitial}>
                  {successUser?.name?.charAt(0)?.toUpperCase() || "F"}
                </Text>
              </View>
            )}

            <Text style={styles.modalTitle}>Login successful</Text>
            <Text style={styles.modalMessage}>
              Welcome, {successUser?.name}
            </Text>

            <Pressable style={styles.closeButton} onPress={closeSuccessPopup}>
              <Text style={styles.closeButtonText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonWrapper: {
    marginBottom: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalContent: {
    width: "100%",
    maxWidth: 320,
    borderRadius: 8,
    backgroundColor: "#fff",
    padding: 24,
    alignItems: "center",
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: 16,
    backgroundColor: "#e5e7eb",
  },
  avatarPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#111827",
    fontSize: 32,
    fontWeight: "700",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 16,
    color: "#374151",
    textAlign: "center",
    marginBottom: 20,
  },
  closeButton: {
    width: "100%",
    borderRadius: 6,
    backgroundColor: "#1877f2",
    paddingVertical: 12,
    alignItems: "center",
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
