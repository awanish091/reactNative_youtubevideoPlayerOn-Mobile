import { Audio } from "expo-av";
import React, { useEffect, useState } from "react";
import {
  Button,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import WheelPickerExpo from "react-native-wheel-picker-expo";

const format = (val: number): string => String(val).padStart(2, "0");

const generateItems = (max: number) =>
  Array.from({ length: max }, (_, i) => ({
    label: format(i),
    value: i,
  }));

type Phase = "in" | "inHold" | "out" | "outHold" | "done";

const App: React.FC = () => {
  const systemTheme = useColorScheme();
  const [theme, setTheme] = useState<"light" | "dark">(
    systemTheme === "dark" ? "dark" : "light"
  );

  const [inTime, setInTime] = useState(4);
  const [inHoldTime, setInHoldTime] = useState(16);
  const [outTime, setOutTime] = useState(8);
  const [outHoldTime, setOutHoldTime] = useState(4);
  const [repeatCount, setRepeatCount] = useState(3);

  const [phase, setPhase] = useState<Phase>("in");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [cyclesLeft, setCyclesLeft] = useState(0);

  const styles = getStyles(theme);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const playBeep = async (count: number) => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require("../../assets/beep.mp3")
      );
      for (let i = 0; i < count; i++) {
        await sound.replayAsync();
        // Wait for beep to finish (adjust 400ms if your beep is longer/shorter)
        await new Promise((r) => setTimeout(r, 400));
      }
      await sound.unloadAsync();
    } catch (e) {
      // ignore sound errors
    }
  };

  const startSequence = async () => {
    setCyclesLeft(repeatCount);
    setPhase("in");
    setTimeLeft(inTime);
    setIsRunning(true);
    await playBeep(1);
  };

  const stopSequence = () => {
    setIsRunning(false);
    setPhase("done");
    setTimeLeft(0);
    setCyclesLeft(0);
  };

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isRunning && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (isRunning && timeLeft === 0) {
      (async () => {
        if (phase === "in") {
          setPhase("inHold");
          setTimeLeft(inHoldTime);
          await playBeep(2);
        } else if (phase === "inHold") {
          setPhase("out");
          setTimeLeft(outTime);
          await playBeep(3);
        } else if (phase === "out") {
          setPhase("outHold");
          setTimeLeft(outHoldTime);
          await playBeep(2);
        } else if (phase === "outHold") {
          if (cyclesLeft > 1) {
            setCyclesLeft((prev) => prev - 1);
            setPhase("in");
            setTimeLeft(inTime);
            await playBeep(1);
          } else {
            stopSequence();
          }
        }
      })();
    }
    return () => clearTimeout(timer);
  }, [
    isRunning,
    timeLeft,
    phase,
    inTime,
    inHoldTime,
    outTime,
    outHoldTime,
    cyclesLeft,
  ]);

  const renderPhaseColumn = (
    label: string,
    value: number,
    onChange: (val: number) => void,
    max: number
  ) => (
    <View style={styles.phaseColumn} key={`${label}-${theme}`}>
      <Text style={styles.phaseLabel}>{label}</Text>
      <WheelPickerExpo
        height={180}
        width={60}
        initialSelectedIndex={value}
        items={generateItems(max)}
        onChange={({ index }) => onChange(index)}
        backgroundColor={theme === "dark" ? "#000000" : "#FFFFFF"}
        selectedStyle={{
          borderColor: theme === "dark" ? "#00BFFF" : "#007BFF",
          borderWidth: 2,
        }}
        renderItem={(item) => (
          <View style={{ paddingVertical: 6 }}>
            <Text
              style={{
                color: theme === "dark" ? "#FFFFFF" : "#000000",
                fontSize: 15,
                fontWeight: "500",
              }}
            >
              {item.label}
            </Text>
          </View>
        )}
      />
    </View>
  );

  const getLabel = (): string => {
    switch (phase) {
      case "in":
        return "INHALE";
      case "inHold":
        return "IN HOLD";
      case "out":
        return "EXHALE";
      case "outHold":
        return "OUT HOLD";
      case "done":
        return "DONE 🎉";
      default:
        return "";
    }
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.iconToggle} onPress={handleToggleTheme}>
        <MaterialCommunityIcons
          name={theme === "dark" ? "weather-sunny" : "weather-night"}
          size={28}
          color={theme === "dark" ? "#FFD700" : "#333333"}
        />
      </Pressable>

      <Text style={styles.title}>BREATH SEQUENCE</Text>

      <View style={styles.pickerRow}>
        {renderPhaseColumn("INHALE", inTime, setInTime, 60)}
        {renderPhaseColumn("IN HOLD", inHoldTime, setInHoldTime, 60)}
        {renderPhaseColumn("EXHALE", outTime, setOutTime, 60)}
        {renderPhaseColumn("OUT HOLD", outHoldTime, setOutHoldTime, 60)}
        {renderPhaseColumn("REPEAT", repeatCount, setRepeatCount, 50)}
      </View>

      <Button
        title={isRunning ? "STOP" : "START"}
        onPress={isRunning ? stopSequence : startSequence}
        disabled={repeatCount === 0}
      />

      {(isRunning || phase === "done") && (
        <View style={styles.statusContainer}>
          <Text style={styles.phase}>{getLabel()}</Text>
          <Text style={styles.timer}>{format(timeLeft)}</Text>
          <Text style={styles.remaining}>Cycles Left: {cyclesLeft}</Text>
        </View>
      )}
    </View>
  );
};

const getStyles = (theme: "light" | "dark") =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme === "dark" ? "#000000" : "#FFFFFF",
      padding: 20,
    },
    iconToggle: {
      position: "absolute",
      top: 40,
      right: 20,
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme === "dark" ? "#222222" : "#EEEEEE",
    },
    title: {
      fontSize: 26,
      fontWeight: "bold",
      marginBottom: 20,
      color: theme === "dark" ? "#00FFCC" : "#007BFF",
    },
    pickerRow: {
      flexDirection: "row",
      justifyContent: "space-around",
      alignItems: "flex-start",
      marginBottom: 20,
      width: "100%",
    },
    phaseColumn: {
      alignItems: "center",
      marginHorizontal: 4,
    },
    phaseLabel: {
      fontSize: 16,
      fontWeight: "600",
      marginBottom: 8,
      color: theme === "dark" ? "#FFFFFF" : "#000000",
    },
    phase: {
      fontSize: 22,
      fontWeight: "700",
      color: theme === "dark" ? "#00FFCC" : "#007BFF",
      marginTop: 30,
    },
    timer: {
      fontSize: 60,
      fontWeight: "bold",
      color: theme === "dark" ? "#FFFFFF" : "#000000",
    },
    remaining: {
      fontSize: 16,
      marginTop: 10,
      color: theme === "dark" ? "#999999" : "#444444",
    },
    statusContainer: {
      alignItems: "center",
    },
  });

export default App;
