import { router } from 'expo-router';

import { PhoneField } from '@/components';
import { Button } from '@/design-system';
import { StaggerItem } from '@/motion';

import { FlowScreen } from './components/FlowScreen';
import { usePhoneLogin } from './use-phone-login';

export function PhoneScreen() {
  const { control, sending, sendCode } = usePhoneLogin();
  return (
    <FlowScreen
      title="Log in with your phone"
      subtitle="We’ll text you a one-time code. Standard message rates may apply."
      actions={
        <>
          <Button label="Send code" onPress={sendCode} loading={sending} />
          <Button label="Use email instead" variant="ghost" onPress={() => router.replace('/login')} />
        </>
      }
    >
      <StaggerItem index={2}>
        <PhoneField control={control} name="phone" label="Mobile number" pickerTitle="Choose your country" returnKeyType="send" onSubmitEditing={sendCode} />
      </StaggerItem>
    </FlowScreen>
  );
}
