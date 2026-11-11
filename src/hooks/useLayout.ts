import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getWindowLayout } from '../layout/metrics';
export function useLayout() {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return {
    ...getWindowLayout(width, height, fontScale),
    width,
    height,
    fontScale,
    insets,
  };
}
