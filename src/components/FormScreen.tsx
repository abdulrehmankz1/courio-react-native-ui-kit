import type { ReactNode } from 'react';

import { Button, Screen, Stepper, type HeaderProps, type ScreenBackground } from '@/design-system';

export type FormScreenProps = {
  header: HeaderProps;
  children: ReactNode;
  submitLabel: string;
  onSubmit: () => void;
  submitting?: boolean;
  disabled?: boolean;
  secondary?: { label: string; onPress: () => void };
  steps?: readonly string[];
  step?: number;
  background?: ScreenBackground;
};

export function FormScreen({ header, children, submitLabel, onSubmit, submitting, disabled, secondary, steps, step = 0, background }: FormScreenProps) {
  return (
    <Screen
      header={header}
      background={background}
      footer={
        <>
          <Button label={submitLabel} onPress={onSubmit} loading={submitting} disabled={disabled} />
          {secondary ? <Button label={secondary.label} onPress={secondary.onPress} variant="ghost" /> : null}
        </>
      }
    >
      {steps ? <Stepper steps={steps} current={step} showLabels /> : null}
      {children}
    </Screen>
  );
}
