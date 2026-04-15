/**
 * <Button> primitive — variant + size, Reanimated press feedback,
 * accessibility-labelled by default.
 *
 * Variants: primary | secondary | ghost | danger | link
 * Sizes:    sm | md | lg
 *
 * Press feedback is a spring-driven scale (taste-skill rule: tactile feedback,
 * no linear easing). Label comes from `label` or `children`.
 *
 * Accessibility: label is required either via `accessibilityLabel` or `label`.
 * We warn in dev if neither is provided so nobody ships unlabeled buttons.
 */

import React from 'react';
import { Pressable, View, ActivityIndicator, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  SIZE,
  TEXT,
  BORDER_WIDTH,
} from '../../theme';
import { Text } from './Text';

const SIZE_MAP = {
  sm: { height: 36, paddingHorizontal: SPACING.md, fontSize: 14 },
  md: { height: SIZE.button.height, paddingHorizontal: SPACING.lg, fontSize: 16 },
  lg: { height: 56, paddingHorizontal: SPACING.xl, fontSize: 17 },
};

const variantStyles = (variant) => {
  switch (variant) {
    case 'primary':
      return {
        container: {
          backgroundColor: SEMANTIC_COLORS.accent,
          borderWidth: 0,
        },
        label: { color: SEMANTIC_COLORS.onAccent },
        spinner: SEMANTIC_COLORS.onAccent,
      };
    case 'secondary':
      return {
        container: {
          backgroundColor: SEMANTIC_COLORS.surface,
          borderWidth: BORDER_WIDTH.thin,
          borderColor: SEMANTIC_COLORS.border,
        },
        label: { color: SEMANTIC_COLORS.onSurface },
        spinner: SEMANTIC_COLORS.onSurface,
      };
    case 'ghost':
      return {
        container: {
          backgroundColor: 'transparent',
          borderWidth: 0,
        },
        label: { color: SEMANTIC_COLORS.onSurface },
        spinner: SEMANTIC_COLORS.onSurface,
      };
    case 'danger':
      return {
        container: {
          backgroundColor: SEMANTIC_COLORS.danger,
          borderWidth: 0,
        },
        label: { color: SEMANTIC_COLORS.onAccent },
        spinner: SEMANTIC_COLORS.onAccent,
      };
    case 'link':
      return {
        container: {
          backgroundColor: 'transparent',
          borderWidth: 0,
          paddingHorizontal: 0,
        },
        label: { color: SEMANTIC_COLORS.accent, textDecorationLine: 'underline' },
        spinner: SEMANTIC_COLORS.accent,
      };
    default:
      return variantStyles('primary');
  }
};

const SPRING = { stiffness: 260, damping: 22, mass: 0.6 };

export const Button = ({
  variant = 'primary',
  size = 'md',
  label,
  children,
  onPress,
  disabled,
  loading,
  leadingIcon,
  trailingIcon,
  fullWidth,
  style,
  accessibilityLabel,
  ...rest
}) => {
  const scale = useSharedValue(1);
  const handlePressIn = () => {
    scale.value = withSpring(0.97, SPRING);
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const v = variantStyles(variant);
  const s = SIZE_MAP[size] || SIZE_MAP.md;

  const text = label ?? (typeof children === 'string' ? children : null);

  if (__DEV__ && !accessibilityLabel && !text) {
    // eslint-disable-next-line no-console
    console.warn('<Button> requires accessibilityLabel or a string label.');
  }

  return (
    <Animated.View
      style={[fullWidth && styles.fullWidth, animatedStyle]}
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? text}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        hitSlop={8}
        style={[
          styles.base,
          { height: s.height, paddingHorizontal: s.paddingHorizontal, borderRadius: RADIUS.md },
          v.container,
          disabled && styles.disabled,
          style,
        ]}
        {...rest}
      >
        {loading ? (
          <ActivityIndicator color={v.spinner} />
        ) : (
          <View style={styles.row}>
            {leadingIcon ? <View style={styles.leading}>{leadingIcon}</View> : null}
            {text ? (
              <Text
                style={[TEXT.button, { fontSize: s.fontSize }, v.label]}
                numberOfLines={1}
              >
                {text}
              </Text>
            ) : (
              children
            )}
            {trailingIcon ? <View style={styles.trailing}>{trailingIcon}</View> : null}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leading: { marginRight: SPACING.sm },
  trailing: { marginLeft: SPACING.sm },
  fullWidth: { alignSelf: 'stretch' },
  disabled: { opacity: 0.5 },
});

export default Button;
