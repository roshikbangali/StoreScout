import { VisitCard } from '../components/VisitCard';
import VisitHistory from './VisitHistory';
import ProfileMenu from '../components/ProfileMenu';
import React, { useState } from 'react';
import { View, FlatList, Pressable, Modal, StyleSheet } from 'react-native';
import {
  Store,
  CircleHelp,
  CalendarDays,
  ChevronRight,
  CloudCheck,
  Clock3,
  WifiOff,
  ShoppingBag,
  Camera,
  CheckCircle2,
} from 'lucide-react-native';
import { Label, Hint, Action, green } from '../components/ui';

const renderVisit = ({ item }) => <VisitCard visit={item} />;

function EmptyVisits() {
  return (
    <View style={s.empty}>
      <View style={s.circle}>
        <Store size={72} strokeWidth={1.5} color={green} />
        <View style={s.camera}>
          <Camera color="#173F37" size={22} />
        </View>
      </View>
      <Label fontSize={22}>Ready for your first visit?</Label>
      <Hint textAlign="center">
        Enter a shop name and choose an outcome. You can save offline.
      </Hint>
    </View>
  );
}
export default function Today({
  model,
  add,
  showTour,
  profileVisible,
  setProfileVisible,
}) {
  const { rows, status, error, pending, retry } = model;
  const [historyOpen, setHistoryOpen] = useState(false);
  const closeHistory = () => setHistoryOpen(false);
  const synced = rows.filter(v => v.synced).length;
  const offline = status === 'Offline';
  return (
    <>
      <View style={s.brand}>
        <ProfileMenu visible={profileVisible} setVisible={setProfileVisible} />
        <View style={s.line}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={status + ', retry sync'}
            onPress={retry}
            hitSlop={8}
            style={[s.pill, offline && s.offline]}
          >
            {offline ? (
              <WifiOff color="#713D06" size={16} />
            ) : (
              <CloudCheck color={green} size={17} />
            )}
            <Label color={offline ? '#713D06' : green} fontSize={14}>
              {status}
            </Label>
          </Pressable>
        </View>
      </View>
      <FlatList
        style={s.list}
        data={rows}
        renderItem={renderVisit}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={s.hero}>
              <Hint color="#BAE6D9">
                {new Date().toLocaleDateString(undefined, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </Hint>
              <Label fontSize={30} color="white" fontWeight="700">
                Today’s visits
              </Label>
              <View style={s.stats}>
                {[
                  { name: 'Visits', count: rows.length, Icon: ShoppingBag },
                  { name: 'Synced', count: synced, Icon: CheckCircle2 },
                  {
                    name: 'Pending',
                    count: rows.length - synced,
                    Icon: Clock3,
                  },
                ].map(({ name, count, Icon }) => (
                  <View key={name} style={s.stat}>
                    <View style={s.line}>
                      <Icon
                        size={17}
                        color={name === 'Pending' ? '#FFCE79' : '#91E2C5'}
                      />
                      <Label color="white" fontSize={23}>
                        {error ? '–' : count}
                      </Label>
                    </View>
                    <Hint color="#D7F3E9">{name}</Hint>
                  </View>
                ))}
              </View>
            </View>
            {error ? (
              <Pressable onPress={retry}>
                <Hint color="#A13124">Couldn’t load visits. Tap to retry.</Hint>
              </Pressable>
            ) : null}
            {pending > 0 ? (
              <View style={s.banner}>
                <Clock3 color="#884708" size={18} />
                <View style={s.details}>
                  <Label color="#713D06" fontSize={15}>
                    {pending} pending across all days
                  </Label>
                  <Hint color="#713D06">
                    Saved on this phone.{' '}
                    {offline
                      ? 'Will retry when online.'
                      : status === 'Syncing'
                      ? 'Syncing…'
                      : 'Will retry automatically.'}
                  </Hint>
                </View>
              </View>
            ) : null}
            <View style={s.heading}>
              <Label fontSize={20}>Visit log</Label>
              <Pressable
                accessibilityRole="button"
                onPress={() => setHistoryOpen(true)}
                style={s.line}
                hitSlop={10}
              >
                <CalendarDays size={18} color={green} />
                <Label color={green}>Visit history</Label>
                <ChevronRight color={green} size={17} />
              </Pressable>
            </View>
          </>
        }
        ListEmptyComponent={error ? undefined : <EmptyVisits />}
      />
      <Modal
        visible={historyOpen}
        animationType="slide"
        onRequestClose={closeHistory}
      >
        {historyOpen && <VisitHistory close={closeHistory} todayRows={rows} />}
      </Modal>
      <Action title="＋  Log visit" onPress={add} />
    </>
  );
}
const s = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FFF0D4',
  },
  brand: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  offline: { backgroundColor: '#FFF0D4' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#DDF1E8',
    borderRadius: 24,
  },
  list: { flex: 1, marginBottom: 12 },
  hero: {
    backgroundColor: '#104D41',
    borderRadius: 24,
    padding: 22,
    gap: 5,
    marginVertical: 10,
  },
  stats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#397064',
    marginTop: 13,
    paddingTop: 15,
  },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  empty: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 42,
  },
  circle: {
    width: 128,
    height: 128,
    backgroundColor: '#DEF2E8',
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 4,
    backgroundColor: '#FFD58A',
    padding: 10,
    borderRadius: 24,
  },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 15,
  },
  details: { flex: 1, gap: 4 },
});
