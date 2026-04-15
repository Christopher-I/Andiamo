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

import { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, COLORS, SEMANTIC_COLORS } from './tokens';

// ============================================================================
// DISPLAY SCALE — larger than the original type scale
// ============================================================================
// For hero titles. Kept out of FONT_SIZE to avoid rippling through legacy code.
export const DISPLAY_SIZE = {
  sm: 32,
  md: 40,
  lg: 52,
};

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

// ============================================================================
// SEMANTIC TYPOGRAPHY — preferred for new code
// ============================================================================
// Uses SEMANTIC_COLORS and a tighter tracking feel inspired by taste-skill.
// Letter-spacing is expressed via React Native's `letterSpacing` (points).
// Keep legacy TYPOGRAPHY above untouched so 66 files that import it still work.

export const TEXT = {
  // Hero display — left-aligned, tracking-tight, restrained weight
  display: {
    fontSize: DISPLAY_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: DISPLAY_SIZE.md * 1.05,
    letterSpacing: -1.2,
    color: SEMANTIC_COLORS.onBackground,
  },
  displayLarge: {
    fontSize: DISPLAY_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: DISPLAY_SIZE.lg * 1.02,
    letterSpacing: -1.5,
    color: SEMANTIC_COLORS.onBackground,
  },

  // Headings — controlled hierarchy through weight + color, not just size
  h1: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: FONT_SIZE.xxl * LINE_HEIGHT.tight,
    letterSpacing: -0.5,
    color: SEMANTIC_COLORS.onBackground,
  },
  h2: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: FONT_SIZE.xl * LINE_HEIGHT.tight,
    letterSpacing: -0.3,
    color: SEMANTIC_COLORS.onBackground,
  },
  h3: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: FONT_SIZE.lg * LINE_HEIGHT.normal,
    color: SEMANTIC_COLORS.onBackground,
  },

  // Body
  body: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.md * LINE_HEIGHT.relaxed,
    color: SEMANTIC_COLORS.onSurface,
  },
  bodyMuted: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.md * LINE_HEIGHT.relaxed,
    color: SEMANTIC_COLORS.onSurfaceMuted,
  },
  bodySmall: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.sm * LINE_HEIGHT.normal,
    color: SEMANTIC_COLORS.onSurface,
  },

  // Label (form field label, caps-ish, above input)
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: SEMANTIC_COLORS.onSurface,
    letterSpacing: 0.2,
  },

  // Caption / helper
  caption: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.normal,
    lineHeight: FONT_SIZE.sm * LINE_HEIGHT.normal,
    color: SEMANTIC_COLORS.onSurfaceMuted,
  },

  // Inline error text under an input
  error: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    color: SEMANTIC_COLORS.danger,
  },

  // Link
  link: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    color: SEMANTIC_COLORS.accent,
  },

  // Button label — placed here so <Button> and standalone <Text> stay consistent
  button: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.1,
  },
};
