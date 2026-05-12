import { ScrollView } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ScreenScrollView({ children, contentContainerStyle, ...props }) {
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      {...props}
      contentContainerStyle={[
        {
          paddingBottom: tabBarHeight + Math.max(insets.bottom, 12) + 12,
        },
        contentContainerStyle,
      ]}
    >
      {children}
    </ScrollView>
  );
}
