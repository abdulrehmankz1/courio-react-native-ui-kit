import { Avatar, layout, useTheme, type AvatarProps } from '@/design-system';
import { avatars } from '@/illustrations';
import { useProfileStore } from '@/store';

// The signed-in user's chosen avatar (index into `avatars`, or null for initials) and their name with local edits applied.
export function useMeAvatar(fallbackName: string) {
  const avatar = useProfileStore((s) => s.avatar);
  const first = useProfileStore((s) => s.overrides.firstName);
  const last = useProfileStore((s) => s.overrides.lastName);
  const [fallbackFirst = '', ...rest] = fallbackName.split(/\s+/);
  const name = [first || fallbackFirst, last || rest.join(' ')].filter(Boolean).join(' ');
  return { avatar, name: name || fallbackName };
}

export type MeAvatarProps = Omit<AvatarProps, 'uri' | 'art'> & {
  // Preview another choice (e.g. an unsaved edit) instead of the stored one.
  avatar?: number | null;
};

// "Me" everywhere: the illustrated avatar picked in profile setup, or the initials monogram when none was picked.
export function MeAvatar({ name, size = 'md', avatar: preview, ...rest }: MeAvatarProps) {
  const { illustration } = useTheme();
  const me = useMeAvatar(name);
  const choice = preview === undefined ? me.avatar : preview;
  const Art = choice === null ? undefined : avatars[choice];
  const d = typeof size === 'number' ? size : layout.avatarSize[size];
  return <Avatar {...rest} name={me.name} size={size} art={Art ? <Art size={d} palette={illustration} /> : undefined} />;
}
