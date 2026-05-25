import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { LockDetailCard } from '@/components/common/LockDetailCard';
import { ErrorView } from '@/components/ui/Feedback';
import { useMapStore } from '@/store/map.store';
import { useMapData } from '@/api/hooks/useWaterwayData';
import { useTranslation } from '@/i18n/useTranslation';

export default function LockDetailModal() {
  const { t } = useTranslation();
  const { lockId } = useLocalSearchParams<{ lockId: string }>();
  const { dataBbox, clearSelectedPoi } = useMapStore();
  const { locks } = useMapData(dataBbox);

  const lock = locks.find((l) => l.id === lockId);

  const handleClose = () => {
    clearSelectedPoi();
    router.back();
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={lock?.name ?? t('lock_title')}
        showBack
      />
      <ScrollView contentContainerStyle={styles.content}>
        {lock ? (
          <LockDetailCard lock={lock} onClose={handleClose} />
        ) : (
          <ErrorView message="Plavební komora nebyla nalezena." />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
  },
});
