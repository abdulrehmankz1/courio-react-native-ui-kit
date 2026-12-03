import { CircleHelp } from 'lucide-react-native';
import { router } from 'expo-router';

import { AsyncView, ChatThreadSkeleton, ChatThreadView, ThreadIntro } from '@/components';
import { IconButton, Screen } from '@/design-system';

import { useChat, type LoadedChat } from './use-chat';

const AGENT = 'Noah Bennett';

function SupportThread({ data, chat }: { data: LoadedChat; chat: ReturnType<typeof useChat> }) {
  const { thread } = data;
  return (
    <ChatThreadView
      header={{ title: thread.title, subtitle: thread.subtitle, back: true, right: <IconButton icon={CircleHelp} label="Help center" onPress={() => router.push('/help')} /> }}
      top={<ThreadIntro name={AGENT} caption="Courio Support · English, Spanish" note="Conversations are recorded to improve our service." />}
      messages={chat.messages}
      typing={chat.typing ? AGENT.split(' ')[0] : null}
      quickReplies={thread.quickReplies}
      placeholder="Describe your issue"
      onSend={chat.send}
    />
  );
}

export function SupportChatScreen() {
  const chat = useChat('support');
  if (chat.state.data) return <SupportThread data={chat.state.data} chat={chat} />;
  if (chat.state.loading) return <ChatThreadSkeleton header={{ title: 'Courio Support', back: true }} placeholder="Describe your issue" />;
  return (
    <Screen header={{ title: 'Courio Support', back: true }}>
      <AsyncView state={chat.state}>{() => null}</AsyncView>
    </Screen>
  );
}
