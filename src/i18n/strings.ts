// Kit string catalogue. English is the source and the fallback; every other table is Partial and may lag behind.
// Add a key here first (typed StringKey), then translate it; `npm run audit:i18n` reports coverage per language.
export const en = {
  'tab.home': 'Home',
  'tab.orders': 'Orders',
  'tab.send': 'Send',
  'tab.sendParcel': 'Send a parcel',
  'tab.wallet': 'Wallet',
  'tab.profile': 'Profile',
  'settings.title': 'Settings',
  'settings.account': 'Account',
  'settings.preferences': 'Preferences',
  'settings.support': 'Support',
  'settings.language': 'Language',
  'settings.currency': 'Currency',
  'settings.notifications': 'Notifications',
  'settings.accessibility': 'Accessibility',
  'settings.signOut': 'Sign out',
  'language.title': 'Language',
  'language.search': 'Search languages',
  'language.applied': 'Language changed',
  'language.footnote': 'Menus and tabs switch right away. Right-to-left languages mirror the layout too.',
} as const;

export type StringKey = keyof typeof en;

export type Table = Partial<Record<StringKey, string>>;

const es: Table = {
  'tab.home': 'Inicio', 'tab.orders': 'Pedidos', 'tab.send': 'Enviar', 'tab.sendParcel': 'Enviar un paquete', 'tab.wallet': 'Cartera', 'tab.profile': 'Perfil',
  'settings.title': 'Ajustes', 'settings.account': 'Cuenta', 'settings.preferences': 'Preferencias', 'settings.support': 'Ayuda',
  'settings.language': 'Idioma', 'settings.currency': 'Moneda', 'settings.notifications': 'Notificaciones', 'settings.accessibility': 'Accesibilidad', 'settings.signOut': 'Cerrar sesión',
  'language.title': 'Idioma', 'language.search': 'Buscar idiomas', 'language.applied': 'Idioma cambiado', 'language.footnote': 'Los menús y pestañas cambian al instante.',
};

const fr: Table = {
  'tab.home': 'Accueil', 'tab.orders': 'Commandes', 'tab.send': 'Envoyer', 'tab.sendParcel': 'Envoyer un colis', 'tab.wallet': 'Portefeuille', 'tab.profile': 'Profil',
  'settings.title': 'Réglages', 'settings.account': 'Compte', 'settings.preferences': 'Préférences', 'settings.support': 'Assistance',
  'settings.language': 'Langue', 'settings.currency': 'Devise', 'settings.notifications': 'Notifications', 'settings.accessibility': 'Accessibilité', 'settings.signOut': 'Se déconnecter',
  'language.title': 'Langue', 'language.search': 'Rechercher une langue', 'language.applied': 'Langue modifiée', 'language.footnote': 'Les menus et onglets changent immédiatement.',
};

const de: Table = {
  'tab.home': 'Start', 'tab.orders': 'Bestellungen', 'tab.send': 'Senden', 'tab.sendParcel': 'Paket senden', 'tab.wallet': 'Wallet', 'tab.profile': 'Profil',
  'settings.title': 'Einstellungen', 'settings.account': 'Konto', 'settings.preferences': 'Einstellungen', 'settings.support': 'Hilfe',
  'settings.language': 'Sprache', 'settings.currency': 'Währung', 'settings.notifications': 'Mitteilungen', 'settings.accessibility': 'Bedienungshilfen', 'settings.signOut': 'Abmelden',
  'language.title': 'Sprache', 'language.search': 'Sprachen suchen', 'language.applied': 'Sprache geändert', 'language.footnote': 'Menüs und Tabs wechseln sofort.',
};

const ar: Table = {
  'tab.home': 'الرئيسية', 'tab.orders': 'الطلبات', 'tab.send': 'إرسال', 'tab.sendParcel': 'إرسال طرد', 'tab.wallet': 'المحفظة', 'tab.profile': 'الملف',
  'settings.title': 'الإعدادات', 'settings.account': 'الحساب', 'settings.preferences': 'التفضيلات', 'settings.support': 'الدعم',
  'settings.language': 'اللغة', 'settings.currency': 'العملة', 'settings.notifications': 'الإشعارات', 'settings.accessibility': 'سهولة الاستخدام', 'settings.signOut': 'تسجيل الخروج',
  'language.title': 'اللغة', 'language.search': 'ابحث عن لغة', 'language.applied': 'تم تغيير اللغة', 'language.footnote': 'تتغير القوائم والتبويبات فورًا، ويُعكس اتجاه التصميم للغات من اليمين إلى اليسار.',
};

const ur: Table = {
  'tab.home': 'ہوم', 'tab.orders': 'آرڈرز', 'tab.send': 'بھیجیں', 'tab.sendParcel': 'پارسل بھیجیں', 'tab.wallet': 'والیٹ', 'tab.profile': 'پروفائل',
  'settings.title': 'ترتیبات', 'settings.account': 'اکاؤنٹ', 'settings.preferences': 'ترجیحات', 'settings.support': 'مدد',
  'settings.language': 'زبان', 'settings.currency': 'کرنسی', 'settings.notifications': 'اطلاعات', 'settings.accessibility': 'رسائی', 'settings.signOut': 'سائن آؤٹ',
  'language.title': 'زبان', 'language.search': 'زبان تلاش کریں', 'language.applied': 'زبان تبدیل ہو گئی', 'language.footnote': 'مینو اور ٹیبز فوراً بدل جاتے ہیں، اور دائیں سے بائیں زبانوں میں ترتیب بھی الٹ جاتی ہے۔',
};

export const TABLES: Record<string, Table> = { en, es, fr, de, ar, ur };

export const RTL_LANGUAGES: ReadonlySet<string> = new Set(['ar', 'ur', 'he', 'fa']);

export type Coverage = { language: string; translated: number; total: number; missing: StringKey[] };

// Share of catalogue keys each language translates; untranslated keys fall back to English at runtime.
export function catalogueCoverage(tables: Record<string, Table> = TABLES): Coverage[] {
  const keys = Object.keys(en) as StringKey[];
  return Object.entries(tables).map(([language, table]) => {
    const missing = keys.filter((k) => !table[k]);
    return { language, translated: keys.length - missing.length, total: keys.length, missing };
  });
}
