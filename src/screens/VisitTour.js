import React, { useRef, useState } from 'react';
import {
  View,
  Pressable,
  Image,
  StyleSheet,
  ScrollView,
  Text,
} from 'react-native';
import { ArrowRight, Camera, Store } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import { Label, green, ink } from '../components/ui';

const cards = [
  {
    image: require('../assets/market.jpg'),
    label: 'Fruit market',
    title: 'Every visit',
    emphasis: 'counts.',
    accent: '#F1B445',
  },
  {
    image: require('../assets/bakery.jpg'),
    label: 'Bakery',
    title: 'Keep going',
    emphasis: 'offline.',
    accent: '#E78E63',
  },
  {
    image: require('../assets/flowers.jpg'),
    label: 'Flower shop',
    title: 'Back online?',
    emphasis: 'We’ll sync.',
    accent: '#7DBAD6',
  },
];

export default function VisitTour({ finish }) {
  const [index, setIndex] = useState(0);
  const last = index === cards.length - 1;

  const slider = useRef(null);
  const [width, setWidth] = useState(0);

  function select(next) {
    setIndex(next);
    slider.current?.scrollTo({ x: next * width, animated: true });
  }

  return (
    <>
      <View style={s.header}>
        <View style={s.brand}>
          <Store size={26} color={green} />
          <Label fontSize={21} fontWeight="800">
            StoreScout
          </Label>
        </View>
        <Pressable
          accessibilityRole="button"
          style={s.skip}
          onPress={() => finish(false)}
        >
          <Label fontSize={15} color={green}>
            Skip
          </Label>
        </Pressable>
      </View>
      <View
        style={s.deck}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
      >
        {width > 0 && (
          <ScrollView
            key={width}
            ref={slider}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: index * width, y: 0 }}
            onMomentumScrollEnd={({ nativeEvent }) =>
              setIndex(Math.round(nativeEvent.contentOffset.x / width))
            }
          >
            {cards.map(({ image, label, title, emphasis, accent }) => (
              <View key={label} style={[s.slide, { width }]}>
                <Image
                  accessibilityLabel={label}
                  source={image}
                  style={s.photo}
                />
                <View style={s.caption}>
                  <Text style={s.title}>{title}</Text>
                  <View style={s.emphasis}>
                    <Text style={[s.title, s.highlight]}>{emphasis}</Text>
                    <Svg
                      width={128}
                      height={12}
                      viewBox="0 0 180 12"
                      preserveAspectRatio="none"
                    >
                      <Path
                        d="M3 9 Q72 -1 177 5"
                        stroke={accent}
                        strokeWidth={4}
                        strokeLinecap="round"
                        fill="none"
                      />
                    </Svg>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
      <View style={s.footer}>
        <View style={s.dots}>
          {cards.map(({ label }, i) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={'Show ' + label}
              accessibilityState={{ selected: index === i }}
              style={s.target}
              onPress={() => select(i)}
            >
              <View style={[s.dot, index === i && s.active]} />
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={last ? 'Log a visit' : 'Next slide'}
          style={({ pressed }) => [s.next, pressed && s.pressed]}
          onPress={() => (last ? finish(true) : select(index + 1))}
        >
          <Label color="white">{last ? 'Log visit' : 'Next'}</Label>
          {last ? (
            <Camera size={20} color="white" />
          ) : (
            <ArrowRight size={20} color="white" />
          )}
        </Pressable>
      </View>
    </>
  );
}
const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingTop: 4,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  skip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#E5EFE9',
    borderRadius: 24,
  },
  deck: { flex: 1 },
  slide: { paddingHorizontal: 2 },
  photo: {
    width: '100%',
    height: 0,
    flex: 1,
    borderRadius: 30,
    backgroundColor: '#DFEBE6',
  },
  caption: { paddingTop: 22, paddingHorizontal: 4, paddingBottom: 12 },
  title: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1.5,
    color: ink,
    includeFontPadding: false,
  },
  emphasis: { alignSelf: 'flex-start' },
  highlight: { color: green },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  dots: { flexDirection: 'row' },
  target: {
    minWidth: 32,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 8, height: 8, borderRadius: 6, backgroundColor: '#B5C8BF' },
  active: { width: 30, backgroundColor: green },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 24,
    minHeight: 54,
    backgroundColor: green,
    borderRadius: 28,
  },
  pressed: { opacity: 0.8 },
});
