import {
  LayoutDashboard, UserRound, ClipboardCheck, Plane, FolderOpen, FileText,
  Landmark, BookOpen, CalendarDays, MessagesSquare, Wallet, LibraryBig, Settings,
} from 'lucide-react'

export const navigation = [
  { key: 'dashboard', path: '/', icon: LayoutDashboard, group: 'overview' },
  { key: 'profile', path: '/profile', icon: UserRound, group: 'journey' },
  { key: 'eligibility', path: '/eligibility', icon: ClipboardCheck, group: 'journey' },
  { key: 'travel', path: '/travel', icon: Plane, group: 'journey' },
  { key: 'documents', path: '/documents', icon: FolderOpen, group: 'journey' },
  { key: 'application', path: '/application', icon: FileText, group: 'journey' },
  { key: 'ircc', path: '/ircc', icon: Landmark, group: 'journey' },
  { key: 'study', path: '/study', icon: BookOpen, group: 'journey' },
  { key: 'timeline', path: '/timeline', icon: CalendarDays, group: 'organize' },
  { key: 'communication', path: '/communication', icon: MessagesSquare, group: 'organize' },
  { key: 'expenses', path: '/expenses', icon: Wallet, group: 'organize' },
  { key: 'resources', path: '/resources', icon: LibraryBig, group: 'organize' },
  { key: 'settings', path: '/settings', icon: Settings, group: 'settings' },
] as const

export const navigationGroups = ['overview', 'journey', 'organize', 'settings'] as const
