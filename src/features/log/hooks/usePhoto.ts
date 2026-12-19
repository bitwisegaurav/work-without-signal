import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

/** Camera flow for the optional photo: permission, capture, and friendly errors. */
export function usePhoto() {
  const [uri, setUri] = useState<string | null>(null);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function take() {
    setError(null);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setCameraDenied(true);
        return;
      }
      setCameraDenied(false);
      const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (res.canceled || !res.assets?.[0]) return; // user backed out: nothing to report
      setUri(res.assets[0].uri);
    } catch {
      setError('Could not open the camera. The photo is optional – you can still save the visit.');
    }
  }

  return { uri, cameraDenied, error, take, remove: () => setUri(null) };
}
