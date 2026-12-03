import { Tag } from '@/design-system';
import type { Invoice, TeamRole } from '@/services';

const INVOICE: Record<Invoice['status'], { label: string; tone: 'success' | 'warning' | 'danger' }> = {
  paid: { label: 'Paid', tone: 'success' },
  due: { label: 'Due', tone: 'warning' },
  overdue: { label: 'Overdue', tone: 'danger' },
};

export const ROLE_LABEL: Record<TeamRole, string> = { owner: 'Owner', admin: 'Admin', dispatcher: 'Dispatcher', viewer: 'Viewer' };

export function InvoiceStatusTag({ status }: { status: Invoice['status'] }) {
  return <Tag label={INVOICE[status].label} tone={INVOICE[status].tone} />;
}
