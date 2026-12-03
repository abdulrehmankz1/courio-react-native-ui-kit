import type { LucideIcon } from 'lucide-react-native';
import { Banknote, CreditCard, Landmark, Nfc, Smartphone, Wallet } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon, useTheme } from '@/design-system';
import type { PaymentMethod, PaymentMethodType } from '@/services';

import { CardNetworkMark } from './CardNetworkMark';

const ICON: Record<PaymentMethodType, LucideIcon> = {
  card: CreditCard,
  apple_pay: Smartphone,
  google_pay: Nfc,
  paywallet: Wallet,
  bank: Landmark,
  wallet: Wallet,
  cash: Banknote,
};

export type MethodMarkProps = { method: Pick<PaymentMethod, 'type' | 'brand'>; size?: number };

export function MethodMark({ method, size = 40 }: MethodMarkProps) {
  const { colors, radius } = useTheme();
  const accent = method.type === 'wallet';
  return (
    <View style={{ width: size, height: size, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: accent ? colors.primarySoft : colors.sunken }}>
      {method.type === 'card' && method.brand ? (
        <CardNetworkMark network={method.brand} tint={colors.text} size={size * 0.62} />
      ) : (
        <Icon icon={ICON[method.type]} size="md" color={accent ? 'primary' : 'text'} />
      )}
    </View>
  );
}
