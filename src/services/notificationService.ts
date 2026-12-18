import notifee, { AndroidImportance, TimestampTrigger, TriggerType } from '@notifee/react-native';
import { ScannedItem } from '../types/bill';
import { storageService } from './storageService';

const CHANNEL_ID = 'bill-expiry-reminders';

class NotificationService {
  private async ensureChannel(): Promise<string> {
    await notifee.requestPermission();
    return notifee.createChannel({
      id: CHANNEL_ID,
      name: 'Bill & Expiry Reminders',
      importance: AndroidImportance.HIGH,
    });
  }

  /**
   * Schedules background local notifications for scanned items so they fire
   * even when the app is closed.
   */
  public async scheduleExpiryNotifications(items: ScannedItem[]): Promise<void> {
    if (items.length === 0) {
      return;
    }

    const channelId = await this.ensureChannel();

    // Schedule a confirmation/reminder notification 10 seconds after adding to main table
    // (fires even if the user closes the app immediately)
    const reminderTrigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: Date.now() + 10 * 1000,
    };

    const { notifyDaysBefore } = storageService.loadSettings();
    const soonestItem = [...items]
      .filter(i => i.expiryDate !== 'No Expiry')
      .sort((a, b) => a.estimatedShelfLifeDays - b.estimatedShelfLifeDays)[0];

    await notifee.createTriggerNotification(
      {
        id: `bill-added-${Date.now()}`,
        title: `FreshTrack: ${items.length} item${items.length > 1 ? 's' : ''} saved`,
        body: soonestItem
          ? `Reminder (${notifyDaysBefore}d notice): ${soonestItem.name} expires in ${soonestItem.estimatedShelfLifeDays} day(s) (${soonestItem.expiryDate}).`
          : 'Your scanned bill items are saved.',
        android: {
          channelId,
          smallIcon: 'ic_notification',
          pressAction: { id: 'default' },
        },
      },
      reminderTrigger,
    );
  }
}

export const notificationService = new NotificationService();
