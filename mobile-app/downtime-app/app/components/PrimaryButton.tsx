import {
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";

type Props = {
  title: string;
  onPress: () => void;
  small?: boolean; // ✅ ADD THIS
};

export default function PrimaryButton({
  title,
  onPress,
  small = false,
}: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        small && styles.smallButton,
      ]}
    >
      <Text
        style={[
          styles.text,
          small && styles.smallText,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  text: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  smallText: {
    fontSize: 13,
  },
});
