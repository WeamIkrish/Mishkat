import Constants from 'expo-constants';
import quran from '../../assets/quran/quran.json';
import { Card, Screen, T } from '../ui/kit';

const sha = quran.sha256 as string | null;
export default function About() {
  return <Screen>
    <Card><T bold size={20}>مشكاة</T><T muted>الإصدار {Constants.expoConfig?.version}</T></Card>
    <Card><T bold>مصدر المصحف</T>
      <T>{sha ? `رواية قالون عن نافع، مستورد من ملف بصمته: ${sha.slice(0, 16)}…` : 'لم يُستورد نص بعد.'}</T>
    </Card>
    <Card><T bold>الخصوصية</T><T>لا يجمع التطبيق بيانات شخصية. تبقى القراءة والعلامات والإعدادات على جهازك. عند الاستماع يتصل الجهاز بخادم archive.org.</T></Card>
  </Screen>;
}
