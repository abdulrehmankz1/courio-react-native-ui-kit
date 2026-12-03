import { UserMinus, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { AsyncView } from '@/components';
import { ActionSheet, Button, Chip, Dialog, ListGroup, Screen, Text, toast, useDisclosure, useTheme } from '@/design-system';
import { StaggerItem } from '@/motion';
import { getTeam, useService, type TeamMember, type TeamRole } from '@/services';

import { TeamRow, TeamRowSkeleton } from './components/TeamRow';
import { InviteSheet } from './components/InviteSheet';
import { INVITE_ROLES, countByRole, memberFromEmail } from './team';
import { ROLE_LABEL } from './components/StatusTags';

type Filter = TeamRole | 'all';
const FILTERS: Filter[] = ['all', 'admin', 'dispatcher', 'viewer'];

export function TeamScreen() {
  const { spacing } = useTheme();
  const team = useService(getTeam);
  const invite = useDisclosure();
  const actions = useDisclosure();
  const confirmRemove = useDisclosure();
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<TeamMember>();
  const members = team.data ?? [];
  const update = (fn: (list: TeamMember[]) => TeamMember[]) => team.setData((prev) => fn(prev ?? []));

  const roleOptions = INVITE_ROLES.filter((r) => r !== active?.role).map((r) => ({
    label: `Make ${ROLE_LABEL[r].toLowerCase()}`,
    onPress: () => {
      if (!active) return;
      update((list) => list.map((m) => (m.id === active.id ? { ...m, role: r } : m)));
      toast.success('Role updated', `${active.name} is now ${ROLE_LABEL[r].toLowerCase()}`);
    },
  }));

  return (
    <Screen
      header={{ title: 'Team', variant: 'large' }}
      gap="xl"
      footer={<Button label="Invite a teammate" leftIcon={UserPlus} onPress={invite.open} />}
      overlay={
        <Dialog
          visible={confirmRemove.visible}
          onClose={confirmRemove.close}
          tone="danger"
          icon={UserMinus}
          title={`Remove ${active?.name ?? 'this teammate'}?`}
          message="They lose access to shipments and invoices right away. You can invite them again later."
          actions={[
            { label: 'Cancel', tone: 'cancel' },
            {
              label: 'Remove',
              tone: 'danger',
              onPress: () => {
                if (!active) return;
                update((list) => list.filter((m) => m.id !== active.id));
                toast.success('Removed', active.name);
              },
            },
          ]}
        />
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {FILTERS.map((f) => (
          <Chip key={f} label={`${f === 'all' ? 'Everyone' : `${ROLE_LABEL[f]}s`} ${countByRole(members, f)}`} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </View>
      <AsyncView state={team} skeleton={<ListGroup>{[0, 1, 2, 3, 4].map((i) => <TeamRowSkeleton key={i} />)}</ListGroup>} isEmpty={(m) => m.length === 0} empty={{ title: 'Just you so far', message: 'Invite dispatchers and admins to share the work.', action: { label: 'Invite a teammate', onPress: invite.open } }}>
        {(all) => {
          const shown = all.filter((m) => filter === 'all' || m.role === filter);
          return shown.length ? (
            <StaggerItem>
              <ListGroup>
                {shown.map((m) => (
                  <TeamRow
                    key={m.id}
                    member={m}
                    onPress={
                      m.role === 'owner'
                        ? () => toast.info('Owner access', 'Transfer ownership from company settings.')
                        : () => {
                            setActive(m);
                            actions.open();
                          }
                    }
                  />
                ))}
              </ListGroup>
            </StaggerItem>
          ) : (
            <Text variant="body" color="textMuted" align="center" style={{ paddingVertical: spacing.xxl }}>
              Nobody has this role yet.
            </Text>
          );
        }}
      </AsyncView>
      <InviteSheet
        visible={invite.visible}
        onClose={invite.close}
        members={members}
        onInvite={(email, role) => {
          update((list) => [...list, memberFromEmail(email, role)]);
          toast.success('Invite sent', email);
        }}
      />
      <ActionSheet
        visible={actions.visible}
        onClose={actions.close}
        title={active?.name}
        message={active ? `${ROLE_LABEL[active.role]} · ${active.email}` : undefined}
        options={[
          ...roleOptions,
          ...(active?.status === 'invited' ? [{ label: 'Resend invite', onPress: () => toast.success('Invite resent', active.email) }] : []),
          {
            label: 'Remove from team',
            destructive: true,
            onPress: confirmRemove.open,
          },
        ]}
      />
    </Screen>
  );
}
