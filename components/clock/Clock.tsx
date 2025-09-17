import React, { useEffect, useState } from "react";
import {
  Button,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import WheelPickerExpo from "react-native-wheel-picker-expo";

const format = (val: number): string => String(val).padStart(2, "0");

type WheelProps = {
  value: number;
  max: number;
  onChange: (val: number) => void;
  theme: "light" | "dark";
};

const NumberWheel: React.FC<WheelProps> = ({ value, max, onChange, theme }) => {
  const items = Array.from({ length: max }, (_, i) => ({
    label: format(i),
    value: i,
  }));

  return (
    <WheelPickerExpo
      height={160}
      width={85}
      initialSelectedIndex={value}
      items={items}
      onChange={({ index }) => onChange(index)}
      backgroundColor={theme === "dark" ? "#000000" : "#FFFFFF"}
      selectedStyle={{
        borderColor: theme === "dark" ? "#00BFFF" : "#007BFF",
        borderWidth: 2,
      }}
    />
  );
};

const TimerApp: React.FC = () => {
  const systemTheme = useColorScheme();
  const [theme, setTheme] = useState<"light" | "dark">(
    systemTheme === "dark" ? "dark" : "light"
  );

  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  //   const [hours2, setHours2] = useState<number>(0);
  //   const [minutes2, setMinutes2] = useState<number>(0);
  //   const [seconds2, setSeconds2] = useState<number>(0);
  //   const [timeLeft2, setTimeLeft2] = useState<number>(0);
  //   const [isRunning2, setIsRunning2] = useState<boolean>(false);

  const styles = getStyles(theme);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const toggleTimer = () => {
    if (isRunning) {
      setIsRunning(false);
      setTimeLeft(0);
    } else {
      const total = hours * 3600 + minutes * 60 + seconds;
      if (total > 0) {
        setTimeLeft(total);
        setIsRunning(true);
      }
    }
  };

  //   const toggleTimer2 = () => {
  //     if (isRunning2) {
  //       setIsRunning2(false);
  //       setTimeLeft2(0);
  //     } else {
  //       const total = hours2 * 3600 + minutes2 * 60 + seconds2;
  //       if (total > 0) {
  //         setTimeLeft2(total);
  //         setIsRunning2(true);
  //       }
  //     }
  //   };

  useEffect(() => {
    let timer: number;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  //   useEffect(() => {
  //     let timer2: number;
  //     if (isRunning2 && timeLeft2 > 0) {
  //       timer2 = setInterval(() => setTimeLeft2((prev) => prev - 1), 1000);
  //     } else if (timeLeft2 === 0 && isRunning2) {
  //       setIsRunning2(false);
  //     }
  //     return () => clearInterval(timer2);
  //   }, [isRunning2, timeLeft2]);

  return (
    <View style={styles.container}>
      <Pressable style={styles.themeToggle} onPress={toggleTheme}>
        <Text style={styles.themeToggleText}>
          Switch to {theme === "dark" ? "Light" : "Dark"} Mode
        </Text>
      </Pressable>

      <Text style={styles.title}>TIMER</Text>
      <View style={styles.pickerRow}>
        <NumberWheel
          value={hours}
          max={100}
          onChange={setHours}
          theme={theme}
        />
        <Text style={styles.colon}>:</Text>
        <NumberWheel
          value={minutes}
          max={60}
          onChange={setMinutes}
          theme={theme}
        />
        <Text style={styles.colon}>:</Text>
        <NumberWheel
          value={seconds}
          max={60}
          onChange={setSeconds}
          theme={theme}
        />
      </View>
      <Button title={isRunning ? "STOP" : "START"} onPress={toggleTimer} />
      {timeLeft > 0 && (
        <Text style={styles.countdown}>
          {format(Math.floor(timeLeft / 3600))}:
          {format(Math.floor((timeLeft % 3600) / 60))}:{format(timeLeft % 60)}
        </Text>
      )}
      {/* <View style={styles.pickerRow}>
        <NumberWheel
          value={hours2}
          max={100}
          onChange={setHours2}
          theme={theme}
        />
        <Text style={styles.colon}>:</Text>
        <NumberWheel
          value={minutes2}
          max={60}
          onChange={setMinutes2}
          theme={theme}
        />
        <Text style={styles.colon}>:</Text>
        <NumberWheel
          value={seconds2}
          max={60}
          onChange={setSeconds2}
          theme={theme}
        />
      </View>
      <Button title={isRunning2 ? "STOP" : "START"} onPress={toggleTimer2} />
      {timeLeft2 > 0 && (
        <Text style={styles.countdown}>
          {format(Math.floor(timeLeft2 / 3600))}:
          {format(Math.floor((timeLeft2 % 3600) / 60))}:{format(timeLeft2 % 60)}
        </Text>
      )} */}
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
    },
    themeToggle: {
      position: "absolute",
      top: 40,
      right: 20,
      padding: 10,
      backgroundColor: theme === "dark" ? "#000000" : "#FFFFFF",
      borderRadius: 6,
    },
    themeToggleText: {
      color: theme === "dark" ? "#FFFFFF" : "#000000",
      fontWeight: "600",
    },
    title: {
      fontSize: 28,
      fontWeight: "bold",
      marginBottom: 20,
      color: theme === "dark" ? "#FFFFFF" : "#000000",
    },
    pickerRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 30,
      backgroundColor: theme === "dark" ? "#000000" : "#FFFFFF",
      color: theme === "dark" ? "#FFFFFF" : "#000000",
    },
    colon: {
      fontSize: 24,
      fontWeight: "bold",
      marginHorizontal: 5,
      color: theme === "dark" ? "#FFFFFF" : "#000000",
    },
    countdown: {
      fontSize: 48,
      fontWeight: "bold",
      color: theme === "dark" ? "#FFFFFF" : "#000000",
      marginTop: 10,
    },
  });

export default TimerApp;
