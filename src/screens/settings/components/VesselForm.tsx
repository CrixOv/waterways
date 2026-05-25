import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { vesselSchema, VesselFormValues } from '@/domain/schemas/vessel.schema';
import { useVesselStore } from '@/store/vessel.store';
import { useTranslation } from '@/i18n/useTranslation';

export function VesselForm() {
  const { t } = useTranslation();
  const { vessel, setVessel, isConfigured } = useVesselStore();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<VesselFormValues>({
    resolver: zodResolver(vesselSchema),
    defaultValues: {
      name: vessel.name,
      heightM: vessel.heightM || undefined,
      widthM: vessel.widthM || undefined,
      draftM: vessel.draftM || undefined,
      lengthM: vessel.lengthM || undefined,
      speedKmh: vessel.speedKmh || undefined,
    },
  });

  // Synchronizace pokud se store změní externě
  useEffect(() => {
    reset({
      name: vessel.name,
      heightM: vessel.heightM || undefined,
      widthM: vessel.widthM || undefined,
      draftM: vessel.draftM || undefined,
      lengthM: vessel.lengthM || undefined,
      speedKmh: vessel.speedKmh || undefined,
    });
  }, [vessel, reset]);

  const onSubmit = (data: VesselFormValues) => {
    setVessel(data);
    Alert.alert('✅', t('vessel_saved'));
  };

  const renderNumberField = (
    name: keyof Omit<VesselFormValues, 'name'>,
    labelKey: string,
    suffix: string,
    testID: string,
  ) => (
    <Controller
      key={name}
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <Input
          label={t(labelKey)}
          value={value?.toString() ?? ''}
          onChangeText={(text) => {
            const num = parseFloat(text.replace(',', '.'));
            onChange(isNaN(num) ? undefined : num);
          }}
          onBlur={onBlur}
          error={errors[name]?.message ? t(errors[name]!.message!) : undefined}
          suffix={suffix}
          keyboardType="decimal-pad"
          returnKeyType="next"
          testID={testID}
          accessibilityLabel={t(labelKey)}
        />
      )}
    />
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.kav}
    >
      <View style={styles.form}>
        {/* Název lodi */}
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t('vessel_name')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.name?.message ? t(errors.name.message) : undefined}
              placeholder="Moje loďka"
              returnKeyType="next"
              testID="vessel-name-input"
              accessibilityLabel={t('vessel_name')}
            />
          )}
        />

        {/* Číselné parametry */}
        <View style={styles.grid}>
          <View style={styles.gridCell}>
            {renderNumberField('heightM', 'vessel_height', 'm', 'vessel-height-input')}
          </View>
          <View style={styles.gridCell}>
            {renderNumberField('widthM', 'vessel_width', 'm', 'vessel-width-input')}
          </View>
          <View style={styles.gridCell}>
            {renderNumberField('draftM', 'vessel_draft', 'm', 'vessel-draft-input')}
          </View>
          <View style={styles.gridCell}>
            {renderNumberField('lengthM', 'vessel_length', 'm', 'vessel-length-input')}
          </View>
        </View>

        {/* Rychlost – přes celou šířku */}
        {renderNumberField('speedKmh', 'vessel_speed', 'km/h', 'vessel-speed-input')}

        {/* Nápověda */}
        <View style={styles.hint}>
          <Text style={styles.hintText}>
            💡 Parametry jsou použity pro kontrolu průjezdnosti mostů, plavebních komor a hloubky.
          </Text>
        </View>

        {/* Uložit */}
        <Button
          label={t('save')}
          onPress={handleSubmit(onSubmit)}
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isDirty && isConfigured}
          loading={isSubmitting}
          testID="vessel-save-btn"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  kav: {
    flex: 1,
  },
  form: {
    gap: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridCell: {
    width: '47%',
  },
  hint: {
    backgroundColor: '#f0f9ff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  hintText: {
    fontSize: 13,
    color: '#0369a1',
    lineHeight: 18,
  },
});
