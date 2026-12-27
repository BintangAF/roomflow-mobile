import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { capitalizeEachWord } from '@/scripts/stringUtils';
import { getStatusColor } from '@/scripts/colorUtils';

// Separate component for better reusability and performance
const BookingCard = React.memo(({ item, onPress }) => {
  const tanggal = new Date(item.tanggal).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const jenis_kegiatan = capitalizeEachWord(item.jenis_kegiatan) || '-';
  
  const riwayat = new Date(item.created_at).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.cardHeader}>
        <Text style={styles.roomText}>{item.nama_ruangan || '-'}</Text>
        <Text style={[styles.statusText, { backgroundColor: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>Tanggal: </Text>
          <Text style={styles.infoText}>{tanggal}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>Waktu: </Text>
          <Text style={styles.infoText}>
            {item.waktu_mulai__format_Hi || '-'} - {item.waktu_selesai__format_Hi || '-'}
          </Text>
        </View>
        {!item.id_kelas ? (
          <View style={styles.endInfoContainer}>
            <View style={styles.infoContainer}>
              <Text style={styles.labelText}>Kegiatan: </Text>
              <Text style={styles.infoText}>{jenis_kegiatan}</Text>
            </View>
            <Text style={styles.historyText}>{riwayat}</Text>
          </View>
        ) : (
          <>
            <View style={styles.infoContainer}>
              <Text style={styles.labelText}>Kegiatan: </Text>
              <Text style={styles.infoText}>{jenis_kegiatan}</Text>
            </View>
            <View style={styles.endInfoContainer}>
              <View style={styles.infoContainer}>
                <Text style={styles.labelText}>Kelas: </Text>
                <Text style={styles.infoText}>{item.nama_kelas || '-'}</Text>
              </View>
              <Text style={styles.historyText}>{riwayat}</Text>
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
});

export default function BookingList({ bookingData, onRefresh }) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  };

  const sortedData = React.useMemo(() => 
    [...bookingData].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [bookingData]
  );

  const renderItem = React.useCallback(({ item }) => (
    <BookingCard 
      item={item} 
      onPress={() => router.push(`/detailBooking/${item.id_booking}`)}
    />
  ), [router]);

  return (
    <FlashList
      data={sortedData}
      renderItem={renderItem}
      estimatedItemSize={200}
      keyExtractor={item => item.id_booking.toString()}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }


    />
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 15,
    paddingHorizontal: 10,    
    paddingBottom: 20,
  },
  scheduleContainer: {
    marginBottom: 24,
    paddingHorizontal: 1,
  },
  dateText: {
    fontSize: 17,
    fontFamily: 'Quicksand-Medium',    
    color: '#333',
    backgroundColor: '#f5f5f5',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardBody: {    
    justifyContent: 'center',
    rowGap: 5,
    marginTop: 4,
    // backgroundColor: 'yellow'
  },
  roomText: {
    fontSize: 17,
    fontFamily: 'Quicksand-Bold',
    color: 'black',
  },  
  infoContainer: {
    flexDirection: 'row',    
    alignItems: 'center',        
  },
  labelText: {
    fontSize: 15,
    color: '#333',
    fontFamily: 'Quicksand-SemiBold',
  },
  infoText: {
    fontSize: 15,
    color: '#333',
    fontFamily: 'Quicksand-Medium',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    // backgroundColor: 'yellow'
  }, 
  statusText: {    
    paddingVertical: 2,
    paddingHorizontal: 8,
    fontSize: 14,
    fontFamily: 'Quicksand-SemiBold',
    color: 'white',
    borderRadius: 5,
    textTransform: 'capitalize',
  },
  endInfoContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'space-between',        
  },
  historyText: {
    fontSize: 14,
    fontFamily: 'Quicksand-Medium',
    color: '#555',
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: 'Quicksand-Regular',
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
  },

});