import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { ChevronDown, ImagePlus, X } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { profileStore } from '../data/database';
import { blankProfile } from '../data/profile';
import { Action, Label, Hint, green, ink } from './ui';

function Avatar({ uri, large = false }) {
  return (
    <View style={[s.avatar, large && s.large]}>
      {uri ? <Image style={StyleSheet.absoluteFill} source={{ uri }} /> : null}
    </View>
  );
}

export default function ProfileMenu({ visible, setVisible }) {
  const [profile, setProfile] = useState(blankProfile);
  const [draft, setDraft] = useState(blankProfile);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  async function load() {
    try {
      const saved = await profileStore.load();
      setProfile(saved);
      setDraft(saved);
      setLoaded(true);
      setError('');
    } catch {
      setError('Could not load your profile. Tap to retry.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  function open() {
    setDraft(profile);
    setError('');
    setVisible(true);
    if (!loaded) load();
  }
  function close() {
    if (!busy) setVisible(false);
  }

  async function choosePhoto() {
    setBusy(true);
    setError('');
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        maxWidth: 512,
        maxHeight: 512,
        quality: 0.8,
        includeBase64: true,
        assetRepresentationMode: 'compatible',
      });
      if (result.didCancel) return;
      const photo = result.assets?.[0];
      if (
        !photo?.base64 ||
        photo.base64.length > 2000000 ||
        !photo.type?.startsWith('image/')
      ) {
        setError('Could not use this image. Choose another photo.');
        return;
      }
      const avatar = 'data:' + photo.type + ';base64,' + photo.base64;
      setDraft(current => ({ ...current, avatar }));
    } catch {
      setError('Could not open your photos. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const name = draft.name.trim();
    if (draft.name && !name) {
      setError('Enter a username or clear the field.');
      return;
    }
    const updated = { ...draft, name };
    setBusy(true);
    try {
      await profileStore.save(updated);
      setProfile(updated);
      setVisible(false);
    } catch {
      setError('Could not save this profile. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Edit profile, ' + (profile.name || 'StoreScout')}
        style={s.header}
        onPress={open}
      >
        <Avatar uri={profile.avatar} />
        <View style={s.title}>
          <Label numberOfLines={1} fontSize={18} fontWeight="800">
            StoreScout
          </Label>
          <Hint numberOfLines={1}>{profile.name || 'Set up profile'}</Hint>
        </View>
        <ChevronDown size={17} color={green} />
      </Pressable>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <KeyboardAvoidingView
          style={s.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={close}
            accessibilityLabel="Dismiss profile"
          />
          <SafeAreaView edges={['bottom']} style={s.sheet}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={s.content}
            >
              <View style={s.row}>
                <Label fontSize={23}>My profile</Label>
                <Pressable
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Close profile"
                  onPress={close}
                >
                  <X color={ink} />
                </Pressable>
              </View>
              {loaded ? (
                <>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    style={s.picker}
                    onPress={choosePhoto}
                  >
                    <Avatar uri={draft.avatar} large />
                    <View style={s.photoLabel}>
                      <ImagePlus color={green} size={20} />
                      <Label color={green}>
                        {draft.avatar ? 'Change photo' : 'Choose photo'}
                      </Label>
                    </View>
                  </Pressable>
                  {draft.avatar ? (
                    <Pressable
                      disabled={busy}
                      accessibilityRole="button"
                      onPress={() => setDraft({ ...draft, avatar: null })}
                    >
                      <Hint textAlign="center">Remove photo</Hint>
                    </Pressable>
                  ) : null}
                  <Label>Username</Label>
                  <TextInput
                    style={s.input}
                    accessibilityLabel="Username"
                    placeholder="Enter your name"
                    placeholderTextColor="#647971"
                    editable={!busy}
                    value={draft.name}
                    maxLength={40}
                    onChangeText={name => setDraft({ ...draft, name })}
                  />
                  <Hint>Saved on this device only.</Hint>
                  {error ? (
                    <Hint accessibilityRole="alert" color="#963723">
                      {error}
                    </Hint>
                  ) : null}
                  <Action title="Save profile" disabled={busy} onPress={save} />
                </>
              ) : (
                <Pressable onPress={load}>
                  <Hint>{error || 'Loading…'}</Hint>
                </Pressable>
              )}
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexShrink: 1,
    marginRight: 10,
  },
  title: { flexShrink: 1 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 50,
    backgroundColor: '#E3EBE7',
    borderColor: '#C7DAD1',
    borderWidth: 1,
    overflow: 'hidden',
  },
  large: { width: 96, height: 96 },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: '#081F1A66',
  },
  sheet: {
    maxHeight: '94%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: 'white',
  },
  content: { padding: 22, gap: 15 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  picker: { alignItems: 'center', gap: 10 },
  photoLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    borderColor: '#CAD7D2',
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    color: ink,
    fontSize: 17,
  },
});
