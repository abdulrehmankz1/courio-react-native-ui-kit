import { useState } from 'react';
import { View } from 'react-native';

import { BottomSheet, Button, Chip, Input, Text, useTheme } from '@/design-system';
import type { TeamMember, TeamRole } from '@/services';

import { INVITE_ROLES, inviteError } from '../team';
import { ROLE_LABEL } from './StatusTags';

const ROLE_HINT: Record<string, string> = {
  admin: 'Manage team, billing and shipments',
  dispatcher: 'Create and assign shipments',
  viewer: 'See shipments and invoices only',
};

export type InviteSheetProps = { visible: boolean; onClose: () => void; onInvite: (email: string, role: TeamRole) => void; members: readonly TeamMember[] };

export function InviteSheet({ visible, onClose, onInvite, members }: InviteSheetProps) {
  const { spacing } = useTheme();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<TeamRole>('dispatcher');
  const [touched, setTouched] = useState(false);
  const error = touched ? inviteError(email, members) : undefined;

  const send = () => {
    setTouched(true);
    if (inviteError(email, members)) return;
    onInvite(email, role);
    setEmail('');
    setTouched(false);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Invite a teammate" snapPoints={[430]} footer={<Button label="Send invite" onPress={send} />}>
      <View style={{ gap: spacing.lg, paddingTop: spacing.sm }}>
        <Input
          label="Work email"
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          value={email}
          onChangeText={setEmail}
          onBlur={() => setTouched(true)}
          error={error}
        />
        <View style={{ gap: spacing.sm }}>
          <Text variant="subhead" weight="semibold">
            Role
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {INVITE_ROLES.map((r) => (
              <Chip key={r} label={ROLE_LABEL[r]} selected={role === r} onPress={() => setRole(r)} />
            ))}
          </View>
          <Text variant="footnote" color="textMuted">
            {ROLE_HINT[role]}
          </Text>
        </View>
      </View>
    </BottomSheet>
  );
}
