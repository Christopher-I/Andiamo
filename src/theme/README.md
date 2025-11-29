# Andiamo Design System - Theme Tokens

This directory contains the design token system for the Andiamo mobile app. Design tokens are the single source of truth for all design values (spacing, colors, typography, etc.).

## Quick Start

```javascript
// Import tokens you need
import { SPACING, COLORS, FONT_SIZE, TYPOGRAPHY } from '../theme';

// Use in styles
const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    backgroundColor: COLORS.WHITE,
  },
  title: {
    ...TYPOGRAPHY.h1,
    marginBottom: SPACING.lg,
  },
});
```

## Available Tokens

### Spacing (`SPACING`)
Based on an 8px grid with common deviations from existing patterns:

```javascript
SPACING.none   // 0
SPACING.xxs    // 2  - Skinny borders, minimal spacing
SPACING.xs     // 4  - Small spacing
SPACING.sm     // 8  - Standard small spacing
SPACING.md     // 10 - Medium spacing (very common)
SPACING.lg     // 15 - Large spacing (buttons)
SPACING.xl     // 20 - Extra large spacing
SPACING.xxl    // 30 - Section spacing
SPACING.xxxl   // 50 - Major spacing (headers)
```

**Usage:**
```javascript
// Instead of:
marginTop: 10
padding: 15

// Use:
marginTop: SPACING.md
padding: SPACING.lg
```

### Typography (`FONT_SIZE`, `FONT_WEIGHT`, `LINE_HEIGHT`)

**Font Sizes:**
```javascript
FONT_SIZE.xs    // 10 - Icon labels
FONT_SIZE.sm    // 14 - Small text
FONT_SIZE.md    // 16 - Body text, inputs
FONT_SIZE.lg    // 18 - Labels, info text
FONT_SIZE.xl    // 20 - Headings
FONT_SIZE.xxl   // 28 - Main headings
```

**Font Weights:**
```javascript
FONT_WEIGHT.normal    // '400'
FONT_WEIGHT.medium    // '500'
FONT_WEIGHT.semibold  // '600'
FONT_WEIGHT.bold      // '700'
```

**Usage:**
```javascript
// Instead of:
fontSize: 18
fontWeight: '700'

// Use:
fontSize: FONT_SIZE.lg
fontWeight: FONT_WEIGHT.bold
```

### Typography Variants (`TYPOGRAPHY`)

Pre-composed typography styles for common text patterns:

```javascript
TYPOGRAPHY.h1           // Main headings (28px, bold, blue)
TYPOGRAPHY.h2           // Section headings (20px, bold)
TYPOGRAPHY.h3           // Sub-headings (18px, bold)
TYPOGRAPHY.body         // Body text (16px)
TYPOGRAPHY.bodyLarge    // Large body text (18px)
TYPOGRAPHY.label        // Labels (18px, bold)
TYPOGRAPHY.caption      // Small text (14px, gray)
TYPOGRAPHY.link         // Links (16px, dark blue, underline)
TYPOGRAPHY.button       // Button text (16px, bold, white)
```

**Usage:**
```javascript
const styles = StyleSheet.create({
  title: {
    ...TYPOGRAPHY.h1,
    textAlign: 'center', // Override or extend as needed
  },
});
```

### Colors (`COLORS`)

Re-exported from `Common.js` for convenience:

```javascript
COLORS.BLUE            // #3598DB - Primary
COLORS.DARK_BLUE       // #0645AD
COLORS.DARKER_BLUE     // #0B0080
COLORS.WHITE           // #ffffff
COLORS.GRAY            // #707070
COLORS.LIGHT_GRAY      // #E5E5E5
COLORS.VERY_LIGHT_GRAY // #F0F0F0
COLORS.GREEN           // #42BC42
COLORS.YELLOW          // #FFD153
COLORS.ORANGE          // #FFA021
COLORS.RED             // #FF3F3E
COLORS.BLACK           // #000000
```

### Border Radius (`RADIUS`)

```javascript
RADIUS.none  // 0
RADIUS.sm    // 5
RADIUS.md    // 10  - Standard throughout app
RADIUS.lg    // 15
RADIUS.full  // 9999 - Circular
```

### Shadows (`SHADOW`)

Pre-composed shadow styles matching platform conventions:

```javascript
SHADOW.none  // No shadow
SHADOW.sm    // Small shadow (elevation: 5)
SHADOW.md    // Medium shadow (elevation: 8)
SHADOW.lg    // Large shadow (elevation: 12)
```

