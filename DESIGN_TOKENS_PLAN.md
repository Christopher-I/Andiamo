# Design Tokens Implementation Plan for Andiamo

## Current State Analysis

### Existing Style Infrastructure
1. **Common.js** (`src/Common/Common.js`):
   - Already has `COLORS` export (lines 850-863)
   - Colors: BLUE, DARK_BLUE, DARKER_BLUE, WHITE, GRAY, LIGHT_GRAY, VERY_LIGHT_GRAY, GREEN, YELLOW, ORANGE, RED, BLACK

2. **GlobalStyles.js** (`src/CommonMobile/GlobalStyles.js`):
   - 460 lines of StyleSheet definitions
   - Already imports `COLORS` from Common.js
   - Contains component-specific styles (buttons, containers, text, etc.)
   - Used in 66+ files across the codebase

3. **Current Problems**:
   - Magic numbers scattered everywhere (margin: 5, padding: 10, fontSize: 16, etc.)
   - Inconsistent spacing values (5, 8, 10, 15, 20, 30, etc.)
   - Inconsistent font sizes (10, 16, 18, 20, 28)
   - Inline styles mixing layout values: `style={{ height: 40, width: 220, marginLeft: 5, fontSize: 16 }}`
   - No typography scale or spacing scale
   - Hard-coded values in GlobalStyles repeated with slight variations

### Usage Patterns
- **GlobalStyles usage**: 66 files import and use GlobalStyles
- **COLORS usage**: Already widely imported from Common.js
- **Inline styles**: Extensive use in screens like Login.js, MainScreen.js, Map.js
- **StyleSheet.create**: Each screen has local styles with magic numbers

---

## Implementation Strategy

### Phase 1: Create Design Token System

#### 1.1 Create `src/theme/tokens.js`
New file containing all design tokens organized by category:

```javascript
// Design Tokens - Single Source of Truth for Design Values
// Based on analysis of existing codebase patterns

// SPACING SCALE (8px base)
export const SPACING = {
  none: 0,
  xxs: 2,    // Currently used for skinny elements
  xs: 4,     // Rare usage
  sm: 8,     // Common usage (marginLeft: 8, marginRight: 8)
  md: 10,    // Very common (marginTop: 10, padding: 10)
  lg: 15,    // Common in buttons (padding: 15)
  xl: 20,    // Common spacing
  xxl: 30,   // Larger spacing
  xxxl: 50,  // Header bars, large gaps
};

// TYPOGRAPHY SCALE
export const FONT_SIZE = {
  xs: 10,    // Icon text, tiny labels
  sm: 14,    // Small text (to be introduced)
  md: 16,    // Body text, default inputs
  lg: 18,    // Labels, info text
  xl: 20,    // Headings, important labels
  xxl: 28,   // Main headings
  xxxl: 32,  // Hero text (if needed)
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

// BORDER RADIUS
export const RADIUS = {
  none: 0,
  sm: 5,
  md: 10,    // Standard throughout app
  lg: 15,
  full: 9999,
};

// SHADOWS (matching existing patterns)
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
};

// COLORS (re-export from Common.js for centralization)
import { COLORS as COMMON_COLORS } from '../Common/Common';
export const COLORS = COMMON_COLORS;

// SIZE PRESETS (for common component sizes)
export const SIZE = {
  icon: {
    sm: 24,
    md: 32,
    lg: 48,
  },
  input: {
    height: 40,
    heightLarge: 50,
  },
  button: {
    height: 50,
    heightSmall: 40,
  },
  image: {
    thumbnail: 80,
    small: 100,
    medium: 150,
    large: 200,
  },
};

// OPACITY
export const OPACITY = {
  disabled: 0.5,
  hover: 0.8,
  overlay: 0.7,
};
```

#### 1.2 Create `src/theme/typography.js`
Typography helpers for consistent text styling:

```javascript
import { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT, COLORS } from './tokens';

// Typography Variants
export const TYPOGRAPHY = {
  // Headings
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

  // Body text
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

  // Labels
  label: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.BLACK,
  },
  labelSmall: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.BLACK,
  },

  // Captions and small text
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

  // Links
  link: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.normal,
    color: COLORS.DARK_BLUE,
    textDecorationLine: 'underline',
  },

  // Info text
  info: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.GRAY,
  },
};
```

