/**
 * <EmptyState> — composed empty view indicating how to populate data.
 *
 * Taste-skill rule 5: empty states are mandatory on every list screen.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SPACING } from '../../theme';
import { Text } from './Text';
import { Button } from './Button';

export const EmptyState = ({ icon, title, description, actionLabel, onAction }) => (
  <View style={styles.container}>
    {icon ? <View style={styles.icon}>{icon}</View> : null}
    <Text variant="h2" align="center" style={styles.title}>
      {title}
    </Text>
    {description ? (
      <Text variant="bodyMuted" align="center" style={styles.description}>
        {description}
      </Text>
    ) : null}
    {actionLabel && onAction ? (
      <View style={styles.action}>
        <Button label={actionLabel} onPress={onAction} variant="primary" />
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
  icon: { marginBottom: SPACING.lg },
  title: { marginBottom: SPACING.sm },
  description: { maxWidth: 320 },
  action: { marginTop: SPACING.xl },
});

export default EmptyState;
