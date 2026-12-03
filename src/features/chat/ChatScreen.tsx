import { router } from 'expo-router';
import { Phone } from 'lucide-react-native';
import { View } from 'react-native';

import { ChatThreadSkeleton, ChatThreadView, ThreadIntro } from '@/components';
import { IconButton, Screen, Text, useLtrRun, useTheme } from '@/design-system';

import { OrderAsync } from '../orders/components/OrderAsync';
import { useRouteId } from '../orders/hooks';
import { useChat, type LoadedChat } from './use-chat';

function OrderBanner({ data }: { data: LoadedChat }) {
  const { colors, spacing, radius } = useTheme();
  const order = data.tracking?.order;
  if (!order) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
        backgroundColor: colors.peachSoft,
        marginTop: spacing.md,
        alignSelf: 'stretch',
      }}
    >
      <Text variant="footnote" weight="bold" color="primary" ltr>
        {order.code}
      </Text>
      <Text variant="footnote" color="textMuted" numberOfLines={1} style={{ flex: 1 }}>
        {order.package.description} · to {order.drop.line1}
      </Text>
    </View>
  );
}

function Thread({ data, chat }: { data: LoadedChat; chat: ReturnType<typeof useChat> }) {
  const { thread, tracking } = data;
  const courier = tracking?.courier;
  const first = thread.title.split(' ')[0];
  const ltr = useLtrRun();
  return (
    <ChatThreadView
      header={{
        title: thread.title,
        subtitle: thread.subtitle,
        back: true,
        right: tracking ? <IconButton icon={Phone} label={`Call ${first}`} onPress={() => router.push({ pathname: '/call/[id]', params: { id: tracking.order.id } })} /> : undefined,
      }}
      top={
        <ThreadIntro
          name={thread.title}
          uri={courier?.avatarUrl}
          caption={courier ? `${courier.vehicleName} · ${ltr(courier.plate)}` : thread.subtitle}
          note="Numbers stay private. Chats are kept for 30 days."
          showName={false}
        >
          <OrderBanner data={data} />
        </ThreadIntro>
      }
      messages={chat.messages}
      typing={chat.typing ? first : null}
      quickReplies={thread.quickReplies}
      placeholder={`Message ${first}`}
      onSend={chat.send}
    />
  );
}

export function ChatScreen() {
  const chat = useChat(useRouteId());
  if (chat.state.data) return <Thread data={chat.state.data} chat={chat} />;
  if (chat.state.loading) return <ChatThreadSkeleton header={{ title: 'Messages', back: true }} showName={false} />;
  return (
    <Screen header={{ title: 'Messages', back: true }}>
      <OrderAsync state={chat.state}>{() => null}</OrderAsync>
    </Screen>
  );
}
