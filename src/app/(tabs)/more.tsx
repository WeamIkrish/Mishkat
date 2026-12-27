import { router } from 'expo-router';
import { Row, Screen } from '../../ui/kit';

export default function More() {
  return <Screen>
    <Row icon="search" title="البحث" onPress={() => router.push('/search')} />
    <Row icon="bookmark" title="العلامات المرجعية" onPress={() => router.push('/bookmarks')} />
    <Row icon="mic" title="القراء والتنزيلات" onPress={() => router.push('/reciters')} />
    <Row icon="play-circle" title="المشغل" onPress={() => router.push('/player')} />
    <Row icon="settings" title="الإعدادات" onPress={() => router.push('/settings')} />
    <Row icon="information-circle" title="حول التطبيق ومصدر المصحف" onPress={() => router.push('/about')} />
  </Screen>;
}
