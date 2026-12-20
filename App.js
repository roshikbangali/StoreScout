import React, { useEffect, useState } from 'react';
import { AppState, Modal, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TamaguiProvider } from '@tamagui/core';
import { config } from './src/components/ui';
import { useVisits } from './src/hooks/useVisits';

import VisitTour from './src/screens/VisitTour';
import Today from './src/screens/Today';
import VisitForm from './src/screens/VisitForm';

const style = {
  flex: 1,
  backgroundColor: '#F5F7F4',
  paddingHorizontal: 20,
  paddingVertical: 12,
};

export default function App() {
  const model = useVisits();
  const [tourVisible, setTourVisible] = useState(true);
  const [formVisible, setFormVisible] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // The camera and photo picker can background the app during editing.
    if (formVisible || profileVisible || tourVisible) return;
    let backgrounded = false;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') backgrounded = true;
      if (state === 'active' && backgrounded) setTourVisible(true);
    });
    return () => subscription.remove();
  }, [formVisible, profileVisible, tourVisible]);

  function finishTour(logVisit) {
    setTourVisible(false);
    setFormVisible(logVisit);
  }

  const closeForm = () => {
    if (!saving) {
      setFormVisible(false);
    }
  };

  async function saveVisit(draft) {
    setSaving(true);
    try {
      await model.save(draft);
      setFormVisible(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <TamaguiProvider config={config} defaultTheme="light">
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <SafeAreaView style={style}>
          {tourVisible ? (
            <VisitTour finish={finishTour} />
          ) : (
            <Today
              model={model}
              add={() => setFormVisible(true)}
              showTour={() => setTourVisible(true)}
              profileVisible={profileVisible}
              setProfileVisible={setProfileVisible}
            />
          )}
        </SafeAreaView>
        <Modal
          visible={formVisible}
          animationType="slide"
          onRequestClose={closeForm}
        >
          <SafeAreaProvider>
            <SafeAreaView style={style}>
              {formVisible && (
                <VisitForm close={closeForm} saving={saving} save={saveVisit} />
              )}
            </SafeAreaView>
          </SafeAreaProvider>
        </Modal>
      </SafeAreaProvider>
    </TamaguiProvider>
  );
}
