/**
 * Theme System - Central Export
 *
 * Import design tokens and typography from here:
 * import { SPACING, COLORS, TYPOGRAPHY } from '../theme';
 *
 * This is the single source of truth for all design values in the app.
 */

// Export all tokens
export {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  LINE_HEIGHT,
  RADIUS,
  SHADOW,
  COLORS,
  SIZE,
  OPACITY,
  BORDER_WIDTH,
  SEMANTIC_COLORS,
  DIFFUSION_SHADOW,
  RADIUS_LG,
} from './tokens';

// Export typography variants
export { TYPOGRAPHY, TEXT, DISPLAY_SIZE } from './typography';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Create spacing object for shorthand usage
 * @param {number} top - Top spacing value
 * @param {number} right - Right spacing value (optional)
 * @param {number} bottom - Bottom spacing value (optional)
 * @param {number} left - Left spacing value (optional)
 * @returns {object} Spacing style object
 *
 * Examples:
 * createSpacing(10) -> all sides 10
 * createSpacing(10, 20) -> vertical 10, horizontal 20
 * createSpacing(10, 20, 30) -> top 10, horizontal 20, bottom 30
 * createSpacing(10, 20, 30, 40) -> top 10, right 20, bottom 30, left 40
 */
export const createSpacing = (top, right, bottom, left) => {
  if (right === undefined) {
    // Single value for all sides
    return {
      marginTop: top,
      marginRight: top,
      marginBottom: top,
      marginLeft: top,
    };
  }
  if (bottom === undefined) {
    // Vertical and horizontal
    return {
      marginTop: top,
      marginRight: right,
      marginBottom: top,
      marginLeft: right,
    };
  }
  if (left === undefined) {
    // Top, horizontal, bottom
    return {
      marginTop: top,
      marginRight: right,
      marginBottom: bottom,
      marginLeft: right,
    };
  }
  // All four sides specified
  return {
    marginTop: top,
    marginRight: right,
    marginBottom: bottom,
    marginLeft: left,
  };
};

/**
 * Create padding object for shorthand usage
 * Same API as createSpacing but for padding
 */
export const createPadding = (top, right, bottom, left) => {
  if (right === undefined) {
    return {
      paddingTop: top,
      paddingRight: top,
      paddingBottom: top,
      paddingLeft: top,
    };
  }
  if (bottom === undefined) {
    return {
      paddingTop: top,
      paddingRight: right,
      paddingBottom: top,
      paddingLeft: right,
    };
  }
  if (left === undefined) {
    return {
      paddingTop: top,
      paddingRight: right,
      paddingBottom: bottom,
      paddingLeft: right,
    };
  }
  return {
    paddingTop: top,
    paddingRight: right,
    paddingBottom: bottom,
    paddingLeft: left,
  };
};
