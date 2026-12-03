import { View } from 'react-native';

import { Avatar, layout, PressableScale, Skeleton, SkeletonLine, spacing, Tag, TagSkeleton, Text } from '@/design-system';
import { formatRelative, type TeamMember } from '@/services';

import { ROLE_LABEL } from './StatusTags';

// Row box shared by TeamRow and TeamRowSkeleton.
export const TEAM_ROW = { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 68, paddingHorizontal: spacing.lg, paddingVertical: spacing.md } as const;

export type TeamRowProps = { member: TeamMember; onPress: () => void };

export function TeamRow({ member, onPress }: TeamRowProps) {
  const invited = member.status === 'invited';
  const seen = member.lastActive ? `Active ${formatRelative(member.lastActive)}` : 'Not joined yet';
  return (
    <PressableScale onPress={onPress} haptic="selection" scaleTo={1} accessibilityLabel={`${member.name}, ${ROLE_LABEL[member.role]}, ${invited ? 'invited' : seen}`}>
      <View style={TEAM_ROW}>
        <Avatar name={member.name} size="md" status={invited ? 'offline' : 'online'} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {member.name}
          </Text>
          <Text variant="footnote" color="textMuted" numberOfLines={1}>
            {member.email}
          </Text>
          <Text variant="footnote" color="textSubtle" numberOfLines={1}>
            {seen}
          </Text>
        </View>
        {invited ? <Tag label={`Invited · ${ROLE_LABEL[member.role]}`} tone="warning" /> : <Tag label={ROLE_LABEL[member.role]} tone={member.role === 'owner' ? 'primary' : 'neutral'} />}
      </View>
    </PressableScale>
  );
}

export function TeamRowSkeleton() {
  return (
    <View style={TEAM_ROW}>
      <Skeleton circle={layout.avatarSize.md} />
      <View style={{ flex: 1, gap: 2 }}>
        <SkeletonLine variant="bodyStrong" width="55%" />
        <SkeletonLine variant="footnote" width="70%" />
        <SkeletonLine variant="footnote" width="40%" />
      </View>
      <TagSkeleton width={64} />
    </View>
  );
}
