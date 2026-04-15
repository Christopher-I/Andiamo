/**
 * <Text> primitive — variant-driven, token-backed.
 *
 * Replaces ad-hoc <Text style={{ fontSize: 16, color: '#000' }}> with:
 *   <Text variant="body">...</Text>
 *   <Text variant="h1" color="accent">...</Text>
 *
 * Variants come from theme TEXT (semantic) and map to SEMANTIC_COLORS.
 * Color override takes a semantic color key ('onBackground', 'accent', 'danger', ...)
 * or a raw string if you must.
 */

import React from 'react';
import { Text as RNText } from 'react-native';
import { TEXT, SEMANTIC_COLORS } from '../../theme';

const resolveColor = (color) => {
  if (!color) return null;
  if (SEMANTIC_COLORS[color]) return SEMANTIC_COLORS[color];
  return color;
};

export const Text = ({
  variant = 'body',
  color,
  align,
  numberOfLines,
  style,
  children,
  ...rest
}) => {
  const variantStyle = TEXT[variant] || TEXT.body;
  const overrideColor = resolveColor(color);

  const composed = [
    variantStyle,
    align ? { textAlign: align } : null,
    overrideColor ? { color: overrideColor } : null,
    style,
  ];

  return (
    <RNText style={composed} numberOfLines={numberOfLines} {...rest}>
      {children}
    </RNText>
  );
};

export default Text;
