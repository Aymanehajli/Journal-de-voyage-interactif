import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Image, StyleSheet, Pressable, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const KEY = 'photos';

export default function ProfileScreen() {
  const [count, setCount] = useState(0);
  const [first, setFirst] = useState(null);
  const [last, setLast] = useState(null);

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      setCount(list.length);
      if (list.length > 0) {
        setLast(new Date(list[0].date));
        setFirst(new Date(list[list.length - 1].date));
      } else {
        setLast(null);
        setFirst(null);
      }
    } catch (e) {
      console.warn('Erreur chargement profil:', e);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    await load();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon name="account" size={28} color="#0a84ff" />
        <Text style={styles.title}>Profil Voyageur</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Image
            source={{ uri: 'https://i.pravatar.cc/220?img=47' }}
            style={styles.avatar}
          />
          <View style={styles.avatarBadge}>
            <Icon name="camera" size={16} color="white" />
          </View>
        </View>
        
        <Text style={styles.name}>Farah</Text>
        <Text style={styles.bio}>Voyageuse passionnée</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Icon name="image-multiple" size={24} color="#0a84ff" />
            <Text style={styles.statNumber}>{count}</Text>
            <Text style={styles.statLabel}>Photos</Text>
          </View>
        </View>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Icon name="calendar-clock" size={20} color="#8e8e93" />
            <Text style={styles.infoTitle}>Historique</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Icon name="calendar-start" size={16} color="#8e8e93" />
            <Text style={styles.infoLabel}>Première photo :</Text>
            <Text style={styles.infoValue}>
              {first ? first.toLocaleDateString() : '—'}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Icon name="calendar-end" size={16} color="#8e8e93" />
            <Text style={styles.infoLabel}>Dernière photo :</Text>
            <Text style={styles.infoValue}>
              {last ? last.toLocaleDateString() : '—'}
            </Text>
          </View>
        </View>
      </View>

      <Pressable style={styles.refreshButton} onPress={onRefresh}>
        <Icon name="refresh" size={20} color="white" />
        <Text style={styles.refreshText}>Actualiser</Text>
      </Pressable>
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
  profileSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: 'white',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#0a84ff',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0a84ff',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1c1c1e',
    marginBottom: 8,
  },
  bio: {
    fontSize: 16,
    color: '#8e8e93',
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 20,
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    minWidth: 100,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0a84ff',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#8e8e93',
    marginTop: 2,
  },
  infoSection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1c1c1e',
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#8e8e93',
    marginLeft: 8,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1c1c1e',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a84ff',
    marginHorizontal: 16,
    paddingVertical: 16,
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
  refreshText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
