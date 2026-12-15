import type { Icon, IconWeight } from 'phosphor-react-native'
import {
  ArrowsClockwise,
  ArrowsLeftRight,
  ArrowSquareOut,
  ArrowClockwise,
  Bell,
  BookOpenText,
  Camera,
  CaretDown,
  CaretRight,
  CaretUp,
  CheckCircle,
  GraduationCap,
  CircleDashed,
  DeviceMobile,
  Drop,
  Eye,
  FloppyDisk,
  GearSix,
  Hand,
  HardDrives,
  Heart,
  Info,
  Link,
  MagnifyingGlass,
  Money,
  Moon,
  Plus,
  Power,
  Pulse,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Translate,
  Trash,
  TreeStructure,
  TrendUp,
  User,
  UserPlus,
  Users,
  Wallet,
} from 'phosphor-react-native'

/**
 * The app's one icon set: Phosphor (MIT). Names keep the old Ionicons keys so
 * call sites only change the component; `weight` is regular everywhere except
 * the six area icons, which use the duotone AreaIcon.
 */
const ICONS = {
  'add-outline': Plus,
  'book-outline': BookOpenText,
  'camera-outline': Camera,
  'cash-outline': Money,
  'checkmark-circle': CheckCircle,
  'school-outline': GraduationCap,
  'chevron-down': CaretDown,
  'chevron-forward': CaretRight,
  'chevron-up': CaretUp,
  'ellipse-outline': CircleDashed,
  eye: Eye,
  'eye-outline': Eye,
  'git-network-outline': TreeStructure,
  'hand-left-outline': Hand,
  'heart-outline': Heart,
  'information-circle': Info,
  'information-circle-outline': Info,
  'language-outline': Translate,
  'link-outline': Link,
  'moon-outline': Moon,
  'notifications-outline': Bell,
  'open-outline': ArrowSquareOut,
  options: SlidersHorizontal,
  'options-outline': SlidersHorizontal,
  'people-outline': Users,
  'person-add-outline': UserPlus,
  'person-outline': User,
  'phone-portrait-outline': DeviceMobile,
  power: Power,
  'pulse-outline': Pulse,
  'qr-code-outline': QrCode,
  'refresh-outline': ArrowClockwise,
  'save-outline': FloppyDisk,
  search: MagnifyingGlass,
  'search-outline': MagnifyingGlass,
  'server-outline': HardDrives,
  settings: GearSix,
  'settings-outline': GearSix,
  'shield-checkmark-outline': ShieldCheck,
  'sunny-outline': Sun,
  'swap-horizontal-outline': ArrowsLeftRight,
  'sync-outline': ArrowsClockwise,
  'trash-outline': Trash,
  'trending-up-outline': TrendUp,
  'wallet-outline': Wallet,
  'water-outline': Drop,
} as const satisfies Record<string, Icon>

export type AppIconName = keyof typeof ICONS

export function AppIcon({
  color,
  name,
  size = 18,
  weight = 'regular',
}: {
  color?: string
  name: AppIconName
  size?: number
  weight?: IconWeight
}) {
  const IconComponent = ICONS[name]
  return <IconComponent color={color} size={size} weight={weight} />
}