#### 1.3 Create `src/theme/index.js`
Central export point:

```javascript
export * from './tokens';
export * from './typography';

// Helper function to create consistent styles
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
  // All four sides
  return {
    marginTop: top,
    marginRight: right,
    marginBottom: bottom,
    marginLeft: left === undefined ? right : left,
  };
};
```

---

### Phase 2: Update GlobalStyles.js

#### 2.1 Refactor GlobalStyles to Use Tokens
Update `src/CommonMobile/GlobalStyles.js` to import and use tokens:

**Before:**
```javascript
buttonStyle: {
  marginTop: 10,
  marginBottom: 10,
  paddingTop: 10,
  paddingBottom: 10,
  marginLeft: 8,
  marginRight: 8,
  backgroundColor: COLORS.BLUE,
  borderRadius: 10,
  // ...
}
```

**After:**
```javascript
import { SPACING, RADIUS, SHADOW, COLORS, FONT_SIZE, FONT_WEIGHT } from '../theme';

// ...

buttonStyle: {
  marginTop: SPACING.md,
  marginBottom: SPACING.md,
  paddingTop: SPACING.md,
  paddingBottom: SPACING.md,
  marginLeft: SPACING.sm,
  marginRight: SPACING.sm,
  backgroundColor: COLORS.BLUE,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.BLUE,
  ...SHADOW.sm,
}
```

#### 2.2 Add New Global Styles Using Tokens
Add commonly needed styles that are currently inline:

```javascript
// Input styles
inputDefault: {
  height: SIZE.input.height,
  fontSize: FONT_SIZE.md,
  paddingHorizontal: SPACING.md,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.GRAY,
},

// Text variants (matching TYPOGRAPHY)
textH1: TYPOGRAPHY.h1,
textH2: TYPOGRAPHY.h2,
textBody: TYPOGRAPHY.body,
textLabel: TYPOGRAPHY.label,
textCaption: TYPOGRAPHY.caption,

// Spacing helpers
marginSm: { margin: SPACING.sm },
marginMd: { margin: SPACING.md },
marginLg: { margin: SPACING.lg },
paddingSm: { padding: SPACING.sm },
paddingMd: { padding: SPACING.md },
paddingLg: { padding: SPACING.lg },
```

---

### Phase 3: Migration Strategy (Gradual Rollout)

#### 3.1 Priority Order
1. **Week 1**: Create token files, update GlobalStyles.js
2. **Week 2**: Update all component files (A_Button.js, InputField.js, etc.)
3. **Week 3**: Update high-traffic screens (Login.js, MainScreen.js, Map.js)
4. **Week 4**: Update remaining screens and dialogs

#### 3.2 Migration Pattern for Inline Styles

**Before:**
```javascript
<TextInput
  style={{
    height: 40,
    width: 220,
    marginLeft: 5,
    fontSize: 16,
  }}
/>
```

**After (Option 1 - Using tokens directly):**
```javascript
import { SPACING, FONT_SIZE, SIZE } from '../theme';

<TextInput
  style={{
    height: SIZE.input.height,
    width: 220, // Keep specific widths as-is
    marginLeft: SPACING.xs,
    fontSize: FONT_SIZE.md,
  }}
/>
```

**After (Option 2 - Using GlobalStyles):**
```javascript
<TextInput
  style={[GlobalStyles.inputDefault, { width: 220 }]}
/>
```

#### 3.3 Migration Pattern for StyleSheet.create

**Before:**
```javascript
const styles = StyleSheet.create({
  buttonText: {
    textAlign: 'center',
    color: COLORS.WHITE,
    fontWeight: '700',
  },
});
```

**After:**
```javascript
import { COLORS, FONT_WEIGHT, TYPOGRAPHY } from '../theme';

const styles = StyleSheet.create({
  buttonText: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    color: COLORS.WHITE,
    fontWeight: FONT_WEIGHT.bold,
  },
});
```

