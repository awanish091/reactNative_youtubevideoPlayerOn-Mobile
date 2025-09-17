import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Dimensions,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";

const screenWidth = Dimensions.get("window").width;
const screenHeight = Dimensions.get("window").height;

export default function VideoPlayerScreen() {
  const { videoId } = useLocalSearchParams<{ videoId: string }>();
  const router = useRouter();

  if (!videoId) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>⚠️ No video selected</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const videoUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  const fullScreenUrl = `https://www.youtube.com/watch?v=${videoId}`;

  return (
    <View style={styles.container}>
      <View style={styles.videoWrapper}>
        {Platform.OS === "web" ? (
          <iframe
            src={videoUrl}
            width="100%"
            height="100%"
            style={{ border: 0, borderRadius: 10 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <WebView
            source={{ uri: videoUrl }}
            javaScriptEnabled
            domStorageEnabled
            allowsFullscreenVideo
            style={styles.webview}
          />
        )}
      </View>

      <View style={styles.details}>
        <Text style={styles.title}>Video ID: {videoId}</Text>
        <Text style={styles.description}>
          This is a sample description. You can enhance this by fetching
          metadata from the YouTube Data API.
        </Text>

        <TouchableOpacity
          style={styles.fullscreenButton}
          onPress={() => Linking.openURL(fullScreenUrl)}
        >
          <Text style={styles.fullscreenButtonText}>
            🔗 Watch Fullscreen on YouTube
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  videoWrapper: {
    width: "100%",
    maxWidth: 800,
    height: screenHeight * 0.35,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#000",
    marginBottom: 20,
  },
  webview: {
    width: "100%",
    height: "100%",
  },
  details: {
    width: "100%",
    maxWidth: 800,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: "#555",
    marginBottom: 20,
  },
  fullscreenButton: {
    backgroundColor: "#007aff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  fullscreenButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: "#f00",
    marginBottom: 10,
  },
  backButton: {
    marginTop: 10,
    padding: 10,
  },
  backButtonText: {
    fontSize: 16,
    color: "#007aff",
  },
});