**Usage:**
```javascript
const styles = StyleSheet.create({
  card: {
    ...SHADOW.sm,
    backgroundColor: COLORS.WHITE,
  },
});
```

### Sizes (`SIZE`)

Common component size presets:

```javascript
// Icons
SIZE.icon.sm    // 24
SIZE.icon.md    // 32 - Standard
SIZE.icon.lg    // 48

// Inputs
SIZE.input.height       // 40 - Standard input height
SIZE.input.heightLarge  // 50

// Buttons
SIZE.button.height       // 50 - Standard button height
SIZE.button.heightSmall  // 40

// Images
SIZE.image.thumbnail  // 80
SIZE.image.small      // 100
SIZE.image.medium     // 150
SIZE.image.large      // 200
```

## Migration Guide

### Before (using magic numbers):
```javascript
const styles = StyleSheet.create({
  button: {
    marginTop: 10,
    padding: 15,
    backgroundColor: '#3598DB',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#3598DB',
  },
});
```

### After (using tokens):
```javascript
import { SPACING, COLORS, RADIUS, SHADOW, TYPOGRAPHY } from '../theme';

const styles = StyleSheet.create({
  button: {
    marginTop: SPACING.md,
    padding: SPACING.lg,
    backgroundColor: COLORS.BLUE,
    borderRadius: RADIUS.md,
    ...SHADOW.sm,
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
});
```

## Benefits

1. **Consistency**: All components use the same values
2. **Maintainability**: Change design values in one place
3. **Readability**: `SPACING.md` is clearer than `10`
4. **Scalability**: Easy to add dark mode or rebrand
5. **Documentation**: Tokens are self-documenting

## Helper Functions

### createSpacing / createPadding

For shorthand margin/padding creation:

```javascript
import { createSpacing, createPadding } from '../theme';

// All sides same value
createSpacing(10)  // { marginTop: 10, marginRight: 10, marginBottom: 10, marginLeft: 10 }

// Vertical and horizontal
createSpacing(10, 20)  // { marginTop: 10, marginRight: 20, marginBottom: 10, marginLeft: 20 }

// Top, horizontal, bottom
createSpacing(10, 20, 30)  // { marginTop: 10, marginRight: 20, marginBottom: 30, marginLeft: 20 }

// All four sides
createSpacing(10, 20, 30, 40)  // { marginTop: 10, marginRight: 20, marginBottom: 30, marginLeft: 40 }
```

## File Structure

```
src/theme/
├── index.js       # Central export (use this)
├── tokens.js      # All design tokens
├── typography.js  # Typography variants
└── README.md      # This file
```

## Best Practices

1. **Always use tokens** instead of hardcoded values
2. **Use TYPOGRAPHY variants** for text instead of individual font properties
3. **Extend tokens** when needed: `{ ...TYPOGRAPHY.h1, textAlign: 'center' }`
4. **Don't create one-off values** - add to tokens if needed frequently
5. **Use GlobalStyles** for common patterns, tokens for custom styles

## Examples

### Button Component
```javascript
import { SPACING, COLORS, RADIUS, SHADOW, TYPOGRAPHY } from '../theme';

<View style={[styles.button, { backgroundColor: COLORS.BLUE }]}>
  <Text style={TYPOGRAPHY.button}>Click Me</Text>
</View>

const styles = StyleSheet.create({
  button: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    ...SHADOW.sm,
  },
});
```

### Card Component
```javascript
import { SPACING, COLORS, RADIUS, SHADOW, TYPOGRAPHY } from '../theme';

<View style={styles.card}>
  <Text style={TYPOGRAPHY.h2}>Title</Text>
  <Text style={TYPOGRAPHY.body}>Description text here</Text>
</View>

const styles = StyleSheet.create({
  card: {
    padding: SPACING.md,
    margin: SPACING.sm,
    backgroundColor: COLORS.WHITE,
    borderRadius: RADIUS.md,
    ...SHADOW.sm,
  },
});
```

### Form Input
```javascript
import { SPACING, COLORS, FONT_SIZE, SIZE } from '../theme';

<TextInput
  style={styles.input}
  placeholder="Enter text"
/>

const styles = StyleSheet.create({
  input: {
    height: SIZE.input.height,
    fontSize: FONT_SIZE.md,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.GRAY,
  },
});
```

## Questions?

Refer to the plan document at `andiamo/DESIGN_TOKENS_PLAN.md` for the complete implementation strategy.
