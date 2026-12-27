import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';
import { Button, Card, Chips, Screen, T, toArabicDigits as ar } from '../ui/kit';
import { useApp } from '../ui/settings';

async function schedule(hour: number | null) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (hour === null) return true;
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('reading', { name: 'تذكير القراءة', importance: Notifications.AndroidImportance.DEFAULT });
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'وردك اليومي', body: 'حان وقت قراءة وردك من القرآن الكريم' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: 'reading' },
  });
  return true;
}
export default function SettingsScreen() {
  const { settings, update } = useApp();
  const remind = async (h: number) => {
    const hour = h < 0 ? null : h;
    if (await schedule(hour)) update({ reminderHour: hour });
    else Alert.alert('الإشعارات غير مسموحة', 'فعّلها من إعدادات الهاتف.');
  };
  return <Screen>
    <Card><T bold>المظهر</T><Chips options={[['system', 'تلقائي'], ['light', 'فاتح'], ['dark', 'ليلي']]} value={settings.theme} onChange={theme => update({ theme })} /></Card>
    <Card><T bold>حجم خط المصحف: {ar(settings.fontSize)}</T>
      <Button outline title="تكبير" onPress={() => update({ fontSize: Math.min(48, settings.fontSize + 2) })} />
      <Button outline title="تصغير" onPress={() => update({ fontSize: Math.max(20, settings.fontSize - 2) })} />
    </Card>
    <Card><T bold>طريقة العرض</T><Chips options={[['text', 'آية آية'], ['page', 'حسب الصفحة']]} value={settings.readerMode} onChange={readerMode => update({ readerMode })} /></Card>
    <Card><T bold>تعديل التاريخ الهجري (أيام)</T><Chips options={[[-2, '-٢'], [-1, '-١'], [0, '٠'], [1, '+١'], [2, '+٢']]} value={settings.hijriOffset} onChange={hijriOffset => update({ hijriOffset })} /></Card>
    <Card><T bold>تذكير يومي</T><Chips options={[[-1, 'بدون'], [6, '٦ صباحًا'], [13, '١ ظهرًا'], [18, '٦ مساءً'], [21, '٩ مساءً']]} value={settings.reminderHour ?? -1} onChange={remind} /></Card>
  </Screen>;
}
