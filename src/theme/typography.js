/**
 * Typography System
 *
 * Predefined typography variants for consistent text styling throughout the app.
 * Based on existing GlobalStyles patterns and extended for better hierarchy.
 *
 * Usage:
 * import { TYPOGRAPHY } from '../theme';
 *
 * <Text style={TYPOGRAPHY.h1}>Heading</Text>
 * Or in StyleSheet:
 * title: {
 *   ...TYPOGRAPHY.h1,
 *   textAlign: 'center',
 * }
 */

import { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, COLORS } from './tokens';

// ============================================================================
// TYPOGRAPHY VARIANTS
// ============================================================================

export const TYPOGRAPHY = {
  // -------------------------------------------------------------------------
  // HEADINGS
  // -------------------------------------------------------------------------
  h1: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: FONT_SIZE.xxl * LINE_HEIGHT.tight,
    color: COLORS.BLUE,
  },
  h2: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: FONT_SIZE.xl * LINE_HEIGHT.tight,
    color: COLORS.BLACK,
  },
  h3: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: FONT_SIZE.lg * LINE_HEIGHT.normal,
    color: COLORS.BLACK,
  },

  // -------------------------------------------------------------------------
  // BODY TEXT
  // -------------------------------------------------------------------------
  body: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.md * LINE_HEIGHT.normal,
    color: COLORS.BLACK,
  },
  bodyLarge: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.lg * LINE_HEIGHT.normal,
    color: COLORS.BLACK,
  },
  bodySmall: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.sm * LINE_HEIGHT.normal,
    color: COLORS.BLACK,
  },

  // -------------------------------------------------------------------------
  // LABELS
  // -------------------------------------------------------------------------
  label: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.BLACK,
  },
  labelMedium: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.BLACK,
  },
  labelSmall: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.BLACK,
  },

  // -------------------------------------------------------------------------
  // CAPTIONS & SMALL TEXT
  // -------------------------------------------------------------------------
  caption: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.sm * LINE_HEIGHT.normal,
    color: COLORS.GRAY,
  },
  captionTiny: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.normal,
    color: COLORS.GRAY,
  },

  // -------------------------------------------------------------------------
  // LINKS
  // -------------------------------------------------------------------------
  link: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.normal,
    color: COLORS.DARK_BLUE,
    textDecorationLine: 'underline',
  },
  linkLarge: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.normal,
    color: COLORS.DARK_BLUE,
  },

  // -------------------------------------------------------------------------
  // INFO TEXT (matches existing GlobalStyles pattern)
  // -------------------------------------------------------------------------
  info: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.GRAY,
  },
  infoSmall: {
    fontSize: FONT_SIZE.md,
    color: COLORS.GRAY,
  },

  // -------------------------------------------------------------------------
  // BUTTON TEXT
  // -------------------------------------------------------------------------
  button: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.WHITE,
    textAlign: 'center',
  },

  // -------------------------------------------------------------------------
  // ICON TEXT (for labels below icons)
  // -------------------------------------------------------------------------
  iconLabel: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.normal,
  },
  iconLabelBlue: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
    color: COLORS.BLUE,
  },
  iconLabelGray: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
    color: COLORS.GRAY,
  },

  // -------------------------------------------------------------------------
  // COLOR VARIANTS (for special use cases)
  // -------------------------------------------------------------------------
  textBlue: {
    color: COLORS.BLUE,
  },
  textGray: {
    color: COLORS.GRAY,
  },
  textRed: {
    color: COLORS.RED,
  },
  textGreen: {
    color: COLORS.GREEN,
  },
  textWhite: {
    color: COLORS.WHITE,
  },
};
