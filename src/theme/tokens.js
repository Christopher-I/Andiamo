/**
 * Design Tokens - Single Source of Truth for Design Values
 *
 * This file contains all design tokens used throughout the Andiamo app.
 * Based on analysis of existing codebase patterns and standardized for consistency.
 *
 * Usage:
 * import { SPACING, FONT_SIZE, COLORS } from '../theme';
 *
 * style={{ marginTop: SPACING.md, fontSize: FONT_SIZE.lg }}
 */

// ============================================================================
// SPACING SCALE (8px base with common deviations)
// ============================================================================
// Based on existing usage: 2, 5, 8, 10, 15, 20, 30, 50
export const SPACING = {
  none: 0,
  xxs: 2,    // Skinny borders, minimal spacing
  xs: 4,     // Rare usage
  sm: 8,     // Common: marginLeft/Right in GlobalStyles
  md: 10,    // Very common: button padding, margins
  lg: 15,    // Button padding, larger spacing
  xl: 20,    // Section spacing
  xxl: 30,   // Large gaps between sections
  xxxl: 50,  // Header bars, major spacing
};

// ============================================================================
// TYPOGRAPHY SCALE
// ============================================================================
// Font sizes based on existing usage: 10, 16, 18, 20, 28
export const FONT_SIZE = {
  xs: 10,    // Icon text, tiny labels
  sm: 14,    // Small text (new - fills gap in scale)
  md: 16,    // Body text, default inputs
  lg: 18,    // Labels, info text
  xl: 20,    // Headings, important labels
  xxl: 28,   // Main headings
};

export const FONT_WEIGHT = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const LINE_HEIGHT = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
};

// ============================================================================
// BORDER RADIUS
// ============================================================================
// Currently 10 is standard throughout app
export const RADIUS = {
  none: 0,
  sm: 5,
  md: 10,    // Standard throughout app
  lg: 15,
  full: 9999,
};

// ============================================================================
// SHADOWS
// ============================================================================
// Matching existing GlobalStyles pattern
export const SHADOW = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 8,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 12,
  },
};

// ============================================================================
// COLORS
// ============================================================================
// Re-export from Common.js for centralization
// This maintains backward compatibility while providing a central import
import { COLORS as COMMON_COLORS } from '../Common/Common';
export const COLORS = COMMON_COLORS;

// ============================================================================
// SIZE PRESETS
// ============================================================================
// Common component sizes found throughout the codebase
export const SIZE = {
  icon: {
    sm: 24,
    md: 32,    // Standard icon size in GlobalStyles
    lg: 48,
  },
  input: {
    height: 40,        // Standard input height
    heightLarge: 50,
  },
  button: {
    height: 50,        // Standard button height
    heightSmall: 40,
  },
  image: {
    thumbnail: 80,     // rounded_image in GlobalStyles
    small: 100,        // image in GlobalStyles
    medium: 150,       // rounded_image_medium
    large: 200,        // rounded_image_large
  },
};

// ============================================================================
// OPACITY
// ============================================================================
// For interaction states and overlays
export const OPACITY = {
  disabled: 0.5,
  hover: 0.8,
  overlay: 0.7,
};

// ============================================================================
// BORDER WIDTH
// ============================================================================
export const BORDER_WIDTH = {
  thin: 1,
  medium: 2,
  thick: 3,
};

// ============================================================================
// SEMANTIC COLOR TOKENS
// ============================================================================
// Layered over the primitive COLORS palette so existing code keeps working.
// New code should prefer SEMANTIC_COLORS — it names the role, not the hex.
// Shape is ready for a future dark mode without forcing consumers to change.
//
// Design rules (from taste-skill):
//   - Zinc neutrals, never pure black
//   - Single desaturated accent
//   - Danger/success/warning reserved for system feedback, not decoration

const PALETTE = {
  // Zinc ramp (replaces #000 / ad-hoc grays)
  zinc50:  '#FAFAFA',
  zinc100: '#F4F4F5',
  zinc200: '#E4E4E7',
  zinc300: '#D4D4D8',
  zinc400: '#A1A1AA',
  zinc500: '#71717A',
  zinc600: '#52525B',
  zinc700: '#3F3F46',
  zinc800: '#27272A',
  zinc900: '#18181B',
  zinc950: '#09090B', // use this instead of #000000

  // Single accent — desaturated Electric Blue
  accent500: '#2F6FE5',
  accent600: '#1E5AC7',
  accent100: '#E6EEFB',

  // System feedback
  danger500:  '#DC2626',
  danger100:  '#FEE2E2',
  success500: '#16A34A',
  success100: '#DCFCE7',
  warning500: '#D97706',
  warning100: '#FEF3C7',
};

export const SEMANTIC_COLORS = {
  // Surfaces
  bg:              PALETTE.zinc50,        // page background
  surface:         '#FFFFFF',             // card / sheet background
  surfaceElevated: '#FFFFFF',             // raised surface (modal)
  surfaceSunken:   PALETTE.zinc100,       // inset / filled input

  // Text
  onBackground:    PALETTE.zinc900,       // primary text — never #000
  onSurface:       PALETTE.zinc900,
  onSurfaceMuted:  PALETTE.zinc500,       // secondary text
  onSurfaceFaint:  PALETTE.zinc400,       // tertiary / placeholder
  onAccent:        '#FFFFFF',

  // Borders
  border:          PALETTE.zinc200,
  borderStrong:    PALETTE.zinc300,
  borderFocus:     PALETTE.accent500,

  // Accent
  accent:          PALETTE.accent500,
  accentPressed:   PALETTE.accent600,
  accentSubtle:    PALETTE.accent100,

  // Feedback
  danger:          PALETTE.danger500,
  dangerSubtle:    PALETTE.danger100,
  success:         PALETTE.success500,
  successSubtle:   PALETTE.success100,
  warning:         PALETTE.warning500,
  warningSubtle:   PALETTE.warning100,

  // Escape hatch for the raw palette if you really need it
  palette: PALETTE,
};

// ============================================================================
// DIFFUSION SHADOW
// ============================================================================
// Wide, low-opacity shadow inspired by taste-skill's Bento 2.0 architecture.
// Use on elevated cards instead of the heavier SHADOW.md / SHADOW.lg.
export const DIFFUSION_SHADOW = {
  shadowColor: PALETTE.zinc900,
  shadowOffset: { width: 0, height: 20 },
  shadowOpacity: 0.05,
  shadowRadius: 40,
  elevation: 6,
};

// ============================================================================
// LARGE RADIUS — for Bento-style cards
// ============================================================================
export const RADIUS_LG = {
  card: 20,       // modest card
  cardLarge: 28,  // Bento 2.0 hero card
};
