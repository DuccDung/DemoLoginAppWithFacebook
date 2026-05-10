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
import googleServices from "./google-services.json";

import {
  getAuth,
  FacebookAuthProvider,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";

import { AccessToken, LoginManager } from "react-native-fbsdk-next";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

const getGoogleWebClientId = () => {
  const firebaseClient = googleServices.client?.[0];
  const oauthClients = [
    ...(firebaseClient?.oauth_client || []),
    ...(firebaseClient?.services?.appinvite_service?.other_platform_oauth_client ||
      []),
  ];

  return oauthClients.find((client) => client.client_type === 3)?.client_id;
};

const googleWebClientId = getGoogleWebClientId();

if (googleWebClientId) {
  GoogleSignin.configure({
    webClientId: googleWebClientId,
  });
}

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

  const signInWithGoogle = async () => {
    try {
      if (!googleWebClientId) {
        throw new Error(
          "Missing Google web client ID. Download google-services.json again from Firebase after adding SHA-1.",
        );
      }

      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const response = await GoogleSignin.signIn();

      if (response.type === "cancelled") {
        console.log("User cancelled Google login");
        return;
      }

      const { idToken, user } = response.data;

      if (!idToken) {
        throw new Error(
          "Google did not return an idToken. Check SHA-1 and Web client ID in Firebase.",
        );
      }

      const auth = getAuth(app);
      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);

      console.log("Firebase Google user:", userCredential.user);

      setSuccessUser({
        name:
          userCredential.user.displayName ||
          userCredential.user.email ||
          user.name ||
          "Google user",
        photoURL: userCredential.user.photoURL || user.photo,
      });
    } catch (error) {
      console.log("Google login error:", error);
      Alert.alert(
        "Google login failed",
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
      <View style={styles.buttonWrapper}>
        <Button title="Login with Google" onPress={signInWithGoogle} />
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
