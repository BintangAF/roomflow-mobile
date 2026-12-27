import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, RefreshControl } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import ViewMoreText from 'react-native-view-more-text';

const NotificationCard = React.memo(({ item }) => {
  const getIcon = useMemo(() => ({
    umum: { name: 'information-circle', color: '#0288D1' },
    disetujui: { name: 'checkmark-circle', color: '#2E7D32' },
    ditolak: { name: 'close-circle', color: '#C62828' },
  }), []);

  const iconConfig = getIcon[item.jenis] || getIcon.umum;
  
  const formattedDate = useMemo(() => 
    new Date(item.created_at).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    [item.created_at]
  );

  const renderViewMore = useCallback((onPress) => (
    <Text style={styles.viewMoreText} onPress={onPress}>
      Lihat lebih banyak
    </Text>
  ), []);

  const renderViewLess = useCallback((onPress) => (
    <Text style={styles.viewMoreText} onPress={onPress}>
      Lihat lebih sedikit
    </Text>
  ), []);

  return (
    <Pressable style={styles.notificationCard}>
      <View style={styles.contentContainer}>
        <View style={[styles.iconCircle, { backgroundColor: iconConfig.color }]}>
          <Ionicons size={25} color="white" name={iconConfig.name} />
        </View>
        <View style={styles.textContent}>
          <Text style={styles.title}>{item.judul_notifikasi}</Text>
          <ViewMoreText
            numberOfLines={1}
            renderViewMore={renderViewMore}
            renderViewLess={renderViewLess}
          >
            <Text style={styles.message}>{item.pesan_notifikasi}</Text>
          </ViewMoreText>
          <Text style={styles.history}>{formattedDate}</Text>
        </View>
      </View>
    </Pressable>
  );
});

export default function NotificationList({ notificationData, onRefresh }) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  }, [onRefresh]);

  const sortedData = useMemo(() => 
    [...notificationData].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [notificationData]
  );

  const renderItem = useCallback(({ item }) => (
    <NotificationCard item={item} />
  ), []);

  return (
    <FlashList
      data={sortedData}
      renderItem={renderItem}
      estimatedItemSize={120}
      keyExtractor={item => item.id_notifikasi.toString()}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,    
    paddingBottom: 15,
    // gap: 10,
  },
  notificationCard: {         
      marginBottom: 15, 
      padding: 12, 
      backgroundColor: "white", 
      borderRadius: 8, 
      elevation: 4, 
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
  },
  contentContainer: {
      flexDirection: "row", 
      alignItems: 'center'
  },
  iconCircle: { 
      width: 40, 
      height: 40, 
      justifyContent: "center", 
      alignItems: "center", 
      borderRadius: 20 
  },
  textContent: { 
      flex: 1,
      marginLeft: 15, 
  },
  title: { 
      fontFamily: 'Quicksand-Bold',
      fontSize: 16, 
  },
  message: {         
      fontSize: 15, 
      fontFamily: 'Quicksand-SemiBold',
      color: "#555",
  },
  viewMoreText: {
    fontSize: 14,
    fontFamily: 'Quicksand-SemiBold',
    color: "#999",
  },
  history: { 
      marginTop: 5,
      fontSize: 14, 
      fontFamily: 'Quicksand-Regular',
      color: "#555",
      textAlign: 'right', 
  },
});
