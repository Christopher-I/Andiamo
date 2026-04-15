/**
 * <Input> primitive — label-above, inline error, focus ring.
 *
 * Taste-skill rule 6: label MUST sit above input, helper/error below,
 * standard gap between input blocks.
 *
 * Keeps the existing InputField prop shape where possible so legacy wrappers
 * can delegate to this without changing call sites.
 */

import React, { useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import {
  SEMANTIC_COLORS,
  SPACING,
  RADIUS,
  BORDER_WIDTH,
  SIZE,
  FONT_SIZE,
  TEXT,
} from '../../theme';
import { Text } from './Text';

export const Input = ({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  helperText,
  multiline,
  numberOfLines = 1,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
  autoCorrect,
  editable = true,
  style,
  inputStyle,
  accessibilityLabel,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const isMultiline = multiline || numberOfLines > 1;

  const borderColor = error
    ? SEMANTIC_COLORS.danger
    : focused
    ? SEMANTIC_COLORS.borderFocus
    : SEMANTIC_COLORS.border;

  return (
    <View style={[styles.block, style]}>
      {label ? (
        <Text variant="label" style={styles.label}>
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          { borderColor, minHeight: isMultiline ? 120 : SIZE.input.heightLarge },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={SEMANTIC_COLORS.onSurfaceFaint}
          multiline={isMultiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          textAlignVertical={isMultiline ? 'top' : 'center'}
          accessibilityLabel={accessibilityLabel ?? label}
          style={[styles.input, inputStyle]}
          {...rest}
        />
      </View>
      {error ? (
        <Text style={[TEXT.error, styles.helper]}>{error}</Text>
      ) : helperText ? (
        <Text variant="caption" style={styles.helper}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  block: {
    marginBottom: SPACING.lg,
  },
  label: {
    marginBottom: SPACING.xs,
  },
  field: {
    backgroundColor: SEMANTIC_COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: BORDER_WIDTH.thin,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    justifyContent: 'center',
  },
  input: {
    fontSize: FONT_SIZE.md,
    color: SEMANTIC_COLORS.onSurface,
    padding: 0,
  },
  helper: {
    marginTop: SPACING.xs,
    marginLeft: SPACING.xs,
  },
});

export default Input;
