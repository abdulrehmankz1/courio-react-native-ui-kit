import { Check, CheckCheck, Clock, Image as ImageIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon, IconLabel, Text, useTheme } from '@/design-system';
import { useEntering } from '@/motion';
import { formatTime, type ChatMessage } from '@/services';

export type ChatBubbleProps = { message: ChatMessage; first?: boolean; last?: boolean; index?: number };

const STATUS_LABEL = { sending: 'Sending', sent: 'Sent', delivered: 'Delivered', read: 'Read' } as const;

export function ChatBubble({ message, first = true, last = true, index = 0 }: ChatBubbleProps) {
  const { colors, spacing, radius } = useTheme();
  const entering = useEntering();
  const mine = message.from === 'me';
  const tail = radius.xs;
  const StatusIcon = message.status === 'sending' ? Clock : message.status === 'sent' ? Check : CheckCheck;
  return (
    <Animated.View
      entering={entering(index, 'fadeUp', 30)}
      style={{ alignItems: mine ? 'flex-end' : 'flex-start', marginTop: first ? spacing.md : spacing.xxs }}
      accessible
      accessibilityLabel={`${mine ? 'You' : 'They'} ${message.attachment ? 'sent a photo' : 'said'}: ${message.text}${/[.!?…]$/.test(message.text.trim()) ? '' : '.'} ${formatTime(message.at)}${mine ? `, ${STATUS_LABEL[message.status]}` : ''}`}
    >
      <View
        style={{
          maxWidth: '80%',
          paddingHorizontal: spacing.md + 2,
          paddingVertical: spacing.sm + 2,
          backgroundColor: mine ? colors.primaryFill : colors.surface,
          borderWidth: mine ? 0 : 1,
          borderColor: colors.line,
          borderRadius: radius.lg,
          borderTopRightRadius: mine && !first ? tail : radius.lg,
          borderBottomRightRadius: mine && !last ? tail : mine ? tail : radius.lg,
          borderTopLeftRadius: !mine && !first ? tail : radius.lg,
          borderBottomLeftRadius: !mine ? tail : radius.lg,
        }}
      >
        {message.attachment ? (
          <View style={{ width: 180, aspectRatio: 4 / 3, marginBottom: spacing.sm, borderRadius: radius.md, backgroundColor: mine ? colors.surface : colors.peach, alignItems: 'center', justifyContent: 'center' }}>
            <Icon icon={ImageIcon} size="lg" color="primary" />
          </View>
        ) : null}
        <Text variant="body" color={mine ? 'onPrimary' : 'text'}>
          {message.text}
        </Text>
      </View>
      {last ? (
        <IconLabel
          label={formatTime(message.at)}
          variant="caption"
          color="textSubtle"
          tabular
          trailingIcon={mine ? StatusIcon : undefined}
          iconColor={message.status === 'read' ? 'primary' : 'textSubtle'}
          style={{ marginTop: spacing.xs, paddingHorizontal: spacing.xs }}
        />
      ) : null}
    </Animated.View>
  );
}
