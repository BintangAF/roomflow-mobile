import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { capitalizeEachWord } from '@/scripts/stringUtils';

interface Schedule {
<<<<<<< HEAD
  id_jadwal: number | string;
=======
>>>>>>> master
  id_jadwal_rutin?: number | string;
  id_jadwal_khusus?: number | string;
  id_booking?: number | string;
  id_kelas?: number | string;
  nama_ruangan?: string | null;
  nama_ruangan_diminta?: string | null;
  waktu_mulai_format_Hi: string;
  waktu_selesai_format_Hi: string;
  jenis_kegiatan: string;
  nama_kelas?: string;
  nama_guru: string;
  tanggal: string;
}

type ScheduleListEntry =
  | { type: 'date'; key: string; date: string }
  | { type: 'schedule'; key: string; item: Schedule; isLastInDate: boolean };

interface DetailCardProps {
  item: Schedule;
  onItemPress: (item: Schedule) => void;
  isLastInDate: boolean;
}

interface ScheduleListProps {
  scheduleData: Schedule[];
  onRefresh: () => Promise<void>;
}

const getScheduleKey = (item: Schedule, index: number) => {
<<<<<<< HEAD
  if (item.id_jadwal != null) return `jadwal-${item.id_jadwal}`;
=======
>>>>>>> master
  if (item.id_jadwal_rutin != null) return `rutin-${item.id_jadwal_rutin}`;
  if (item.id_jadwal_khusus != null) return `khusus-${item.id_jadwal_khusus}`;
  if (item.id_booking != null) return `booking-${item.id_booking}`;

  return [
    'schedule',
    item.tanggal,
    item.waktu_mulai_format_Hi,
    item.waktu_selesai_format_Hi,
    item.nama_guru,
    item.nama_ruangan ?? item.nama_ruangan_diminta,
    index,
  ].join('-');
};

const sortByDate = (data: Schedule[]) => {
  const sortedData = [...data].sort((a, b) => 
    new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime()
  );
  return sortedData;
};

const DetailCard = React.memo(({ item, onItemPress, isLastInDate }: DetailCardProps) => {
  const nama_ruangan = item.nama_ruangan || item.nama_ruangan_diminta || null;
  
  return (
    <TouchableOpacity
      style={[styles.card, isLastInDate && styles.lastCard]}
      onPress={() => onItemPress(item)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.roomText}>{nama_ruangan}</Text>
        <Text style={styles.timeText}>
          {`${item.waktu_mulai_format_Hi} - ${item.waktu_selesai_format_Hi}`}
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
       <Text style={styles.responsibleText}>
              ID Jadwal: {item.id_jadwal}
            </Text>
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

const DateHeader = React.memo(({ date }: { date: string }) => (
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
));

export default function ScheduleList({ scheduleData, onRefresh }: ScheduleListProps) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  
  const listData = useMemo(() => {
    const sortedData = sortByDate(scheduleData);
    const entries: ScheduleListEntry[] = [];
    let previousDate: string | undefined;

    sortedData.forEach((item, index) => {
      if (item.tanggal !== previousDate) {
        entries.push({
          type: 'date',
          key: `date-${item.tanggal}`,
          date: item.tanggal,
        });
        previousDate = item.tanggal;
      }

      entries.push({
        type: 'schedule',
        key: getScheduleKey(item, index),
        item,
        isLastInDate: sortedData[index + 1]?.tanggal !== item.tanggal,
      });
    });

    return entries;
  }, [scheduleData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  }, [onRefresh]);

  const handleItemPress = useCallback((item: Schedule) => {
    let path = '/detailJadwal?';
    if (item.id_jadwal) {
      path += `id=${item.id_jadwal}`;
    } else if (item.id_jadwal_rutin) {
      path += `id=${item.id_jadwal_rutin}&type=rutin`;
    } else if (item.id_jadwal_khusus) {
      path += `id=${item.id_jadwal_khusus}&type=khusus`;
    } else if (item.id_booking) {
      path += `id=${item.id_booking}&type=booking`;
    }
    router.push(path);
  }, [router]);

  const renderListItem = useCallback(({ item }: { item: ScheduleListEntry }) => {
    if (item.type === 'date') {
      return <DateHeader date={item.date} />;
    }

    return (
      <DetailCard
        item={item.item}
        onItemPress={handleItemPress}
        isLastInDate={item.isLastInDate}
      />
    );
  }, [handleItemPress]);

  return (
    <View style={styles.mainContainer}>
      <FlashList
        data={listData}
        renderItem={renderListItem}
        getItemType={(item) => item.type}
        estimatedItemSize={150}
        keyExtractor={(entry) => entry.key}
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
  lastCard: {
    marginBottom: 36,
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
<<<<<<< HEAD
});
=======
});
>>>>>>> master
