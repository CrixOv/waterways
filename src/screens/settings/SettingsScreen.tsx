import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { VesselForm } from './components/VesselForm';
import { SettingsSection, SettingsRow } from './components/SettingsSection';
import { useSettingsStore, AppLocale } from '@/store/settings.store';
import { useMapStore } from '@/store/map.store';
import { useTranslation } from '@/i18n/useTranslation';
import type { MapStyle } from '@/domain/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface SelectRowProps {
  label: string;
  options: { value: string; label: string }[];
  selected: string;
  onSelect: (value: string) => void;
  testIDPrefix?: string;
}

function SelectRow({ label, options, selected, onSelect, testIDPrefix }: SelectRowProps) {
  return (
    <View style={styles.selectRow}>
      <Text style={styles.selectLabel}>{label}</Text>
      <View style={styles.selectOptions}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.selectOption,
              selected === opt.value && styles.selectOptionActive,
            ]}
            onPress={() => onSelect(opt.value)}
            accessibilityLabel={opt.label}
            accessibilityState={{ selected: selected === opt.value }}
            testID={testIDPrefix ? `${testIDPrefix}-${opt.value}` : undefined}
          >
            <Text
              style={[
                styles.selectOptionText,
                selected === opt.value && styles.selectOptionTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export function SettingsScreen() {
  const { t } = useTranslation();
  const { locale, setLocale, mapStyle: settingsMapStyle, setMapStyle, clearCache } = useSettingsStore();
  const { mapStyle: currentMapStyle, setMapStyle: setMapMapStyle } = useMapStore();

  const handleMapStyleChange = useCallback(
    (style: string) => {
      setMapStyle(style as MapStyle);
      setMapMapStyle(style as MapStyle);
    },
    [setMapStyle, setMapMapStyle],
  );

  const handleClearCache = useCallback(() => {
    Alert.alert(
      t('settings_cache_clear'),
      'Tato akce smaže všechna stažená data map. Bude nutné je znovu stáhnout.',
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: 'Vymazat',
          style: 'destructive',
          onPress: () => {
            clearCache();
            Alert.alert('✅', t('settings_cache_cleared'));
          },
        },
      ],
    );
  }, [clearCache, t]);

  return (
    <ScreenContainer testID="settings-screen">
      <ScreenHeader title={t('settings_title')} />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Parametry lodi ── */}
        <SettingsSection title={t('settings_vessel')}>
          <SettingsRow last>
            <VesselForm />
          </SettingsRow>
        </SettingsSection>

        {/* ── Jazyk aplikace ── */}
        <SettingsSection title={t('settings_language')}>
          <SettingsRow last>
            <SelectRow
              label={t('settings_language')}
              options={[
                { value: 'cs', label: '🇨🇿 Čeština' },
                { value: 'en', label: '🇬🇧 English' },
              ]}
              selected={locale}
              onSelect={(v) => setLocale(v as AppLocale)}
              testIDPrefix="lang"
            />
          </SettingsRow>
        </SettingsSection>

        {/* ── Styl mapy ── */}
        <SettingsSection title={t('settings_map_style')}>
          <SettingsRow last>
            <SelectRow
              label={t('settings_map_style')}
              options={[
                { value: 'navigation', label: '🧭 ' + t('settings_map_style_navigation') },
                { value: 'satellite', label: '🛰️ ' + t('settings_map_style_satellite') },
                { value: 'outdoors', label: '🌿 ' + t('settings_map_style_outdoors') },
                { value: 'openstreetmap', label: '🗺️ ' + t('settings_map_style_openstreetmap') },
              ]}
              selected={currentMapStyle}
              onSelect={handleMapStyleChange}
              testIDPrefix="mapstyle"
            />
          </SettingsRow>
        </SettingsSection>

        {/* ── Datové zdroje ── */}
        <SettingsSection title={t('settings_data_sources')}>
          <SettingsRow>
            <View style={styles.infoRow}>
              <Ionicons name="map-outline" size={20} color="#0a7abf" />
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>OpenStreetMap</Text>
                <Text style={styles.infoSubtitle}>Vodní cesty, mosty, komory</Text>
              </View>
              <Text style={styles.infoTag}>Overpass API</Text>
            </View>
          </SettingsRow>
          <SettingsRow last>
            <View style={styles.infoRow}>
              <Ionicons name="analytics-outline" size={20} color="#27ae60" />
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>OSM Soundings</Text>
                <Text style={styles.infoSubtitle}>Hloubkové sondáže</Text>
              </View>
              <Text style={styles.infoTag}>seamark:*</Text>
            </View>
          </SettingsRow>
        </SettingsSection>

        {/* ── Správa dat ── */}
        <SettingsSection title="Správa dat">
          <SettingsRow last>
            <TouchableOpacity
              style={styles.dangerRow}
              onPress={handleClearCache}
              accessibilityLabel={t('settings_cache_clear')}
              testID="settings-clear-cache-btn"
            >
              <Ionicons name="trash-outline" size={20} color="#e74c3c" />
              <Text style={styles.dangerText}>{t('settings_cache_clear')}</Text>
              <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
            </TouchableOpacity>
          </SettingsRow>
        </SettingsSection>

        {/* ── O aplikaci ── */}
        <SettingsSection title={t('settings_about')}>
          <SettingsRow>
            <View style={styles.infoRow}>
              <Ionicons name="boat" size={20} color="#0a7abf" />
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>WaterWays</Text>
                <Text style={styles.infoSubtitle}>Navigace po vodních cestách</Text>
              </View>
            </View>
          </SettingsRow>
          <SettingsRow last>
            <View style={styles.infoRow}>
              <Ionicons name="code-slash-outline" size={20} color="#64748b" />
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>{t('settings_version')}</Text>
                <Text style={styles.infoSubtitle}>1.0.0</Text>
              </View>
            </View>
          </SettingsRow>
        </SettingsSection>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Data © OpenStreetMap contributors
          </Text>
          <Text style={styles.footerText}>
            Mapy © Mapbox / © OpenStreetMap contributors
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 20,
    paddingBottom: 40,
  },

  // Select options
  selectRow: {
    gap: 10,
  },
  selectLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  selectOptions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  selectOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  selectOptionActive: {
    borderColor: '#0a7abf',
    backgroundColor: '#e8f4fd',
  },
  selectOptionText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  selectOptionTextActive: {
    color: '#0a7abf',
    fontWeight: '700',
  },

  // Info rows
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
  },
  infoSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 1,
  },
  infoTag: {
    fontSize: 11,
    color: '#94a3b8',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },

  // Danger row
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dangerText: {
    flex: 1,
    fontSize: 15,
    color: '#e74c3c',
    fontWeight: '500',
  },

  // Footer
  footer: {
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#94a3b8',
  },
});
