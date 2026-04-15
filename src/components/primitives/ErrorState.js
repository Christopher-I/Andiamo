/**
 * <ErrorState> — inline error reporting with retry.
 *
 * Taste-skill rule 5: error states must be clear and inline, not buried
 * in an Alert dialog.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SPACING, SEMANTIC_COLORS, RADIUS } from '../../theme';
import { Text } from './Text';
import { Button } from './Button';

export const ErrorState = ({ title = 'Something went wrong', description, onRetry }) => (
  <View style={styles.container}>
    <View style={styles.badge} />
    <Text variant="h2" align="center" style={styles.title}>
      {title}
    </Text>
    {description ? (
      <Text variant="bodyMuted" align="center" style={styles.description}>
        {description}
      </Text>
    ) : null}
    {onRetry ? (
      <View style={styles.action}>
        <Button label="Try again" onPress={onRetry} variant="secondary" />
      </View>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxxl,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: SEMANTIC_COLORS.dangerSubtle,
    marginBottom: SPACING.lg,
  },
  title: { marginBottom: SPACING.sm },
  description: { maxWidth: 320 },
  action: { marginTop: SPACING.xl },
});

export default ErrorState;
