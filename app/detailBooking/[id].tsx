import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, SafeAreaView, ScrollView, TextInput, TouchableOpacity, StatusBar } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import api from '@/scripts/axiosConfig';
import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { API_ENDPOINTS } from '@/scripts/apiConfig';
import { apiService, setAuthToken } from '@/scripts/apiService';
import { cancelScheduledNotificationAsync } from 'expo-notifications';
import { capitalizeEachWord, capitalizeFirstLetter } from '@/scripts/stringUtils';
import { getStatusColor } from '@/scripts/colorUtils';
import ErrorDisplay from '@/components/ErrorDisplay';

export default function DetailBooking () {
  const { id } = useLocalSearchParams(); // Mendapatkan id dari parameter URL
  const [bookingData, setBookingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);  
  const [userData, setUserData] = useState(null);
  
  
  useEffect(() => {
    const autentikasi = async () => {
      try {        
        // cek status login
        const data = await AsyncStorage.getItem('userData');
        const token = await AsyncStorage.getItem('token');
        if (data) {
          const parsedData = JSON.parse(data); // Parse data dari AsyncStorage
          
          if(parsedData.role !== 'guru') {
            router.replace('/login');
            return;
          } else {          
            setUserData(parsedData);
            setAuthToken(token);
          }
        } else {
          throw new Error('Data user tidak ditemukan');
        }
      } catch (error) {
        console.error('Error:', error.message);
        // Alert.alert('Error', error.message);
        router.replace('/login');
      } 
    };

    autentikasi();
  }, []); 
  
  const fetchData = async () => {    
    try {
      setErrorType(null);
      setErrorMessage('');
      setLoading(true);      
      
      const state = await NetInfo.fetch();
      if (!state.isConnected) {
        setErrorType('connection');
        setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
        // setConnectionError(true);      
        return;
      }
      
      // FOR DEVELOPMENT
      // const response = await api.get(`get_booking_detail.php?id=${id}`);

      // if (response.data.error) {
      //   Alert.alert('Error', response.data.error);
      //   return;
      // } else {
      //   setBookingData(response.data);
      // }        

      // FOR PRODUCTION
      const response = await apiService.get(API_ENDPOINTS.BOOKING_DETAIL, id);
      if(response.success) {
        setBookingData(response.data.data_booking);                

        if(response.data.data_booking.length === 0) {
          setErrorType('noData');
          setErrorMessage('Data tidak ditemukan');         
        }
      } else {        
        setErrorType('server');
        setErrorMessage(response.message);
        // console.error(response.message);
      }
      
    } catch (error) {
      if (!error.response) {
        // Tidak ada response = masalah koneksi
        setErrorType('connection');
        setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      } else {
        // Ada response tapi error
        // setConnectionError(false);
        // Alert.alert(
        //   'Terjadi Kesalahan', 
        //   'Gagal memuat data'
        // );
        setErrorType('server');
        setErrorMessage('Terjadi kesalahan saat memuat data. Silakan coba lagi.');
      }

      // Alert.alert('Gagal', 'Terjadi kesalahan saat memuat data');
      console.error(error.message);
    } finally {
      setLoading(false);
    }
  };   

  useEffect(() => {    
    if(userData && id) {
      fetchData();
    }
  }, [userData, id]);

  const handleRetry = () => {
    setErrorType(null);
    setErrorMessage('');
    setLoading(true);
    fetchData();
  };    

  const handleClickCancel = () => {
    Alert.alert(
      "Konfirmasi Batal",
      "Apakah Anda yakin ingin membatalkan booking ini?",
      [
        { text: "Batal", style: "cancel" },
        { text: "Batalkan", onPress: handleCancel }
      ]
    );    
  }
  
  const handleCancel = async () => {
    try {
      setErrorType(null);
      setErrorMessage('');
      setLoadingSubmit(true);

      const state = await NetInfo.fetch();
      if (!state.isConnected) {
        setErrorType('connection');
        setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
        // setConnectionError(true);      
        return;
      }
      
      // For Development
      // const response = await api.post(`delete_booking.php?id=${id}`, { id });
      // if (response.data.success) {
      //   Alert.alert('Berhasil', 'Booking berhasil dihapus');
      //   router.replace('/guru/booking');
      // } else {
      //   Alert.alert('Gagal', response.data.error || 'Gagal menghapus booking');
      // }
      
      // For Production
      const response = await apiService.postWithToken(API_ENDPOINTS.BOOKING_CANCEL, {}, id);
      if (response.success) {
        Alert.alert('Berhasil', response.message);
        router.replace('/guru/booking');
      } else {
        Alert.alert('Gagal', response.message || 'Gagal membatalkan booking');
      }

    } catch (error) {
      Alert.alert('Gagal', 'Terjadi kesalahan saat membatalkan booking');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if(errorType) {
    return (
      <ErrorDisplay type={errorType} message={errorMessage} onRetry={handleRetry} />
    )
  }

  const tanggal = new Date(bookingData?.tanggal).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const jenisKegiatan = capitalizeEachWord(bookingData?.jenis_kegiatan) || '-'; 
  const status = capitalizeFirstLetter(bookingData?.status) || '-'; 

  const nama_kelas = bookingData.id_kelas ? bookingData.tingkat_kelas.toUpperCase().concat(' ', bookingData.nama_singkat).concat(' ', bookingData.sub_kelas) : '-';    
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.sectionContainer}>
          <View style={[styles.contentContainerFlex, {paddingVertical: 10, borderBottomWidth: 0}]}>          
            <Text style={[styles.label, {marginBottom: 0}]}>Status</Text>
            <Text style={[styles.label, {color: getStatusColor(bookingData?.status), marginBottom: 0}]}>{status}</Text>
          </View>
        </View>

        {bookingData.status === 'ditolak' && ( 
          <View style={styles.sectionContainer}>
            <View style={[styles.contentContainer, {borderBottomWidth: 0}]}>
              <Text style={styles.label}>Alasan Ditolak</Text>
              <Text style={styles.text}>{bookingData?.alasan_ditolak || '-'}</Text>
            </View>
          </View>
        )}
        
        <View style={styles.sectionContainer}>
          <View style={styles.contentContainerFlex}>          
            {/* <Text style={styles.roomName}>{bookingData?.ruangan || '-'}</Text> */}
            <Text style={styles.label}>Ruangan</Text>  
            <Text style={styles.text}>{bookingData?.nama_ruangan_diminta || '-'}</Text>  
          </View>
          <View style={styles.contentContainerFlex}>
            <Text style={styles.label}>Tanggal</Text>
            <Text style={styles.text}>{tanggal}</Text>
          </View>       
          <View style={styles.contentContainerFlex}>
            <View style={styles.timeContent}>
              <Text style={styles.label}>Waktu Mulai</Text>  
              <Text style={styles.text}>{bookingData?.waktu_mulai || '-'}</Text>  
            </View>            
            <View style={[
              styles.timeContent, {
                paddingLeft: 25,
                borderLeftWidth: 1, 
                borderLeftColor: '#d1cdcd',               
            }]}>
              <Text style={styles.label}>Waktu Selesai</Text>  
              <Text style={styles.text}>{bookingData?.waktu_selesai || '-'}</Text>  
            </View>            
          </View>                            
          <View style={styles.contentContainerFlex}>
            <Text style={styles.label}>Jenis Kegiatan</Text>
            <Text style={styles.text}>{jenisKegiatan}</Text>
          </View>

          {bookingData.id_kelas && (          
            <View style={styles.contentContainerFlex}>
              <Text style={styles.label}>Kelas</Text>
              <Text style={styles.text}>{nama_kelas}</Text>
            </View>        
          )}
            
          <View style={styles.contentContainer}>
            <Text style={styles.label}>Detail Kegiatan</Text>
            <Text style={styles.text}>{bookingData?.detail_kegiatan || '-'}</Text>
          </View>

          <View style={[styles.contentContainer, {borderBottomWidth: 0,}]}>
            <Text style={styles.label}>Alasan Permintaan dibuat</Text>
            <Text style={styles.text}>{bookingData?.alasan_request || '-'}</Text>
          </View>
        </View>              
      </ScrollView>

      {/* Button Hapus & Simpan Perubahan */}
      {bookingData.status === 'menunggu' ?  (
        <View style={styles.buttons}>
          <TouchableOpacity style={[styles.button, styles.deleteButton]} disabled={loadingSubmit} onPress={handleClickCancel}>
            {loadingSubmit ? (
              <ActivityIndicator size={"large"} color={'#fff'} /> 
            ) : (
              <Text style={styles.deleteText}>Batalkan Permintaan</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : ''}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#f5f5f5',
    backgroundColor: '#E9EDF3',    
    paddingHorizontal: 5,
    paddingTop: 25,
  },
  scrollContainer: {
    paddingHorizontal: 10,
  }, 
  sectionContainer: {
    justifyContent: 'center',        
    marginVertical: 10,
    backgroundColor: '#fff',    
    paddingHorizontal: 15,
    borderRadius: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
  },
  contentContainer: {
    paddingVertical: 15,        
    borderBottomWidth: 1, 
    borderBottomColor: '#d1cdcd',
  },   
  contentContainerFlex: {
    flexDirection: 'row', 
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,        
    borderBottomWidth: 1, 
    borderBottomColor: '#d1cdcd',
    columnGap: 15,
  },      
  label: {
    flexShrink: 1,
    fontSize: 17,
    fontFamily: 'Quicksand-Bold',    
    color: 'black',    
  }, 
  text: {
    flexShrink: 1,
    fontSize: 17,
    fontFamily: 'Quicksand-Medium',
    color: '#333',    
  },  
  timeContent: {
    flexShrink: 1,
    width: '50%',    
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },   
  buttons: {
    flexDirection: 'row',
    // justifyContent: 'space-between',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9EDF3',    
    paddingHorizontal: 15,
    columnGap: 10,
  },
  button: {
    flexShrink: 1,
    width: '100%',
    marginVertical: 10,
    paddingVertical: 10,
    paddingHorizontal: 5,    
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    backgroundColor: 'red',
  }, 
  deleteText: {
    fontSize: 16,
    color: 'white',
    fontFamily: 'Quicksand-SemiBold',
  },
  noConnectionText: {
    marginTop: 5,
    fontSize: 16,
    color: "gray",
    fontFamily: 'Quicksand-SemiBold',
  },
  refreshButton: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#2196F3',
    borderRadius: 999,
  },
  refreshText: {
    color: '#fff',
    fontFamily: 'Quicksand-Bold',
    fontSize: 16,
  },
})