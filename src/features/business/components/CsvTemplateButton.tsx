import { useState } from 'react';

import { Button, toast } from '@/design-system';
import { delay } from '@/services';

export const CSV_TEMPLATE_NAME = 'courio-bulk-shipments-template.csv';

// Mock download, same shape as the statements export: short wait, then the saved file name.
export function CsvTemplateButton() {
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    await delay(700);
    setBusy(false);
    toast.success('Template downloaded', CSV_TEMPLATE_NAME);
  };
  return <Button label="Download CSV template" variant="ghost" loading={busy} onPress={download} />;
}