---

### Phase 4: Component Updates

#### 4.1 Update A_Button.js
Replace magic numbers with tokens, create variant support:

```javascript
import { COLORS, SPACING, RADIUS, SHADOW, TYPOGRAPHY, SIZE } from '../theme';

// Add size variants
const getButtonStyle = (size = 'default') => {
  const baseStyle = {
    ...SHADOW.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  };

  if (size === 'small') {
    return {
      ...baseStyle,
      height: SIZE.button.heightSmall,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
    };
  }

  return {
    ...baseStyle,
    height: SIZE.button.height,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  };
};
```

#### 4.2 Update InputField.js
Standardize input styling with tokens.

---

### Phase 5: Documentation

#### 5.1 Create Usage Guide
Document in `src/theme/README.md`:
- When to use each spacing value
- Typography variant guidelines
- Color usage guidelines
- Examples of common patterns

#### 5.2 Update CLAUDE.MD
Add section about design tokens:
```markdown
## Design System

The app uses a design token system located in `src/theme/`:
- `tokens.js` - Spacing, colors, sizes, shadows
- `typography.js` - Text styles and variants
- Use tokens instead of magic numbers for consistency
```

---

## Benefits

### Immediate Benefits
1. **Consistency**: All spacing/typography uses same values
2. **Maintainability**: Change once, update everywhere
3. **Readability**: `SPACING.md` vs `10` is self-documenting
4. **Scalability**: Easy to add dark mode, themes, or rebrand

### Long-term Benefits
1. **Design System Foundation**: Ready for component library
2. **Dark Mode**: Can create alternate token sets
3. **A/B Testing**: Easy to test different spacing/sizes
4. **Onboarding**: New developers understand design intent

---

## Risk Mitigation

### Backward Compatibility
- Keep existing COLORS export from Common.js
- Gradual migration - no breaking changes
- GlobalStyles remains available during transition

### Testing Strategy
1. Visual regression testing (manual screenshots before/after)
2. Test on both iOS and Android
3. Test key user flows (login, guide creation, place viewing)
4. Gradual rollout per screen/component

### Rollback Plan
- Keep git history for easy reversion
- Migrate one screen at a time
- If issues arise, only that screen needs rollback

---

## File Structure

```
andiamo/
├── src/
│   ├── theme/
│   │   ├── index.js           # Central export
│   │   ├── tokens.js          # Design tokens
│   │   ├── typography.js      # Typography variants
│   │   └── README.md          # Usage documentation
│   ├── Common/
│   │   └── Common.js          # Keep COLORS here (backward compat)
│   ├── CommonMobile/
│   │   └── GlobalStyles.js    # Update to use tokens
│   ├── components/
│   │   ├── A_Button.js        # Update to use tokens
│   │   ├── InputField.js      # Update to use tokens
│   │   └── ...
│   └── Screens/
│       ├── Login.js           # Update inline styles
│       └── ...
└── DESIGN_TOKENS_PLAN.md      # This file
```

---

## Estimated Effort

- **Phase 1** (Create tokens): 3-4 hours
- **Phase 2** (Update GlobalStyles): 2-3 hours
- **Phase 3-4** (Migration): 8-12 hours (spread over time)
- **Phase 5** (Documentation): 1-2 hours

**Total: ~16-20 hours** for complete implementation

**Quick Win (4 hours)**: Phases 1-2 only
- Create tokens
- Update GlobalStyles
- App looks identical but foundation is ready
- Future changes are easier

---

## Success Metrics

1. **Code Quality**
   - Zero inline magic numbers for spacing/typography
   - All new code uses tokens
   - GlobalStyles uses tokens

2. **Visual Consistency**
   - No visual regressions
   - Consistent spacing throughout app
   - Consistent typography hierarchy

3. **Developer Experience**
   - Faster to build new screens
   - Easier to maintain existing code
   - Clear design intent in code

---

## Next Steps

1. Review and approve this plan
2. Create `src/theme/` directory structure
3. Implement Phase 1 (tokens.js, typography.js)
4. Test token system with one component
5. Update GlobalStyles.js
6. Begin gradual migration
