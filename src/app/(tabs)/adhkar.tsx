import { router } from 'expo-router';
import { Row, Screen, type IconName } from '../../ui/kit';

const CATS: [string, string, IconName][] = [['morning', 'أذكار الصباح', 'sunny'], ['evening', 'أذكار المساء', 'moon'], ['prayer', 'أذكار بعد الصلاة', 'time'], ['sleep', 'أذكار النوم', 'bed'], ['waking', 'أذكار الاستيقاظ', 'alarm'], ['favorites', 'المفضلة', 'heart']];
export default function Adhkar() {
  return <Screen>
    <Row icon="ellipse" title="التسبيح الإلكتروني" onPress={() => router.push('/tasbih')} />
    {CATS.map(([id, title, icon]) => <Row key={id} icon={icon} title={title} onPress={() => router.push({ pathname: '/adhkar/[category]', params: { category: id } })} />)}
  </Screen>;
}
