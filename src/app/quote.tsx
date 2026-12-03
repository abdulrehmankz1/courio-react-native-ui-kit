import { SafeAreaBoundary } from '@/design-system';
import { QuoteScreen } from '@/features/discovery';

export default function QuoteRoute() {
  return (
    <SafeAreaBoundary>
      <QuoteScreen />
    </SafeAreaBoundary>
  );
}
