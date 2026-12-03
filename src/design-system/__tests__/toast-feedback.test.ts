import { feedback } from '@/audio';

import { toast } from '../components/Toast';

afterEach(() => {
  jest.restoreAllMocks();
  toast.dismiss();
  toast.dismiss();
});

test('every success toast plays the one success cue', () => {
  const success = jest.spyOn(feedback, 'success').mockReturnValue(true);
  const error = jest.spyOn(feedback, 'error').mockReturnValue(true);
  toast.success('Tip sent');
  toast.show({ title: 'Return booked', tone: 'success' });
  toast.info('Heads up');
  expect(success).toHaveBeenCalledTimes(2);
  expect(error).not.toHaveBeenCalled();
});
