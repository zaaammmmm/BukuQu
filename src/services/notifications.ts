import { CustomerDebt, IngredientItem, NotificationPrefs } from '../types';
import { formatRupiah, toLocalDateKey } from '../utils/format';

export interface AppReminder {
  id: string;
  category: keyof Omit<NotificationPrefs, 'enabled'>;
  title: string;
  detail: string;
  targetRoute: 'stok' | 'utang-pelanggan' | 'cadangan' | 'beranda';
}

export function buildInAppReminders(params: {
  lowStockIngredients: IngredientItem[];
  unpaidDebts: CustomerDebt[];
  hasBackedUp: boolean;
  hasClosingToday: boolean;
  prefs: NotificationPrefs;
  now?: Date;
}): AppReminder[] {
  const { lowStockIngredients, unpaidDebts, hasBackedUp, hasClosingToday, prefs } = params;
  const list: AppReminder[] = [];

  if (prefs.lowStock && lowStockIngredients.length > 0) {
    list.push({
      id: 'rem-stock',
      category: 'lowStock',
      title: `${lowStockIngredients.length} bahan baku menipis`,
      detail: `${lowStockIngredients[0].name} tinggal ${lowStockIngredients[0].stock} ${lowStockIngredients[0].unit}`,
      targetRoute: 'stok',
    });
  }

  if (prefs.debt && unpaidDebts.length > 0) {
    const total = unpaidDebts.reduce((s, d) => s + d.remainingAmount, 0);
    list.push({
      id: 'rem-debt',
      category: 'debt',
      title: `${unpaidDebts.length} piutang belum lunas`,
      detail: `Total belum tertagih ${formatRupiah(total)}`,
      targetRoute: 'utang-pelanggan',
    });
  }

  if (prefs.backup && !hasBackedUp) {
    list.push({
      id: 'rem-backup',
      category: 'backup',
      title: 'Belum pernah buat cadangan',
      detail: 'Ekspor file cadangan JSON agar data warung aman',
      targetRoute: 'cadangan',
    });
  }

  const hour = (params.now || new Date()).getHours();
  if (prefs.dailyClosing && !hasClosingToday && hour >= 18) {
    list.push({
      id: 'rem-closing',
      category: 'dailyClosing',
      title: 'Waktunya tutup buku harian',
      detail: `Cocokkan kas laci untuk tanggal ${toLocalDateKey(params.now)}`,
      targetRoute: 'beranda',
    });
  }

  return list;
}

export async function triggerLocalBrowserNotification(
  title: string,
  body: string
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/src/assets/images/bukuqu_icon_512_1796629910188.jpg',
          tag: 'bukuqu-local-reminder',
        });
        return true;
      }
    }
    new Notification(title, { body });
    return true;
  } catch {
    return false;
  }
}
