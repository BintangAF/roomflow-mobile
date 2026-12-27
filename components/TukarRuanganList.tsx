import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { getStatusColor } from '@/scripts/colorUtils';
import { capitalizeFirstLetter } from '@/scripts/stringUtils';

const TukarRuangCard = React.memo(({ item, onPress }) => {
  const hariFormatted = capitalizeFirstLetter(item.hari);

  const tanggalFormatted = useMemo(() => 
    item.tanggal
      ? new Date(item.tanggal).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Tanggal tidak ditemukan',
    [item.tanggal]
  );

  const riwayatFormatted = useMemo(() => 
    item.created_at
      ? new Date(item.created_at).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Riwayat tidak ditemukan',
    [item.created_at]
  );

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.title}>
        <Text style={styles.schedule}>Jadwal Hari: {hariFormatted}</Text>
        <Text style={[styles.status, { backgroundColor: getStatusColor(item.status) }]}>
          {item.status}
        </Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>Waktu: </Text>
          <Text style={styles.infoText}>{item.waktu_mulai} - {item.waktu_selesai}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>Awal: </Text>
          <Text style={styles.infoText}>{item.nama_ruangan_pengganti || '-'}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.labelText}>Pindah ke: </Text>
          <Text style={styles.infoText}>{item.nama_ruangan_diminta || '-'}</Text>
        </View>
        <View style={styles.endInfoContainer}>
          <View style={styles.infoContainer}>
            <Text style={styles.labelText}>Tanggal Pindah: </Text>
            <Text style={styles.infoText}>{tanggalFormatted}</Text>
          </View>
          <Text style={styles.timeCreated}>{riwayatFormatted}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

export default function TukarRuanganList({ tukarRuangData, onRefresh }) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const sortedData = useMemo(() => 
    [...tukarRuangData].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [tukarRuangData]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  }, [onRefresh]);

  const renderCard = useCallback(({ item }) => (
    <TukarRuangCard
      item={item}
      onPress={() => router.push(`/detailTukarRuangan/${item.id_tukar_ruangan}`)}
    />
  ), [router]);

  return (
    <FlashList
      data={sortedData}
      renderItem={renderCard}
      estimatedItemSize={200}
      keyExtractor={item => item.id_tukar_ruangan.toString()}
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
    paddingBottom: 100,
  },
  card: {    
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  title: {
    // flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  schedule: {
    fontSize: 17,
    fontFamily: 'Quicksand-Bold',    
  },  
  cardBody: {
    marginTop: 5,
    rowGap: 5,
  },
  status: {        
    fontFamily: 'Quicksand-SemiBold',    
    color: '#fff',    
    paddingVertical: 2,
    paddingHorizontal: 8,
    fontSize: 13,    
    borderRadius: 5,
    textTransform: 'capitalize',    
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',    
  },
  labelText: {
    fontSize: 15,
    fontFamily: 'Quicksand-SemiBold',    
  },  
  infoText: {
    fontSize: 15,
    fontFamily: 'Quicksand-Medium',    
  },  
  endInfoContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeCreated: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Quicksand-Medium',
  },
})