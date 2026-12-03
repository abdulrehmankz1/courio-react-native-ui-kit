import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { RATING_LABELS, StarRating } from '@/components';
import { Avatar, Button, Chip, Input, Screen, Skeleton, SkeletonLine, Text, toast, useTheme } from '@/design-system';
import { StaggerItem, useEntering, useLayoutTransition, useSafeAction } from '@/motion';
import { formatDate, type Tracking } from '@/services';

import { OrderAsync } from '../orders/components/OrderAsync';
import { OrderBlocked } from '../orders/components/OrderBlocked';
import { canDo } from '../orders/order-rules';
import { useRouteId, useTrackingData } from '../orders/hooks';
import { useOrderActivityStore } from '../orders/store';

const PRAISE = ['On time', 'Careful with the parcel', 'Friendly', 'Great communication', 'Followed my instructions', 'Professional'];
const ISSUES = ['Arrived late', 'Parcel was damaged', 'Hard to reach', 'Ignored my instructions', 'Unprofessional', 'Wrong drop-off spot'];

function RateForm({
  data,
  rating,
  setRating,
  tags,
  toggle,
  comment,
  setComment,
}: {
  // Undefined while loading: only the courier header is a skeleton, the rest of the form is the same.
  data?: Tracking;
  rating: number;
  setRating: (n: number) => void;
  tags: string[];
  toggle: (t: string) => void;
  comment: string;
  setComment: (c: string) => void;
}) {
  const { spacing, layout } = useTheme();
  const entering = useEntering();
  const layoutTransition = useLayoutTransition();
  const courier = data?.courier;
  const first = courier?.name.split(' ')[0] ?? 'your courier';
  const options = rating >= 4 || rating === 0 ? PRAISE : ISSUES;
  return (
    <>
      <StaggerItem index={0} style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg }}>
        {data ? (
          <>
            {courier ? <Avatar name={courier.name} uri={courier.avatarUrl} size="xl" ring /> : null}
            <Text variant="title2" align="center">
              How was your delivery with {first}?
            </Text>
            <Text variant="subhead" color="textMuted" align="center">
              {data.order.code} · {formatDate(data.order.eta, { weekday: true })}
            </Text>
          </>
        ) : (
          <>
            <Skeleton circle={layout.avatarSize.xl} />
            <SkeletonLine variant="title2" lines={2} width="80%" lastWidth="50%" align="center" />
            <SkeletonLine variant="subhead" width="45%" align="center" />
          </>
        )}
      </StaggerItem>
      <StaggerItem index={1} style={{ gap: spacing.sm }}>
        <StarRating value={rating} onChange={setRating} />
        <Text variant="headline" color={rating ? 'primary' : 'textSubtle'} align="center" accessibilityLiveRegion="polite">
          {rating ? RATING_LABELS[rating - 1] : 'Tap a star to rate'}
        </Text>
      </StaggerItem>
      <Animated.View key={rating >= 4 || rating === 0 ? 'praise' : 'issues'} entering={entering(0)} layout={layoutTransition}>
        <View style={{ gap: spacing.md, opacity: rating ? 1 : 0.5 }}>
          <Text variant="bodyStrong">{rating === 0 ? 'Then tell us more' : rating >= 4 ? `What did ${first} do well?` : 'What went wrong?'}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {options.map((t) => (
              <Chip key={t} label={t} size="sm" disabled={!rating} selected={tags.includes(t)} onPress={() => toggle(t)} />
            ))}
          </View>
          <Input
            label="Add a comment"
            placeholder={rating >= 4 || rating === 0 ? 'Optional, shared with your courier' : 'Optional, only our support team sees this'}
            multiline
            maxLength={280}
            value={comment}
            onChangeText={setComment}
            disabled={!rating}
            counter
          />
        </View>
      </Animated.View>
    </>
  );
}

export function RateScreen() {
  const id = useRouteId();
  const state = useTrackingData(id);
  const patch = useOrderActivityStore((s) => s.patch);
  const { stars } = useLocalSearchParams<{ stars?: string }>();
  const [rating, setRating] = useState(() => Math.min(5, Math.max(0, Number(stars) || 0)));
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const runOnce = useSafeAction();

  const changeRating = (n: number) => {
    if (n >= 4 !== rating >= 4) setTags([]);
    setRating(n);
  };
  const toggle = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  const submit = () => {
    setSaving(true);
    runOnce(() => {
      patch(id, { rating });
      toast.success('Thanks for rating', rating >= 4 ? 'We passed your compliments on.' : 'Our team will review this delivery.');
      if (rating >= 4 && state.data?.courier) router.replace({ pathname: '/tip/[id]', params: { id } });
      else router.replace({ pathname: '/orders/[id]', params: { id } });
    }, 600);
  };

  return (
    <Screen header={{ title: 'Rate delivery', back: true }} gap="xxl" footer={(state.data && (saving || canDo('rate', state.data.order))) || (state.loading && !state.data) ? <Button label="Submit rating" disabled={rating === 0 || !state.data} loading={saving} onPress={submit} /> : undefined}>
      <OrderAsync state={state} skeleton={<RateForm rating={rating} setRating={changeRating} tags={tags} toggle={toggle} comment={comment} setComment={setComment} />}>{(data) => !saving && !canDo('rate', data.order) ? <OrderBlocked action="rate" order={data.order} /> : <RateForm data={data} rating={rating} setRating={changeRating} tags={tags} toggle={toggle} comment={comment} setComment={setComment} />}</OrderAsync>
    </Screen>
  );
}
