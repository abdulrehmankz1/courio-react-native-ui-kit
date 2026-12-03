import { useRef, type ComponentRef } from 'react';
import type { View } from 'react-native';

export type ShareTarget = ComponentRef<typeof View>;

export const useShareCardRef = () => useRef<ShareTarget>(null);
