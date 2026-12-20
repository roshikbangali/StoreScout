import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Maximize2, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PhotoPreview({ uri }) {
  const [visible, setVisible] = useState(false);
  const close = () => setVisible(false);
  return (
    <>
      <Pressable
        accessibilityLabel="Enlarge shop photo"
        accessibilityRole="button"
        onPress={() => setVisible(true)}
      >
        <Image source={{ uri }} style={styles.thumbnail} />
        <View style={styles.expand}>
          <Maximize2 size={18} color="white" />
        </View>
      </Pressable>
      <Modal visible={visible} animationType="fade" onRequestClose={close}>
        <SafeAreaView style={styles.viewer}>
          <Image
            source={{ uri }}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel="Shop front"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close photo"
            style={styles.close}
            onPress={close}
          >
            <X size={28} color="white" />
          </Pressable>
        </SafeAreaView>
      </Modal>
    </>
  );
}
const styles = StyleSheet.create({
  thumbnail: { width: '100%', height: 150 },
  expand: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    padding: 10,
    borderRadius: 20,
    backgroundColor: '#0009',
  },
  viewer: { flex: 1, backgroundColor: '#09110F' },
  image: { ...StyleSheet.absoluteFill },
  close: {
    alignSelf: 'flex-end',
    padding: 12,
    margin: 12,
    borderRadius: 30,
    backgroundColor: '#0009',
  },
});
