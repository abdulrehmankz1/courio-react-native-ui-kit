import { ArrowUp, Camera, Image as ImageIcon, Paperclip } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { ActionSheet, IconButton, Input, useDisclosure, useTheme } from '@/design-system';
import { useSpringValue } from '@/motion';
import type { ChatAttachment } from '@/services';

export type ChatComposerProps = { onSend: (text: string, attachment?: ChatAttachment) => void; placeholder?: string; disabled?: boolean; maxLength?: number };

export function ChatComposer({ onSend, placeholder = 'Message', disabled, maxLength = 500 }: ChatComposerProps) {
  const { spacing } = useTheme();
  const [text, setText] = useState('');
  const attach = useDisclosure();
  const sendPhoto = (caption: string) => onSend(caption, { kind: 'photo', caption });
  const ready = text.trim().length > 0 && !disabled;
  const s = useSpringValue(ready ? 1 : 0, 'bouncy');
  const send = useAnimatedStyle(() => ({ transform: [{ scale: 0.85 + s.value * 0.15 }] }));

  const submit = () => {
    if (!ready) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <ActionSheet
        visible={attach.visible}
        onClose={attach.close}
        title="Share a photo"
        message="Demo photos stand in for the camera and library."
        options={[
          { label: 'Photo of the parcel', icon: Camera, onPress: () => sendPhoto('Photo of the parcel') },
          { label: 'Photo of the entrance', icon: ImageIcon, onPress: () => sendPhoto('Photo of the entrance') },
        ]}
      />
      <IconButton icon={Paperclip} label="Attach a photo" disabled={disabled} onPress={attach.open} />
      <View style={{ flex: 1 }}>
        <Input
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          accessibilityLabel="Message"
          returnKeyType="send"
          submitBehavior="submit"
          onSubmitEditing={submit}
          maxLength={maxLength}
          disabled={disabled}
          right={
            <Animated.View style={send}>
              <IconButton icon={ArrowUp} label="Send message" variant="filled" size="sm" disabled={!ready} onPress={submit} />
            </Animated.View>
          }
        />
      </View>
    </View>
  );
}
