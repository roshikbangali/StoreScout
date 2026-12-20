import React, { useState, useRef } from 'react';
import {
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Pressable,
  View,
  StyleSheet,
} from 'react-native';
import PhotoPreview from '../components/PhotoPreview';
import { Camera, CheckCircle2, Circle } from 'lucide-react-native';
import { launchCamera } from 'react-native-image-picker';
import { Action, Label, Hint, green, ink } from '../components/ui';
import { SHOP_LIMIT, NOTE_LIMIT, outcomes, validate } from '../data/visit';

const cameraOptions = {
  mediaType: 'photo',
  cameraType: 'back',
  quality: 0.7,
  maxWidth: 1024,
  maxHeight: 1024,
  includeBase64: true,
  saveToPhotos: false,
};

function ErrorText({ value }) {
  return value ? (
    <Hint accessibilityRole="alert" color="#A13124">
      {value}
    </Hint>
  ) : null;
}

function OutcomePicker({ value, disabled, onSelect }) {
  return (
    <View style={styles.options}>
      {outcomes.map(outcome => {
        const selected = value === outcome;
        return (
          <Pressable
            key={outcome}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onSelect(outcome)}
            style={[styles.option, selected && styles.selected]}
          >
            {selected ? (
              <CheckCircle2 size={18} color={green} />
            ) : (
              <Circle size={18} color="#829A91" />
            )}
            <Label fontSize={14} color={selected ? green : ink}>
              {outcome}
            </Label>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function VisitForm({ close, save, saving }) {
  const scroll = useRef(null);
  const noteInput = useRef(null);
  const noteTop = useRef(0);

  const [draft, setDraft] = useState({
    shop: '',
    outcome: '',
    note: '',
    photo: '',
  });
  const [cameraError, setCameraError] = useState('');
  const [takingPhoto, setTakingPhoto] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [failed, setFailed] = useState(false);
  // Block rapid taps before React renders the disabled button.
  const saveInProgress = useRef(false);
  const errors = submitted ? validate(draft) : {};
  const photoAction = draft.photo ? 'Retake photo' : 'Take photo';

  function revealNote() {
    if (noteInput.current?.isFocused()) {
      scroll.current?.scrollTo({ y: noteTop.current });
    }
  }

  function removePhoto() {
    setDraft({ ...draft, photo: '' });
    setCameraError('');
  }

  async function capturePhoto() {
    setTakingPhoto(true);
    setCameraError('');
    try {
      const result = await launchCamera(cameraOptions);
      if (result.didCancel) return;
      const image = result.assets?.[0];
      if (
        !image?.base64 ||
        image.type !== 'image/jpeg' ||
        image.base64.length > 1999977
      ) {
        setCameraError(
          result.errorCode === 'permission'
            ? 'Allow camera access in Settings and try again.'
            : 'Couldn’t use this photo. Try taking another one.',
        );
        return;
      }
      const photo = 'data:image/jpeg;base64,' + image.base64;
      setDraft(current => ({ ...current, photo }));
    } catch {
      setCameraError('Camera unavailable. Check camera access and try again.');
    } finally {
      setTakingPhoto(false);
    }
  }

  async function handleSave() {
    setSubmitted(true);
    if (saveInProgress.current || Object.keys(validate(draft)).length) {
      return;
    }
    saveInProgress.current = true;
    setFailed(false);
    try {
      await save(draft);
    } catch {
      setFailed(true);
      saveInProgress.current = false;
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Label fontSize={28}>Log visit</Label>
        <Pressable disabled={saving} onPress={close} hitSlop={12}>
          <Label color={green}>Cancel</Label>
        </Pressable>
      </View>
      <ScrollView
        style={styles.container}
        ref={scroll}
        onLayout={revealNote}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.fields}>
          <Label>Shop name</Label>
          <TextInput
            style={styles.input}
            editable={!saving}
            accessibilityLabel="Shop name"
            placeholder="Enter shop name"
            placeholderTextColor="#657770"
            autoCapitalize="words"
            maxLength={SHOP_LIMIT}
            value={draft.shop}
            onChangeText={shop => setDraft({ ...draft, shop })}
          />
          <ErrorText value={errors.shop} />
          <Label>Outcome</Label>
          <OutcomePicker
            value={draft.outcome}
            disabled={saving}
            onSelect={outcome => setDraft({ ...draft, outcome })}
          />
          <ErrorText value={errors.outcome} />
          <View
            style={styles.note}
            onLayout={event => {
              noteTop.current = event.nativeEvent.layout.y;
            }}
          >
            <Label>Note (optional)</Label>
            <Hint>
              {draft.note.length}/{NOTE_LIMIT}
            </Hint>
          </View>
          <TextInput
            multiline
            ref={noteInput}
            onFocus={revealNote}
            disableFullscreenUI
            editable={!saving}
            accessibilityLabel="Note"
            style={[styles.input, styles.noteInput]}
            maxLength={NOTE_LIMIT}
            placeholder="Add details or next steps"
            placeholderTextColor="#657770"
            value={draft.note}
            onChangeText={note => setDraft({ ...draft, note })}
          />
          <ErrorText value={errors.note} />
          <Label>Shop front photo (optional)</Label>
          <View style={styles.camera}>
            {draft.photo ? <PhotoPreview uri={draft.photo} /> : null}
            <Pressable
              disabled={takingPhoto || saving}
              accessibilityRole="button"
              onPress={capturePhoto}
              style={styles.cameraLabel}
            >
              <Camera color={green} size={22} />
              <Label color={green}>
                {takingPhoto ? 'Opening camera…' : photoAction}
              </Label>
            </Pressable>
          </View>
          <ErrorText value={cameraError || errors.photo} />
          {draft.photo ? (
            <Pressable
              accessibilityRole="button"
              disabled={saving || takingPhoto}
              onPress={removePhoto}
            >
              <Label color={green}>Remove photo</Label>
            </Pressable>
          ) : null}
          <Hint>Saves on this phone, even offline.</Hint>
        </View>
      </ScrollView>
      <ErrorText
        value={
          failed
            ? 'Couldn’t save. Check device storage and try again.'
            : undefined
        }
      />
      <View style={styles.saveButton}>
        <Action
          title={saving ? 'Saving…' : 'Save visit'}
          onPress={handleSave}
          disabled={saving || takingPhoto}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  input: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 15,
    fontSize: 17,
    color: ink,
    borderColor: '#CAD7D2',
    borderWidth: 1,
  },
  noteInput: { minHeight: 84, maxHeight: 140, textAlignVertical: 'top' },
  saveButton: { marginBottom: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  note: { flexDirection: 'row', justifyContent: 'space-between' },
  fields: { gap: 12, paddingVertical: 12 },
  camera: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#72A999',
    backgroundColor: '#E6F4ED',
    overflow: 'hidden',
  },

  cameraLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 78,
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexGrow: 1,
    flexBasis: '46%',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    minHeight: 52,
    borderColor: '#CAD7D2',
    backgroundColor: 'white',
  },
  selected: { backgroundColor: '#DEF3E9', borderColor: green },
});
