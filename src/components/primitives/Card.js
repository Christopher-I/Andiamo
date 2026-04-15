/**
 * <Card> primitive — diffusion-shadow, large radius, white surface.
 *
 * Use sparingly (taste-skill rule 4: anti-card overuse). Prefer dividers in
 * dense lists. Reach for Card when elevation truly communicates hierarchy.
 *
 * Variants:
 *   default — flat surface with subtle border
 *   elevated — diffusion shadow (Bento 2.0)
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS_LG,
  BORDER_WIDTH,
  DIFFUSION_SHADOW,
} from '../../theme';

export const Card = ({
  variant = 'default',
  padding = 'lg',
  style,
  children,
  ...rest
}) => {
  const padMap = {
    none: 0,
    sm: SPACING.md,
    md: SPACING.lg,
    lg: SPACING.xl,
    xl: SPACING.xxl,
  };

  return (
    <View
      style={[
        styles.base,
        { padding: padMap[padding] ?? padMap.lg },
        variant === 'elevated' ? styles.elevated : styles.flat,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: SEMANTIC_COLORS.surface,
    borderRadius: RADIUS_LG.card,
  },
  flat: {
    borderWidth: BORDER_WIDTH.thin,
    borderColor: SEMANTIC_COLORS.border,
  },
  elevated: {
    ...DIFFUSION_SHADOW,
  },
});

export default Card;
