import { TouchableOpacity } from 'react-native';
import React from 'react';
import { createTamagui, createTokens, styled, View, Text } from '@tamagui/core';

export const green = '#006B51';

export const ink = '#142F2B';

export const muted = '#536B66';
const scale = { 0: 0, 16: 16 };

export const config = createTamagui({
  tokens: createTokens({
    color: { green },
    size: scale,
    space: scale,
    radius: scale,
    zIndex: scale,
  }),
  themes: { light: { background: '#F5F7F4', color: ink } },
  fonts: {},
});

export const Label = styled(Text, {
  color: ink,
  fontSize: 16,
  fontWeight: '600',
});

export const Hint = styled(Text, {
  color: muted,
  fontSize: 14,
});

export function Action({ title, onPress, disabled = false }) {
  return (
    <TouchableOpacity
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
    >
      <View
        backgroundColor={green}
        opacity={disabled ? 0.6 : 1}
        borderRadius={17}
        minHeight={56}
        alignItems="center"
        justifyContent="center"
      >
        <Label color="white" fontSize={17}>
          {title}
        </Label>
      </View>
    </TouchableOpacity>
  );
}
