import React, { useState, useEffect } from 'react';
import { View, Pressable, Image, StyleSheet } from 'react-native';
import { Store, CloudCheck, Clock3 } from 'lucide-react-native';
import { Label, Hint, green } from './ui';
import { visits } from '../data/database';

export const VisitCard = React.memo(function VisitRow({
  visit,
  showDate = false,
}) {
  const [photo, setPhoto] = useState();
  const [expanded, expand] = useState(false);
  useEffect(() => {
    let mounted = true;
    visits
      .photo(visit.id)
      .then(uri => {
        if (mounted) setPhoto(uri);
      })
      .catch(() => {
        if (mounted) setPhoto(null);
      });
    return () => {
      mounted = false;
    };
  }, [visit.id]);
  return (
    <View style={s.card}>
      <View style={s.row}>
        {photo ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle shop photo"
            onPress={() => expand(!expanded)}
          >
            <Image source={{ uri: photo }} style={s.thumb} />
          </Pressable>
        ) : (
          <View style={s.thumb}>
            <Store color={green} />
          </View>
        )}
        <View style={s.details}>
          <Label fontSize={18}>{visit.shop}</Label>
          <Hint>{visit.outcome}</Hint>
          {showDate && (
            <Hint>
              {new Date(visit.created).toLocaleDateString(undefined, {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })}
            </Hint>
          )}
        </View>
        <Hint>
          {new Date(visit.created).toLocaleTimeString(undefined, {
            hour: 'numeric',
            minute: '2-digit',
          })}
        </Hint>
      </View>
      {photo && expanded ? (
        <Image style={s.full} resizeMode="contain" source={{ uri: photo }} />
      ) : null}
      {visit.note ? <Hint>{visit.note}</Hint> : null}
      <View style={s.line}>
        {visit.synced ? (
          <CloudCheck size={18} color={green} />
        ) : (
          <Clock3 size={16} color="#995208" />
        )}
        <Hint color={visit.synced ? green : '#995208'}>
          {visit.synced ? 'Synced' : 'Pending'}
        </Hint>
      </View>
    </View>
  );
});
const s = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  card: {
    padding: 16,
    backgroundColor: 'white',
    borderColor: '#DFE9E4',
    borderWidth: 1,
    borderRadius: 20,
    marginBottom: 12,
    gap: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  details: { flex: 1, gap: 4 },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: '#DEF2E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  full: { width: '100%', height: 260 },
});
