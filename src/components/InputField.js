/**
 * InputField — legacy adapter.
 *
 * Delegates to the <Input> primitive. The original props (title, placeholder,
 * value, handleChange, numberOfLines, width) are preserved so the ~60 edit
 * dialogs that use this component keep working without edits.
 *
 * New code should import `Input` from '../components/primitives' directly.
 */

import React, { Component } from 'react';
import { View } from 'react-native';
import { connect } from 'react-redux';
import { Input } from './primitives';

class InputField extends Component {
  render() {
    const {
      title,
      placeholder,
      value,
      handleChange,
      numberOfLines,
      width,
      error,
      helperText,
    } = this.props;

    const block = (
      <Input
        label={title}
        placeholder={placeholder}
        value={value}
        onChangeText={handleChange}
        numberOfLines={numberOfLines ?? 1}
        multiline={(numberOfLines ?? 1) > 1}
        error={error}
        helperText={helperText}
      />
    );

    if (width) {
      return <View style={{ width }}>{block}</View>;
    }
    return block;
  }
}

function mapStateToProps() {
  return {};
}
function mapDispatchToProps() {
  return {};
}

export default connect(mapStateToProps, mapDispatchToProps)(InputField);
