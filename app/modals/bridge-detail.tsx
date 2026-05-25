import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { BridgeDetailCard } from '@/components/common/BridgeDetailCard';
import { ErrorView } from '@/components/ui/Feedback';
import { useMapStore } from '@/store/map.store';
import { useMapData } from '@/api/hooks/useWaterwayData';
import { useTranslation } from '@/i18n/useTranslation';

export default function BridgeDetailModal() {
  const { t } = useTranslation();
  const { bridgeId } = useLocalSearchParams<{ bridgeId: string }>();
  const { dataBbox, clearSelectedPoi } = useMapStore();
  const { bridges } = useMapData(dataBbox);

  const bridge = bridges.find((b) => b.id === bridgeId);

  const handleClose = () => {
    clearSelectedPoi();
    router.back();
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={bridge?.name ?? t('bridge_title')}
        showBack
      />
      <ScrollView contentContainerStyle={styles.content}>
        {bridge ? (
          <BridgeDetailCard bridge={bridge} onClose={handleClose} />
        ) : (
          <ErrorView message="Most nebyl nalezen." />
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
