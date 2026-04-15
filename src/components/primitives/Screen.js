/**
 * <Screen> primitive — one place that owns SafeArea + KeyboardAvoiding + StatusBar.
 *
 * Replaces the ad-hoc Platform.OS checks and scattered SafeAreaView / StatusBar
 * setup across 23 screen files. New screens wrap their root in <Screen>.
 *
 * Props:
 *   padded — apply standard horizontal padding (default true)
 *   scroll — wrap children in a ScrollView (default false)
 *   keyboardAvoiding — wrap in KeyboardAvoidingView (default true — taste-skill
 *                      rule 6, forms must not be obscured by the keyboard)
 *   backgroundColor — override page bg (default SEMANTIC_COLORS.bg)
 */

import React from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SEMANTIC_COLORS, SPACING } from '../../theme';

export const Screen = ({
  children,
  padded = true,
  scroll = false,
  keyboardAvoiding = true,
  backgroundColor,
  edges = ['top', 'left', 'right'],
  style,
  contentContainerStyle,
}) => {
  const bg = backgroundColor ?? SEMANTIC_COLORS.bg;
  const padStyle = padded ? styles.padded : null;

  let inner = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[padStyle, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padStyle, contentContainerStyle]}>{children}</View>
  );

  if (keyboardAvoiding) {
    inner = (
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {inner}
      </KeyboardAvoidingView>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: bg }, style]} edges={edges}>
      <StatusBar barStyle="dark-content" backgroundColor={bg} />
      {inner}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: {
    paddingHorizontal: SPACING.xl,
  },
});

export default Screen;
