import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const KEY = 'photos';

export default function CalendarScreen() {
  const [marked, setMarked] = useState({});
  const [photoCount, setPhotoCount] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [photosForDate, setPhotosForDate] = useState([]);
  const [allPhotos, setAllPhotos] = useState([]);

  useEffect(() => {
    const load = async () => {
      const raw = await AsyncStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      setAllPhotos(list);
      setPhotoCount(list.length);

      const marks = {};
      list.forEach(p => {
        const day = p.date.split('T')[0]; 
        marks[day] = { 
          marked: true, 
          dotColor: '#0a84ff',
          selected: false,
          selectedColor: '#0a84ff',
        };
      });

      setMarked(marks);
    };
    load();
  }, []);

  const onDayPress = (day) => {
    const dateStr = day.dateString;
    const photosForSelectedDate = allPhotos.filter(p => {
      const photoDate = p.date.split('T')[0];
      return photoDate === dateStr;
    });

    setSelectedDate(dateStr);
    setPhotosForDate(photosForSelectedDate);

    // Update marked dates to show selection
    const updatedMarked = { ...marked };
    Object.keys(updatedMarked).forEach(key => {
      updatedMarked[key].selected = key === dateStr;
    });
    setMarked(updatedMarked);
  };

  const deletePhoto = (photoId) => {
    Alert.alert('Supprimer ?', 'Retirer cette photo du journal ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          const updatedPhotos = allPhotos.filter(p => p.id !== photoId);
          setAllPhotos(updatedPhotos);
          setPhotosForDate(photosForDate.filter(p => p.id !== photoId));
          setPhotoCount(updatedPhotos.length);
          
          // Update marked dates
          const marks = {};
          updatedPhotos.forEach(p => {
            const day = p.date.split('T')[0];
            marks[day] = { 
              marked: true, 
              dotColor: '#0a84ff',
              selected: day === selectedDate,
              selectedColor: '#0a84ff',
            };
          });
          setMarked(marks);
          
          await AsyncStorage.setItem(KEY, JSON.stringify(updatedPhotos));
        }
      }
    ]);
  };

  const renderPhotoItem = ({ item }) => (
    <View style={styles.photoCard}>
      <Image source={{ uri: item.uri }} style={styles.photoImage} />
      <View style={styles.photoInfo}>
        <View style={styles.photoDetails}>
          <View style={styles.timeContainer}>
            <Icon name="clock" size={16} color="#8e8e93" />
            <Text style={styles.timeText}>
              {new Date(item.date).toLocaleTimeString()}
            </Text>
          </View>
          <View style={styles.locationContainer}>
            <Icon name="map-marker" size={16} color="#8e8e93" />
            <Text style={styles.locationText}>
              {item?.coords?.lat?.toFixed?.(4)}, {item?.coords?.lon?.toFixed?.(4)}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => deletePhoto(item.id)}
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
        <Icon name="calendar" size={28} color="#0a84ff" />
        <Text style={styles.title}>Calendrier des Voyages</Text>
        <Text style={styles.subtitle}>{photoCount} photo{photoCount !== 1 ? 's' : ''} prises</Text>
      </View>

      <View style={styles.calendarContainer}>
        <Calendar
          markedDates={marked}
          onDayPress={onDayPress}
          theme={{
            backgroundColor: '#ffffff',
            calendarBackground: '#ffffff',
            textSectionTitleColor: '#1c1c1e',
            selectedDayBackgroundColor: '#0a84ff',
            selectedDayTextColor: '#ffffff',
            todayTextColor: '#0a84ff',
            dayTextColor: '#1c1c1e',
            textDisabledColor: '#c7c7cc',
            dotColor: '#0a84ff',
            selectedDotColor: '#ffffff',
            arrowColor: '#0a84ff',
            monthTextColor: '#1c1c1e',
            indicatorColor: '#0a84ff',
            textDayFontWeight: '500',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '600',
            textDayFontSize: 16,
            textMonthFontSize: 18,
            textDayHeaderFontSize: 14,
          }}
          style={styles.calendar}
        />
      </View>

      {selectedDate && (
        <View style={styles.photosSection}>
          <View style={styles.sectionHeader}>
            <Icon name="image-multiple" size={20} color="#0a84ff" />
            <Text style={styles.sectionTitle}>
              Photos du {new Date(selectedDate).toLocaleDateString()}
            </Text>
            <Text style={styles.photoCount}>
              ({photosForDate.length} photo{photosForDate.length !== 1 ? 's' : ''})
            </Text>
          </View>
          
          {photosForDate.length > 0 ? (
            <FlatList
              data={photosForDate}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderPhotoItem}
              contentContainerStyle={styles.photosList}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Icon name="image-outline" size={60} color="#c7c7cc" />
              <Text style={styles.emptyText}>Aucune photo pour cette date</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.legendDot} />
          <Text style={styles.legendText}>Jour avec photo</Text>
        </View>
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
  calendarContainer: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  calendar: {
    borderRadius: 16,
  },
  photosSection: {
    flex: 1,
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e7',
    backgroundColor: '#f8f9fa',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1c1c1e',
    marginLeft: 8,
    flex: 1,
  },
  photoCount: {
    fontSize: 14,
    color: '#8e8e93',
  },
  photosList: {
    padding: 16,
  },
  photoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  photoImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  photoInfo: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoDetails: {
    flex: 1,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1c1c1e',
    marginLeft: 6,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    color: '#8e8e93',
    marginLeft: 6,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    padding: 8,
    borderRadius: 8,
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
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#8e8e93',
    marginTop: 12,
    fontWeight: '500',
  },
  legend: {
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e5e5e7',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0a84ff',
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#8e8e93',
    fontWeight: '500',
  },
});
