import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { capitalizeEachWord } from '@/scripts/stringUtils';

const groupByDate = (data) => {
  const sortedData = [...data].sort((a, b) => 
    new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime()
  );
  
  return sortedData.reduce((grouped, item) => {
    const date = item.tanggal;
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(item);
    return grouped;
  }, {});
};

const DetailCard = React.memo(({ item, onPress }) => {
  const nama_ruangan = item.nama_ruangan || item.nama_ruangan_diminta || null;
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.cardHeader}>
        <Text style={styles.roomText}>{nama_ruangan}</Text>
        <Text style={styles.timeText}>
          {`${item.waktu_mulai__format_Hi} - ${item.waktu_selesai__format_Hi}`}
        </Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>Kegiatan: </Text>
          <Text style={styles.infoText}>{capitalizeEachWord(item.jenis_kegiatan)}</Text>
        </View>
        
        {item.id_kelas && (
          <View style={styles.infoContainer}>
            <Text style={styles.labelText}>Kelas: </Text>
            <Text style={styles.infoText}>{item.nama_kelas}</Text>
          </View>
        )}
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>Penanggung Jawab: </Text>
          <Text style={styles.infoText}>{item.nama_guru}</Text>
        </View>
      </View>
      {/* {item.id_jadwal_rutin ? (
            <Text style={styles.responsibleText}>
              ID Jadwal Rutin: {item.id_jadwal_rutin}
            </Text>
          ) : item.id_jadwal_khusus ? (
            <Text style={styles.responsibleText}>
              ID Jadwal Khusus: {item.id_jadwal_khusus}
            </Text>
          ) : item.id_booking ? (
            <Text style={styles.responsibleText}>
              ID Jadwal Booking: {item.id_booking}
            </Text>
          ) : null} */}          
    </TouchableOpacity>
  );
});

const DateSection = React.memo(({ date, schedules, onItemPress }) => (
  <View style={styles.scheduleContainer}>
    <View style={styles.dateContainer}>
      <Text style={styles.dateText}>
        {new Date(date).toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </Text>
    </View>
    <FlashList
      data={schedules}
      renderItem={({ item }) => (
        <DetailCard 
          item={item} 
          onPress={() => onItemPress(item)}
        />
      )}
      estimatedItemSize={150}
      keyExtractor={(item) => 
        item?.id_jadwal_rutin?.toString() || 
        item?.id_jadwal_khusus?.toString() || 
        item?.id_booking?.toString() || 
        Math.random().toString()
      }
      scrollEnabled={false}
    />
  </View>
));

export default function ScheduleList({ scheduleData, onRefresh }) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  
  const groupedData = useMemo(() => groupByDate(scheduleData), [scheduleData]);
  const sortedDates = useMemo(() => 
    Object.keys(groupedData).sort((a, b) => new Date(a) - new Date(b)), 
    [groupedData]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  }, [onRefresh]);

  const handleItemPress = useCallback((item) => {
    let path = '/detailJadwal?';
    if (item.id_jadwal_rutin) {
      path += `id=${item.id_jadwal_rutin}&type=rutin`;
    } else if (item.id_jadwal_khusus) {
      path += `id=${item.id_jadwal_khusus}&type=khusus`;
    } else if (item.id_booking) {
      path += `id=${item.id_booking}&type=booking`;
    }
    router.push(path);
  }, [router]);

  const renderDateSection = useCallback(({ item: date }) => (
    <DateSection
      date={date}
      schedules={groupedData[date]}
      onItemPress={handleItemPress}
    />
  ), [groupedData, handleItemPress]);

  return (
    <View style={styles.mainContainer}>
      <FlashList
        data={sortedDates}
        renderItem={renderDateSection}
        estimatedItemSize={300}
        keyExtractor={(date) => date}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#fff',
    // backgroundColor: '#E9EDF3',
  },
  container: {    
    paddingTop: 10,
    paddingHorizontal: 10,
    paddingBottom: 50,
  },
  scheduleContainer: {
    marginBottom: 24,
  },
  dateContainer: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  dateText: {
    fontSize: 17,
    color: '#333',
    fontFamily: 'Quicksand-Medium',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  roomText: {
    fontSize: 17,
    fontFamily: 'Quicksand-Bold',
    color: 'black',
  },
  timeText: {
    fontSize: 15,
    color: '#666',
    fontFamily: 'Quicksand-SemiBold',
  },
  cardBody: {
    marginTop: 4,
    rowGap: 5,
  },
  infoContainer: {
    flexDirection: 'row',
    // justifyContent: 'center',
    alignItems: 'center',
  },
  labelText: {
    fontSize: 15,
    fontFamily: 'Quicksand-SemiBold',
    color: '#333',    
  },
  infoText: {
    fontSize: 15,
    color: '#333',
    fontFamily: 'Quicksand-Medium',
  },
  detailText: {
    fontSize: 15,
    color: '#555',
    fontFamily: 'Quicksand-Medium',
    marginBottom: 4,
  },
  responsibleText: {
    fontSize: 14,
    fontFamily: 'Quicksand-SemiBold',
    color: '#555',
  },
});

interface Schedule {
  id_jadwal_rutin: number;
  nama_ruangan: string;
  waktu_mulai__format_Hi: string;
  waktu_selesai__format_Hi: string;
  detail_kegiatan: string | null;
  nama_guru: string;
  tanggal: string;
}

interface ScheduleListProps {
  scheduleData: Schedule[];
  onRefresh: () => Promise<void>;
}