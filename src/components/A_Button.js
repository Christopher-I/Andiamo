/**
 * A_Button — legacy adapter.
 *
 * This file used to carry its own styles; it now delegates to the
 * <Button> primitive in src/components/primitives. The prop API is preserved
 * so existing call sites (props: text, method, color, icon_before) keep
 * working without edits.
 *
 * New code should import `Button` from '../components/primitives' directly.
 */

import React, { Component } from 'react';
import { View } from 'react-native';
import { connect } from 'react-redux';
import { Button } from './primitives';
import { SPACING, COLORS } from '../theme';

class A_Button extends Component {
  render() {
    const { color, text, icon_before, method, accessibilityLabel } = this.props;

    // Map the legacy `color` prop onto a primitive variant.
    // Known "custom color" calls fall back to a style override so no call site
    // loses its brand color during the migration.
    const variant = !color || color === COLORS.BLUE ? 'primary' : undefined;
    const styleOverride = variant ? null : { backgroundColor: color };

    return (
      <View style={{ marginTop: SPACING.md, marginBottom: SPACING.md, marginHorizontal: SPACING.sm }}>
        <Button
          variant={variant ?? 'primary'}
          size="md"
          label={text}
          leadingIcon={icon_before ?? null}
          onPress={method}
          accessibilityLabel={accessibilityLabel ?? text}
          fullWidth
          style={styleOverride}
        />
      </View>
    );
  }
}

function mapStateToProps() {
  return {};
}
function mapDispatchToProps() {
  return {};
}

export default connect(mapStateToProps, mapDispatchToProps)(A_Button);
