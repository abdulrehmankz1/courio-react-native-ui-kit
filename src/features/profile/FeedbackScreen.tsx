import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ConfettiBurst, StarRating } from '@/components';
import { Button, Chip, EmptyState, goBack, Input, Screen, Text, toast, useTheme } from '@/design-system';
import { Celebration } from '@/illustrations';
import { StaggerItem } from '@/motion';
import { delay } from '@/services';

import { feedbackCategories } from './data';

const ratingLabel = ['Tap a star to rate', 'Needs work', 'Could be better', 'It’s okay', 'Really good', 'Love it'];

export function FeedbackScreen() {
  const { spacing, illustration } = useTheme();
  const [rating, setRating] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const toggle = (c: string) => setCategories((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]));

  const submit = async () => {
    setSending(true);
    await delay(700);
    setSending(false);
    setSent(true);
    toast.success('Thank you', 'Your feedback reached the team.');
  };

  if (sent) {
    return (
      <Screen header={{ title: 'Feedback', back: true }} scroll={false} footer={<Button label="Done" onPress={goBack} />}>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState illustration={<Celebration palette={illustration} height={180} />} title="Thanks for telling us" message="We read every note. Updates land in What’s new." secondaryAction={{ label: "See what’s new", onPress: () => router.replace('/whats-new') }} />
          <ConfettiBurst burst shape="ring" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen header={{ title: 'Send feedback', back: true }} gap="xl" footer={<Button label="Send feedback" onPress={submit} loading={sending} disabled={rating === 0} accessibilityHint={rating === 0 ? 'Choose a star rating first' : undefined} />}>
      <StaggerItem index={0} style={{ gap: spacing.xs }}>
        <Text variant="title1">How is Courio working for you?</Text>
        <StarRating value={rating} onChange={setRating} size={36} align="start" />
        <Text variant="callout" color={rating ? 'primary' : 'textMuted'}>
          {ratingLabel[rating]}
        </Text>
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.md }}>
        <Text variant="title3">What is it about?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {feedbackCategories.map((c) => (
            <Chip key={c} label={c} selected={categories.includes(c)} onPress={() => toggle(c)} />
          ))}
        </View>
      </StaggerItem>
      <StaggerItem index={2}>
        <Input label="Tell us more" value={message} onChangeText={setMessage} multiline placeholder="What worked, what didn’t, what’s missing" counter maxLength={500} />
      </StaggerItem>
    </Screen>
  );
}
