import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import MapLibreGL from '@maplibre/maplibre-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const KEY = 'photos';

export default function MapScreen() {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    const load = async () => {
      const raw = await AsyncStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      const withCoords = list.filter(p => p?.coords?.lat && p?.coords?.lon);
      setPhotos(withCoords);
    };
    load();
  }, []);

  if (photos.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Icon name="map-marker" size={28} color="#0a84ff" />
          <Text style={styles.title}>Carte des Voyages</Text>
          <Text style={styles.subtitle}>Vos photos géolocalisées</Text>
        </View>
        <View style={styles.emptyState}>
          <Icon name="map-outline" size={80} color="#c7c7cc" />
          <Text style={styles.emptyText}>Aucune photo géolocalisée</Text>
          <Text style={styles.emptySubtext}>Prenez des photos pour les voir sur la carte</Text>
        </View>
      </View>
    );
  }

  const first = photos[0];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon name="map-marker" size={28} color="#0a84ff" />
        <Text style={styles.title}>Carte des Voyages</Text>
        <Text style={styles.subtitle}>{photos.length} photo{photos.length !== 1 ? 's' : ''} sur la carte</Text>
      </View>
      
      <View style={styles.mapContainer}>
        <MapLibreGL.MapView
          style={styles.map}
          styleURL="https://demotiles.maplibre.org/style.json"
        >
          <MapLibreGL.Camera
            zoomLevel={12}
            centerCoordinate={[first.coords.lon, first.coords.lat]}
          />

          {photos.map(p => (
            <MapLibreGL.PointAnnotation
              key={String(p.id)}
              id={String(p.id)}
              coordinate={[p.coords.lon, p.coords.lat]}
            >
              <View style={styles.markerContainer}>
                <Image source={{ uri: p.uri }} style={styles.markerImage} />
                <View style={styles.markerBadge}>
                  <Icon name="camera" size={12} color="white" />
                </View>
              </View>
            </MapLibreGL.PointAnnotation>
          ))}
        </MapLibreGL.MapView>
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
    paddingBottom: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e7',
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
  mapContainer: {
    flex: 1,
    borderRadius: 16,
    margin: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    position: 'relative',
  },
  markerImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  markerBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#0a84ff',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
});
