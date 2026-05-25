import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Button } from './Button';

// ---------------------------------------------------------------------------
// LoadingOverlay
// ---------------------------------------------------------------------------

interface LoadingOverlayProps {
  message?: string;
  transparent?: boolean;
}

export function LoadingOverlay({ message, transparent = false }: LoadingOverlayProps) {
  return (
    <View style={[styles.loadingWrap, transparent && styles.transparent]}>
      <ActivityIndicator size="large" color="#0a7abf" />
      {message && <Text style={styles.loadingText}>{message}</Text>}
    </View>
  );
}

// ---------------------------------------------------------------------------
// ErrorView
// ---------------------------------------------------------------------------

interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorView({ message, onRetry, retryLabel = 'Zkusit znovu' }: ErrorViewProps) {
  return (
    <View style={styles.errorWrap}>
      <Text style={styles.errorIcon}>⚠️</Text>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry && (
        <Button
          label={retryLabel}
          onPress={onRetry}
          variant="secondary"
          size="sm"
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// EmptyState
// ---------------------------------------------------------------------------

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  icon?: string;
}

export function EmptyState({ title, subtitle, icon = '🗺️' }: EmptyStateProps) {
  return (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
  },
  transparent: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    ...StyleSheet.absoluteFillObject,
  },
  loadingText: {
    fontSize: 14,
    color: '#475569',
    marginTop: 8,
  },

  errorWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  errorIcon: {
    fontSize: 40,
  },
  errorText: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22,
  },

  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
});
