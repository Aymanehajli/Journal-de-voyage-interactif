import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const KEY = 'photos';

export default function CalendarScreen() {
  const [marked, setMarked] = useState({});
  const [photoCount, setPhotoCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      const raw = await AsyncStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      setPhotoCount(list.length);

      const marks = {};
      list.forEach(p => {
        const day = p.date.split('T')[0]; // yyyy-mm-dd
        marks[day] = { 
          marked: true, 
          dotColor: '#0a84ff',
          selected: true,
          selectedColor: '#0a84ff',
        };
      });

      setMarked(marks);
    };
    load();
  }, []);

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
    flex: 1,
    margin: 16,
    backgroundColor: 'white',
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
