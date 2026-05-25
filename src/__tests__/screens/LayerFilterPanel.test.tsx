import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { LayerFilterPanel } from '@/screens/map/components/LayerFilterPanel';
import { LayerVisibility } from '@/domain/types';

jest.mock('@/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

const defaultVisibility: LayerVisibility = {
  waterways: true,
  depths: true,
  bridges: true,
  locks: true,
};

describe('LayerFilterPanel', () => {
  it('zobrazí všechny 4 vrstvy', () => {
    const { getByTestId } = render(
      <LayerFilterPanel
        visibility={defaultVisibility}
        onToggle={() => {}}
        onClose={() => {}}
      />,
    );
    expect(getByTestId('layer-toggle-waterways')).toBeTruthy();
    expect(getByTestId('layer-toggle-depths')).toBeTruthy();
    expect(getByTestId('layer-toggle-bridges')).toBeTruthy();
    expect(getByTestId('layer-toggle-locks')).toBeTruthy();
  });

  it('volá onToggle se správným klíčem', () => {
    const onToggle = jest.fn();
    const { getByTestId } = render(
      <LayerFilterPanel
        visibility={defaultVisibility}
        onToggle={onToggle}
        onClose={() => {}}
      />,
    );
    fireEvent(getByTestId('layer-toggle-bridges'), 'valueChange', false);
    expect(onToggle).toHaveBeenCalledWith('bridges');
  });

  it('volá onClose při zavření', () => {
    const onClose = jest.fn();
    const { getByTestId } = render(
      <LayerFilterPanel
        visibility={defaultVisibility}
        onToggle={() => {}}
        onClose={onClose}
      />,
    );
    fireEvent.press(getByTestId('layer-filter-close'));
    expect(onClose).toHaveBeenCalled();
  });
});
