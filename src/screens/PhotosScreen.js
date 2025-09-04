import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Image, Pressable, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const KEY = 'photos';

async function readPhotos() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

async function writePhotos(list) {
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
}

export default function PhotosScreen() {
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    const list = await readPhotos();
    setItems(list);
    console.log('Photos chargées:', list.length);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const deleteOne = (id) => {
    Alert.alert('Supprimer ?', 'Retirer cette photo du journal ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          const next = items.filter(it => it.id !== id);
          setItems(next);
          await writePhotos(next);
        }
      }
    ]);
  };

  const clearAll = () => {
    if (items.length === 0) return;
    Alert.alert('Tout effacer ?', 'Supprimer toutes les entrées ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Effacer',
        style: 'destructive',
        onPress: async () => {
          setItems([]);
          await writePhotos([]);
        }
      }
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.photoCard}>
      <Image source={{ uri: item.uri }} style={styles.photoImage} />
      <View style={styles.photoInfo}>
        <View style={styles.photoDetails}>
          <View style={styles.dateContainer}>
            <Icon name="calendar" size={16} color="#8e8e93" />
            <Text style={styles.dateText}>{new Date(item.date).toLocaleString()}</Text>
          </View>
          <View style={styles.locationContainer}>
            <Icon name="map-marker" size={16} color="#8e8e93" />
            <Text style={styles.locationText}>
              {item?.coords?.lat?.toFixed?.(4)}, {item?.coords?.lon?.toFixed?.(4)}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => deleteOne(item.id)}
          style={styles.deleteButton}
        >
          <Icon name="delete" size={20} color="white" />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon name="image-multiple" size={28} color="#0a84ff" />
        <Text style={styles.title}>Mes Photos</Text>
        <Text style={styles.subtitle}>{items.length} photo{items.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id ?? it.uri)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="image-outline" size={80} color="#c7c7cc" />
            <Text style={styles.emptyText}>Aucune photo enregistrée</Text>
            <Text style={styles.emptySubtext}>Prenez des photos depuis l'onglet Caméra</Text>
          </View>
        }
      />

      {items.length > 0 && (
        <Pressable
          onPress={clearAll}
          style={styles.clearAllButton}
        >
          <Icon name="delete-sweep" size={20} color="white" />
          <Text style={styles.clearAllText}>Tout effacer</Text>
        </Pressable>
      )}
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
  listContainer: {
    padding: 16,
  },
  photoCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  photoImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  photoInfo: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoDetails: {
    flex: 1,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1c1c1e',
    marginLeft: 6,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    color: '#8e8e93',
    marginLeft: 6,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#ef4444',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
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
  clearAllButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#ef4444',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 25,
    gap: 6,
    shadowColor: '#ef4444',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  clearAllText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});
