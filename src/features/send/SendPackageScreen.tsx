import { router } from 'expo-router';
import { PackageOpen } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { RangeSlider } from '@/components';
import { Card, Chip, Input, Row, Switch, Text, toast, useTheme } from '@/design-system';
import { useSendDraftStore } from '@/store';
import { formatWeight } from '@/services';

import { SendStepScreen } from './components/SendStepScreen';
import { SizeCard } from './components/SizeCard';
import { SIZE_SPECS, sizeSpec, validatePackage } from './send-logic';

const CONTENTS = ['Documents', 'Clothes', 'Electronics', 'Gift', 'Books', 'Food'];


export function SendPackageScreen() {
  const { spacing } = useTheme();
  const pkg = useSendDraftStore((s) => s.package);
  const setPackage = useSendDraftStore((s) => s.setPackage);
  const [showErrors, setShowErrors] = useState(false);
  const spec = sizeSpec(pkg.size);
  const errors = validatePackage(pkg);

  const next = () => {
    setShowErrors(true);
    if (!errors.description && !errors.weight) router.push('/send/vehicle');
    else toast.error('Check the parcel details', errors.description ?? errors.weight);
  };

  return (
    <SendStepScreen step={1} title="What are you sending?" cta="Choose vehicle" onNext={next}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Parcel size" style={{ gap: spacing.md }}>
        {[SIZE_SPECS.slice(0, 2), SIZE_SPECS.slice(2)].map((pair) => (
          <View key={pair[0].size} style={{ flexDirection: 'row', gap: spacing.md }}>
            {pair.map((s) => (
              <SizeCard key={s.size} spec={s} selected={pkg.size === s.size} onPress={() => setPackage({ size: s.size, weightKg: Math.min(pkg.weightKg, s.maxKg) })} />
            ))}
          </View>
        ))}
      </View>

      <Card variant="outlined" padding="lg">
        <View style={{ gap: spacing.sm }}>
          <Row justify="between" align="flex-end">
            <Text variant="bodyStrong">Weight</Text>
            <Text variant="title2" color="primary" tabular>
              {formatWeight(pkg.weightKg)}
            </Text>
          </Row>
          <RangeSlider
            label="Parcel weight"
            value={pkg.weightKg}
            min={0.5}
            max={spec.maxKg}
            step={spec.maxKg > 30 ? 1 : 0.5}
            format={formatWeight}
            marks={[0.5, spec.maxKg / 2, spec.maxKg]}
            onChange={(weightKg) => setPackage({ weightKg })}
          />
          <Text variant="footnote" color="textMuted">
            A rough guess is fine. Couriers re-weigh at pickup and the price adjusts only if it is more than 20% off.
          </Text>
        </View>
      </Card>

      <View style={{ gap: spacing.md }}>
        <Input
          label="What is inside?"
          leftIcon={PackageOpen}
          placeholder="e.g. Signed contracts in an envelope"
          value={pkg.description}
          onChangeText={(description) => setPackage({ description })}
          onBlur={() => setShowErrors(true)}
          error={showErrors ? errors.description : undefined}
          maxLength={80}
          counter
          autoCapitalize="sentences"
          returnKeyType="done"
        />
        <Row gap="sm" wrap>
          {CONTENTS.map((c) => (
            <Chip key={c} label={c} size="sm" selected={pkg.description === c} onPress={() => setPackage({ description: c })} />
          ))}
        </Row>
      </View>

      <Card variant="outlined" padding="lg">
        <Row gap="md">
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="bodyStrong">Fragile</Text>
            <Text variant="footnote" color="textMuted">
              We add a handle-with-care tag and keep it upright.
            </Text>
          </View>
          <Switch label="Fragile parcel" value={pkg.fragile} onValueChange={(fragile) => setPackage({ fragile })} />
        </Row>
      </Card>
    </SendStepScreen>
  );
}
