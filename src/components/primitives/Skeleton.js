/**
 * <Skeleton> — shimmer placeholder, replaces ActivityIndicator on lists.
 *
 * Taste-skill rule 5: "Skeletal loaders matching layout sizes (avoid generic
 * circular spinners)". Uses Reanimated to pulse opacity on a worklet.
 */

import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { SEMANTIC_COLORS, RADIUS } from '../../theme';

export const Skeleton = ({ width = '100%', height = 16, radius = RADIUS.sm, style }) => {
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    return () => cancelAnimation(opacity);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        styles.base,
        { width, height, borderRadius: radius },
        animatedStyle,
        style,
      ]}
    />
  );
};

export const SkeletonRow = ({ count = 3, gap = 12, ...rest }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <Skeleton key={i} style={{ marginBottom: gap }} {...rest} />
    ))}
  </>
);

const styles = StyleSheet.create({
  base: {
    backgroundColor: SEMANTIC_COLORS.surfaceSunken,
  },
});

export default Skeleton;
