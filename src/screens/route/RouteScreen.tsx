import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Button } from '@/components/ui/Button';
import { LoadingOverlay, ErrorView, EmptyState } from '@/components/ui/Feedback';
import { RouteWarningItem } from '@/components/common/RouteWarningItem';
import { CoordinateInput } from './components/CoordinateInput';
import { RouteSummaryCard } from './components/RouteSummaryCard';
import { useRouteStore, selectHasRoute } from '@/store/route.store';
import { useVesselStore } from '@/store/vessel.store';
import { usePlanRoute } from '@/api/hooks/usePlanRoute';
import { useLocation } from '@/hooks/useLocation';
import { useTranslation } from '@/i18n/useTranslation';

export function RouteScreen() {
  const { t } = useTranslation();
  const { coordinate } = useLocation();

  const {
    originInput,
    destinationInput,
    plannedRoute,
    setOriginInput,
    setDestinationInput,
    setPlannedRoute,
    clearRoute,
    startNavigation,
  } = useRouteStore();

  const { isConfigured } = useVesselStore();
  const hasRoute = useRouteStore(selectHasRoute);

  const planRouteMutation = usePlanRoute();

  // Naplánovat trasu
  const handlePlanRoute = useCallback(async () => {
    if (!isConfigured) {
      Alert.alert(
        'Chybí parametry lodi',
        t('route_no_vessel'),
        [
          { text: t('cancel'), style: 'cancel' },
          {
            text: 'Nastavení',
            onPress: () => router.push('/(tabs)/settings'),
          },
        ],
      );
      return;
    }

    if (!originInput || !destinationInput) return;

    try {
      const route = await planRouteMutation.mutateAsync({
        origin: originInput,
        destination: destinationInput,
      });
      setPlannedRoute(route);
    } catch {
      // chyba je v planRouteMutation.error
    }
  }, [originInput, destinationInput, isConfigured, planRouteMutation, setPlannedRoute, t]);

  // Spustit navigaci → přepnout na mapu
  const handleStartNavigation = useCallback(() => {
    startNavigation();
    router.push('/(tabs)/');
  }, [startNavigation]);

  const canPlan = !!originInput && !!destinationInput && !planRouteMutation.isPending;

  return (
    <ScreenContainer testID="route-screen">
      <ScreenHeader
        title={t('route_title')}
        rightAction={
          hasRoute
            ? {
                icon: 'close-outline',
                onPress: clearRoute,
                accessibilityLabel: t('route_clear'),
                testID: 'route-clear-header-btn',
              }
            : undefined
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Zadání bodů */}
        <View style={styles.section}>
          <CoordinateInput
            label={t('route_from')}
            placeholder={t('route_from_placeholder')}
            value={originInput}
            iconName="ellipse"
            iconColor="#27ae60"
            onClear={() => setOriginInput(null)}
            onUseMyLocation={
              coordinate
                ? () => setOriginInput(coordinate)
                : undefined
            }
            testID="route-origin-input"
          />

          {/* Spojovací linka */}
          <View style={styles.connector}>
            <View style={styles.connectorLine} />
          </View>

          <CoordinateInput
            label={t('route_to')}
            placeholder={t('route_to_placeholder')}
            value={destinationInput}
            iconName="location"
            iconColor="#e74c3c"
            onClear={() => setDestinationInput(null)}
            testID="route-destination-input"
          />
        </View>

        {/* Nápověda – klepnutím na mapu vyberte body */}
        {!originInput && !destinationInput && (
          <View style={styles.hintBox}>
            <Text style={styles.hintText}>
              💡 Klepněte na mapu a vyberte výchozí a cílový bod trasy.
            </Text>
          </View>
        )}

        {/* Tlačítko plánování */}
        {!hasRoute && (
          <Button
            label={
              planRouteMutation.isPending
                ? t('route_planning')
                : t('route_plan')
            }
            onPress={handlePlanRoute}
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canPlan}
            loading={planRouteMutation.isPending}
            testID="route-plan-btn"
          />
        )}

        {/* Chyba plánování */}
        {planRouteMutation.isError && (
          <View style={styles.errorBox}>
            <ErrorView
              message={t('route_error')}
              onRetry={handlePlanRoute}
              retryLabel={t('retry')}
            />
          </View>
        )}

        {/* Výsledek – souhrn trasy */}
        {plannedRoute && !planRouteMutation.isPending && (
          <>
            <RouteSummaryCard
              route={plannedRoute}
              onStartNavigation={handleStartNavigation}
              onClear={clearRoute}
            />

            {/* Varování na trase */}
            {plannedRoute.warnings.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {t('route_warnings')} ({plannedRoute.warnings.length})
                </Text>
                {plannedRoute.warnings.map((warning) => (
                  <RouteWarningItem key={warning.id} warning={warning} />
                ))}
              </View>
            )}

            {/* Komory na trase */}
            {plannedRoute.locks.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Plavební komory na trase ({plannedRoute.locks.length})
                </Text>
                {plannedRoute.locks.map((lock) => (
                  <View key={lock.id} style={styles.poiRow}>
                    <Text style={styles.poiName}>
                      🔒 {lock.name ?? 'Komora'}
                    </Text>
                    {lock.operatingHours?.raw && (
                      <Text style={styles.poiDetail}>
                        {lock.operatingHours.raw}
                      </Text>
                    )}
                    {lock.phone && (
                      <Text style={styles.poiDetail}>📞 {lock.phone}</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        {/* Prázdný stav */}
        {!originInput && !destinationInput && !hasRoute && (
          <EmptyState
            title="Naplánujte trasu"
            subtitle="Vyberte výchozí a cílový bod na mapě nebo zadejte souřadnice."
            icon="🗺️"
          />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
    flexGrow: 1,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  connector: {
    alignItems: 'center',
    marginVertical: -4,
    zIndex: 1,
  },
  connectorLine: {
    width: 2,
    height: 20,
    backgroundColor: '#cbd5e1',
    borderRadius: 1,
  },
  hintBox: {
    backgroundColor: '#f0f9ff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  hintText: {
    fontSize: 14,
    color: '#0369a1',
    lineHeight: 20,
  },
  errorBox: {
    maxHeight: 120,
  },
  poiRow: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    gap: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  poiName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  poiDetail: {
    fontSize: 13,
    color: '#64748b',
  },
});
