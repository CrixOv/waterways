import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '@/components/ui/Button';

describe('Button', () => {
  it('renderuje label', () => {
    const { getByText } = render(
      <Button label="Potvrdit" onPress={() => {}} />,
    );
    expect(getByText('Potvrdit')).toBeTruthy();
  });

  it('volá onPress při stisku', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <Button label="Klikni" onPress={onPress} testID="btn" />,
    );
    fireEvent.press(getByTestId('btn'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('nevolá onPress pokud je disabled', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <Button label="Disabled" onPress={onPress} disabled testID="btn-disabled" />,
    );
    fireEvent.press(getByTestId('btn-disabled'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('zobrazí ActivityIndicator při loading=true', () => {
    const { queryByText } = render(
      <Button label="Loading" onPress={() => {}} loading />,
    );
    // Label není zobrazen při načítání
    expect(queryByText('Loading')).toBeNull();
  });

  it('accessibilityLabel je nastaven', () => {
    const { getByLabelText } = render(
      <Button label="Uložit" onPress={() => {}} />,
    );
    expect(getByLabelText('Uložit')).toBeTruthy();
  });

  it('accessibilityRole je button', () => {
    const { getByRole } = render(
      <Button label="Test" onPress={() => {}} />,
    );
    expect(getByRole('button')).toBeTruthy();
  });
});
