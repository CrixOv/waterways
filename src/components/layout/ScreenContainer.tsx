import React from 'react';
import { View, StyleSheet, StatusBar, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenContainerProps {
  children: React.ReactNode;
  /** Průhledné pozadí – pro mapovou obrazovku */
  transparent?: boolean;
  /** Vynechá SafeArea padding – pro full-screen mapu */
  noSafeArea?: boolean;
  testID?: string;
}

export function ScreenContainer({
  children,
  transparent = false,
  noSafeArea = false,
  testID,
}: ScreenContainerProps) {
  if (noSafeArea) {
    return (
      <View style={[styles.full, transparent && styles.transparent]} testID={testID}>
        {children}
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.full, transparent && styles.transparent]}
      testID={testID}
    >
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  full: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  transparent: {
    backgroundColor: 'transparent',
  },
});
