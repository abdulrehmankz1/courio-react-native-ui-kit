import type { LucideIcon } from 'lucide-react-native';
import {
  Bike,
  Boxes,
  Car,
  Flame,
  Globe,
  HandHeart,
  Leaf,
  MapPinned,
  Navigation,
  Package,
  PackageCheck,
  Truck,
  Users,
} from 'lucide-react-native';

const registry: Record<string, LucideIcon> = { Bike, Boxes, Car, Flame, Globe, HandHeart, Leaf, MapPinned, Navigation, Package, PackageCheck, Truck, Users };

export const iconFor = (name: string | LucideIcon): LucideIcon => (typeof name === 'string' ? (registry[name] ?? Package) : name);
