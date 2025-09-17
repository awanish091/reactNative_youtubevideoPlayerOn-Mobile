import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { fetchLinksFromColumn } from "../../utils/fetchLinks";

const screenWidth = Dimensions.get("window").width;

const getYouTubeID = (url: string): string | null => {
  const match = url.match(
    /(?:youtube\.com\/.*[?&]v=|youtu\.be\/|youtube\.com\/embed\/)([^?&]+)/
  );
  return match ? match[1] : null;
};

export default function CategoryVideoScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const router = useRouter();

  const [videoLinks, setVideoLinks] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadVideos = async () => {
      if (!category || !/^[A-Z]$/i.test(category)) {
        console.warn("❌ Invalid category param:", category);
        setVideoLinks([]);
        setLoading(false);
        return;
      }

      try {
        const links = await fetchLinksFromColumn(category.toUpperCase());
        setVideoLinks(links);
      } catch (error) {
        console.error("Failed to fetch videos:", error);
        setVideoLinks([]);
      } finally {
        setLoading(false);
      }
    };

    loadVideos();
  }, [category]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007aff" />
        <Text style={{ marginTop: 10 }}>Loading videos...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>
        Videos in Category {category?.toUpperCase()}
      </Text>

      {videoLinks.length === 0 && (
        <Text style={styles.noData}>No videos found in this category.</Text>
      )}

      {videoLinks.map((link, index) => {
        const id = getYouTubeID(link);
        if (!id) return null;

        return (
          <TouchableOpacity
            key={index}
            style={styles.thumbnailWrapper}
            onPress={() => router.push(`/video/${id}`)}
          >
            <Image
              source={{ uri: `https://img.youtube.com/vi/${id}/0.jpg` }}
              style={styles.thumbnail}
            />
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: 20,
    paddingBottom: 40,
    maxWidth: 800,
    alignSelf: "center",
    width: "100%",
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  noData: {
    fontSize: 16,
    color: "#888",
    marginTop: 20,
  },
  thumbnailWrapper: {
    width: "100%",
    maxWidth: screenWidth * 0.95,
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    backgroundColor: "#fff",
  },
  thumbnail: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
});
