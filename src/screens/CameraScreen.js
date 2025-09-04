
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  PermissionsAndroid,
  Platform,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

/** Demande les permissions Caméra + Localisation (fine + coarse) */
async function requestPermissions() {
  if (Platform.OS === 'android') {
    const cam = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA
    );
    if (cam !== PermissionsAndroid.RESULTS.GRANTED) {
      throw new Error('Permission caméra refusée');
    }

    const coarse = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION
    );
    const fine = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );

    if (
      coarse !== PermissionsAndroid.RESULTS.GRANTED &&
      fine !== PermissionsAndroid.RESULTS.GRANTED
    ) {
      throw new Error('Permission localisation refusée');
    }
  }
}

/** Essaie d'obtenir une position avec plusieurs stratégies et délais */
function getLocationSmart() {
  const getPos = (opts) =>
    new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(resolve, reject, opts);
    });

  // 1) Haute précision (jusqu'à 20s)
  const highAcc = getPos({
    enableHighAccuracy: true,
    timeout: 20000,
    maximumAge: 0,
  });

  // 2) Fallback précision normale (jusqu'à 15s)
  const lowAcc = () =>
    getPos({
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 0,
    });

  // 3) Dernière position connue (jusqu'à 60 min d'âge, 5s de timeout)
  const lastKnown = () =>
    getPos({
      enableHighAccuracy: false,
      timeout: 5000,
      maximumAge: 60 * 60 * 1000,
    });

  return highAcc
    .catch(() => lowAcc())
    .catch(() => lastKnown());
}

async function savePhotoEntry(entry) {
  const key = 'photos';
  const raw = await AsyncStorage.getItem(key);
  const list = raw ? JSON.parse(raw) : [];
  list.unshift(entry);
  await AsyncStorage.setItem(key, JSON.stringify(list));
}

export default function CameraScreen() {
  const [preview, setPreview] = useState(null);

  const takePhoto = async () => {
    try {
      await requestPermissions();

      const res = await launchCamera({
        mediaType: 'photo',
        saveToPhotos: false,
        includeBase64: false,
        quality: 0.9,
      });

      if (res.didCancel) return;
      if (res.errorCode) throw new Error(res.errorMessage || res.errorCode);

      const asset = res.assets?.[0];
      if (!asset?.uri) throw new Error('Aucune image');

      // Récupérer la position GPS avec fallback
      const position = await getLocationSmart();

      const entry = {
        id: Date.now().toString(),
        uri: asset.uri,
        date: new Date().toISOString(),
        coords: {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        },
      };

      await savePhotoEntry(entry);
      setPreview(entry.uri);
      Alert.alert(
        'Photo enregistrée',
        `Lat: ${entry.coords.lat.toFixed(4)}, Lon: ${entry.coords.lon.toFixed(4)}`
      );
    } catch (e) {
      Alert.alert('Erreur', String(e.message || e));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Icon name="camera" size={32} color="#0a84ff" />
          <Text style={styles.iconFallback}>📷</Text>
        </View>
        <Text style={styles.title}>Journal de Voyage</Text>
        <Text style={styles.subtitle}>Capturez vos moments</Text>
      </View>

      <View style={styles.previewContainer}>
        {preview ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: preview }} style={styles.previewImage} />
            <View style={styles.imageOverlay}>
              <View style={styles.iconContainer}>
                <Icon name="check-circle" size={24} color="#34c759" />
                <Text style={styles.iconFallback}>✅</Text>
              </View>
              <Text style={styles.successText}>Photo enregistrée</Text>
            </View>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.iconContainer}>
              <Icon name="camera-outline" size={80} color="#c7c7cc" />
              <Text style={styles.iconFallback}>📷</Text>
            </View>
            <Text style={styles.emptyText}>Aucune photo pour l'instant</Text>
            <Text style={styles.emptySubtext}>Prenez votre première photo pour commencer</Text>
          </View>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <Pressable onPress={takePhoto} style={styles.cameraButton}>
          <View style={styles.iconContainer}>
            <Icon name="camera" size={28} color="white" />
            <Text style={styles.iconFallback}>📷</Text>
          </View>
          <Text style={styles.buttonText}>Prendre une photo</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e7',
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconFallback: {
    position: 'absolute',
    fontSize: 12,
    opacity: 0.3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1c1c1e',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8e8e93',
    marginTop: 4,
  },
  previewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  previewImage: {
    width: width * 0.8,
    height: height * 0.4,
    borderRadius: 16,
  },
  imageOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  successText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34c759',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#8e8e93',
    marginTop: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#c7c7cc',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  buttonContainer: {
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e5e5e7',
  },
  cameraButton: {
    backgroundColor: '#0a84ff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#0a84ff',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
