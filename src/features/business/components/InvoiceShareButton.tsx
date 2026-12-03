import { Download } from 'lucide-react-native';

import { ShareCapture, ShareCard, useShareAsImage, useShareCardRef } from '@/components';
import { Button, type ButtonProps } from '@/design-system';
import { formatDate, formatMoney, type Invoice } from '@/services';

const STATUS = { paid: { label: 'Paid', tone: 'success' }, due: { label: 'Due', tone: 'warning' }, overdue: { label: 'Overdue', tone: 'danger' } } as const;

export function InvoiceShareCard({ invoice }: { invoice: Invoice }) {
  return (
    <ShareCard
      eyebrow="Invoice"
      title={formatMoney(invoice.amount)}
      subtitle={`${invoice.period} · ${invoice.shipments} shipments`}
      status={STATUS[invoice.status]}
      meta={[
        { label: 'Invoice no.', value: invoice.number },
        { label: 'Issued', value: formatDate(invoice.issuedAt, { year: true }) },
        { label: 'Due', value: formatDate(invoice.dueAt, { year: true }) },
        { label: 'Shipments', value: String(invoice.shipments) },
      ]}
      lines={[{ label: invoice.status === 'paid' ? 'Total paid' : 'Amount due', value: formatMoney(invoice.amount), strong: true }]}
      code={invoice.number}
      codeCaption="Quote this number with your payment"
    />
  );
}

export function InvoiceShareButton({ invoice, variant }: { invoice: Invoice; variant?: ButtonProps['variant'] }) {
  const card = useShareCardRef();
  const { share, sharing } = useShareAsImage(card, {
    title: `Invoice ${invoice.number}`,
    text: `Courio invoice ${invoice.number} · ${invoice.period} · ${formatMoney(invoice.amount)} · due ${formatDate(invoice.dueAt, { year: true })}`,
    fileName: `courio-invoice-${invoice.number}.png`,
  });
  return (
    <>
      <Button label="Share invoice image" variant={variant} leftIcon={Download} loading={sharing} onPress={share} />
      <ShareCapture ref={card}>
        <InvoiceShareCard invoice={invoice} />
      </ShareCapture>
    </>
  );
}
