import React, { forwardRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  suffix?: string;
  onClear?: () => void;
  testID?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, hint, suffix, onClear, testID, style, ...props }, ref) => {
    const hasError = !!error;

    return (
      <View style={styles.wrapper}>
        {label && (
          <Text style={styles.label} accessibilityRole="text">
            {label}
          </Text>
        )}
        <View style={[styles.inputRow, hasError && styles.inputRowError]}>
          <TextInput
            ref={ref}
            testID={testID}
            accessibilityLabel={label}
            style={[styles.input, style]}
            placeholderTextColor="#94a3b8"
            {...props}
          />
          {suffix && (
            <Text style={styles.suffix}>{suffix}</Text>
          )}
          {onClear && props.value ? (
            <TouchableOpacity
              onPress={onClear}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Vymazat"
              testID={testID ? `${testID}-clear` : undefined}
            >
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          ) : null}
        </View>
        {hasError && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
        {hint && !hasError && (
          <Text style={styles.hint}>{hint}</Text>
        )}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  inputRowError: {
    borderColor: '#e74c3c',
    backgroundColor: '#fff5f5',
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1e293b',
    paddingVertical: 10,
  },
  suffix: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 6,
    fontWeight: '500',
  },
  error: {
    fontSize: 12,
    color: '#e74c3c',
    marginTop: 4,
    marginLeft: 2,
  },
  hint: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    marginLeft: 2,
  },
});
