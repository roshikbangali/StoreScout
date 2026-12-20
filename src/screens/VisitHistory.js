import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  View,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import { Label, Hint, green, ink } from '../components/ui';
import { VisitCard } from '../components/VisitCard';
import { visits } from '../data/database';
import { periods, visitRanges } from '../data/periods';

function rangeLabel(period, start, end) {
  const date = new Date(start);
  if (period === 'Month')
    return date.toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
  if (period === 'Day')
    return date.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  const short = { day: 'numeric', month: 'short' };
  return (
    date.toLocaleDateString(undefined, short) +
    ' – ' +
    new Date(end - 1).toLocaleDateString(undefined, {
      ...short,
      year: 'numeric',
    })
  );
}
const renderVisit = ({ item }) => <VisitCard visit={item} showDate />;

export default function VisitHistory({ close, todayRows }) {
  const [period, setPeriod] = useState('Day');
  const [anchor, setAnchor] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const now = Date.now();
  const ranges = visitRanges(new Date(anchor ?? now));
  const { start, end } = ranges[period];
  // A week can cross a month boundary. Fetch the union once for all three counts.
  const from = Math.min(ranges.Month.start, ranges.Week.start);
  const until = Math.max(ranges.Month.end, ranges.Week.end);

  useEffect(() => {
    setLoading(true);
  }, [from, until, retry]);

  useEffect(() => {
    let active = true;
    setError(false);
    visits
      .between(from, until)
      .then(result => {
        if (active) setRows(result);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [from, until, todayRows, retry]);

  function navigate(timestamp) {
    setAnchor(
      timestamp >= visitRanges(new Date())[period].start ? null : timestamp,
    );
  }
  function inPeriod(key) {
    const range = ranges[key];
    return rows.filter(
      visit => visit.created >= range.start && visit.created < range.end,
    );
  }
  const groups = {
    Day: inPeriod('Day'),
    Week: inPeriod('Week'),
    Month: inPeriod('Month'),
  };
  const selected = groups[period];
  const current = end > now;
  return (
    <SafeAreaView style={s.page}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          hitSlop={10}
          onPress={close}
        >
          <ArrowLeft color={ink} size={25} />
        </Pressable>
        <Label flex={1} fontSize={25} fontWeight="700">
          Visit history
        </Label>
        {anchor !== null && (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setAnchor(null)}
          >
            <Label color={green}>Today</Label>
          </Pressable>
        )}
      </View>
      <View style={s.tabs}>
        {periods.map(key => {
          const active = key === period;
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setPeriod(key)}
              style={[s.tab, active && s.active]}
            >
              <Hint color={active ? '#D7F3E9' : green}>{key}</Hint>
              <Label fontSize={26} color={active ? 'white' : ink}>
                {loading || error ? '–' : groups[key].length}
              </Label>
            </Pressable>
          );
        })}
      </View>
      <View style={s.dates}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Previous ' + period}
          style={s.arrow}
          onPress={() => navigate(start - 1)}
        >
          <ChevronLeft color={green} />
        </Pressable>
        <View style={s.center}>
          <Label textAlign="center">{rangeLabel(period, start, end)}</Label>
          {!loading && !error && (
            <Hint accessibilityLiveRegion="polite">
              {selected.length} {selected.length === 1 ? 'visit' : 'visits'}
            </Hint>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Next ' + period}
          disabled={current}
          style={s.arrow}
          onPress={() => navigate(end)}
        >
          <ChevronRight color={current ? '#BCCBC6' : green} />
        </Pressable>
      </View>
      {loading ? (
        <ActivityIndicator color={green} />
      ) : error ? (
        <Pressable onPress={() => setRetry(retry + 1)}>
          <Hint color="#A13124">Couldn’t load visits. Tap to retry.</Hint>
        </Pressable>
      ) : (
        <FlatList
          key={period + start}
          data={selected}
          renderItem={renderVisit}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.empty}>
              <CalendarDays size={38} color={green} />
              <Label>No visits this {period.toLowerCase()}</Label>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#F5F7F4',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 20,
  },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 5,
    borderRadius: 18,
    backgroundColor: '#E0EFE8',
  },
  active: { backgroundColor: '#104D41' },
  dates: { flexDirection: 'row', alignItems: 'center', paddingVertical: 20 },
  arrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 22,
  },
  center: { flex: 1, alignItems: 'center', gap: 4 },
  empty: { paddingTop: 60, gap: 14, alignItems: 'center' },
});
