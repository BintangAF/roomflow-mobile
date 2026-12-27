import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, TouchableOpacity, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import api from '@/scripts/axiosConfig';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign } from '@expo/vector-icons';
import { API_ENDPOINTS } from "@/scripts/apiConfig";
import { apiService, setAuthToken } from "@/scripts/apiService";
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from "@react-native-community/netinfo";
import { capitalizeEachWord, capitalizeFirstLetter } from '@/scripts/stringUtils';
import ErrorDisplay from '@/components/ErrorDisplay';

export default function DetailJadwalScreen () {
  const { id, type } = useLocalSearchParams();  
  const [scheduleData, setScheduleData] = useState(null);  
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    const autenticate = async () => {
      try {        
        // cek status login
        const data = await AsyncStorage.getItem('userData');
        const token = await AsyncStorage.getItem('token');                        
        
        if (data) {
          const parsedData = JSON.parse(data); // Parse data dari AsyncStorage                              
          
          if(parsedData.role && parsedData.role === 'guru' || parsedData.role === 'siswa') {
            setUserData(parsedData);
            setAuthToken(token);            
          } else {                                  
            router.replace('/login');
            return;
          }
        } else {
          throw new Error('Data user tidak ditemukan');
        }
      } catch (error) {
        console.error('Error Auth: ', error.message);
        // Alert.alert('Error', error.message);
        router.replace('/login');
      } 
    };

    autenticate();
  }, [])
    
  const fetchData = async () => {    
    try {
      setErrorType(null);
      setErrorMessage('');
      // setLoading(true);
      
      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }
      
      // FOR DEVELOPMENT
      const response = await api.get(`get_schedule_detail.php?id=${id}`);
      if(response.data.error) {
        // Alert.alert('Error', response.data.error);          
        console.error(response.data.error);
      } else {
        setScheduleData(response.data);          
      }
      // END FOR DEVELOPMENT

      // FOR PRODUCTION
      // let endpoint;
      // switch(type) {
      //   case 'rutin':
      //     endpoint = API_ENDPOINTS.JADWAL_RUTIN_DETAIL;          
      //     break;
      //   case 'khusus': 
      //     endpoint = API_ENDPOINTS.JADWAL_KHUSUS_DETAIL;    
      //     break;
      //   case 'booking':
      //     endpoint = API_ENDPOINTS.BOOKING_DETAIL;    
      //     break;
      // }

      // const response = await apiService.get(endpoint, id);    
      // if(response.success) {
      //   if(type === 'rutin' || type === 'khusus') {
      //     setScheduleData(response.data.data_jadwal_rutin);          
      //     if(response.data.data_jadwal_rutin.length === 0) {
      //       setErrorType('noData');
      //       setErrorMessage('Data tidak ditemukan');
      //     }
      //   } else {          
      //     setScheduleData(response.data.data_booking);          
      //     if(response.data.data_booking.length === 0) {
      //       setErrorType('noData');
      //       setErrorMessage('Data tidak ditemukan');
      //     }
      //   }        
      // } else {
      //   // Alert.alert('Error', response.data.error);          
      //   setErrorType('server');
      //   setErrorMessage(response.message);
      //   // console.error(response.message);
      // }
      // END FOR PRODUCTION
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

      // Alert.alert('Error', 'Gagal memuat data');
      console.error(error.message);
    } finally {
      setLoading(false);
    }
  }
  
  useEffect(() => {      
    if(userData && id) {
      fetchData();
    }
  }, [userData, id])
    
  // make me handle retry function in this file
 const handleRetry = () => {
    setErrorType(null);
    setErrorMessage('');
    setLoading(true);
    fetchData();
  };

  if (loading) {
    return (
      <View style={styles.center}>              
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }
      
  if(errorType) {
    return (
      <ErrorDisplay type={errorType} message={errorMessage} onRetry={handleRetry} />
    )
  }
  
  if (!scheduleData) {
    return (
      <View style={styles.center}>                
        <Text style={styles.errorText}>Jadwal tidak ditemukan.</Text>
      </View>
    );
  }

  const nama_ruangan = scheduleData.nama_ruangan || scheduleData.nama_ruangan_diminta || '-'; 
  
  const tanggalLabel = scheduleData.hari && type === 'khusus' ? 'Tanggal' : scheduleData.hari ? 'Hari' : 'Tanggal';
  
  const tanggal = scheduleData.hari && type === 'khusus' ? 
    new Date(scheduleData.tanggal).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',      
    })  
  : scheduleData.hari ? capitalizeFirstLetter(scheduleData.hari) : 
    new Date(scheduleData.tanggal).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',      
    });

  const jenisKegiatan = capitalizeEachWord(scheduleData?.jenis_kegiatan) || '-';     

  const nama_kelas = scheduleData.id_kelas ? scheduleData.tingkat_kelas.toUpperCase().concat(' ', scheduleData.nama_singkat).concat(' ', scheduleData.sub_kelas) : '-';

  return (
    <SafeAreaView style={styles.container}>            
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.sectionContainer}>
          <View style={styles.contentContainerFlex}>          
            {/* <Text style={styles.roomName}>{scheduleData?.ruangan || '-'}</Text> */}
            <Text style={styles.label}>Ruangan</Text>  
            <Text style={styles.text}>{nama_ruangan}</Text>  
          </View>
          <View style={styles.contentContainerFlex}>
            <Text style={styles.label}>{tanggalLabel}</Text>
            <Text style={styles.text}>{tanggal}</Text>
          </View>       
          <View style={styles.contentContainerFlex}>
            <View style={styles.timeContent}>
              <Text style={styles.label}>Waktu Mulai</Text>  
              <Text style={styles.text}>{scheduleData?.waktu_mulai || '-'}</Text>  
            </View>            
            <View style={[
              styles.timeContent, {
                paddingLeft: 25,
                borderLeftWidth: 1, 
                borderLeftColor: '#d1cdcd',               
            }]}>
              <Text style={styles.label}>Waktu Selesai</Text>  
              <Text style={styles.text}>{scheduleData?.waktu_selesai || '-'}</Text>  
            </View>            
          </View>                            
          <View style={styles.contentContainer}>
            <Text style={styles.label}>Penanggung Jawab</Text>
            <Text style={styles.text}>{scheduleData?.nama}</Text>            
          </View>
          <View style={styles.contentContainerFlex}>
            <Text style={styles.label}>Jenis Kegiatan</Text>
            <Text style={styles.text}>{jenisKegiatan}</Text>
          </View>

          {scheduleData.id_kelas && (          
            <View style={styles.contentContainerFlex}>
              <Text style={styles.label}>Kelas</Text>
              <Text style={styles.text}>{nama_kelas}</Text>
            </View>        
          )}
            
          <View style={[styles.contentContainer, {borderBottomWidth: 0,}]}>
            <Text style={styles.label}>Detail Kegiatan</Text>
            <Text style={styles.text}>{scheduleData?.detail_kegiatan || '-'}</Text>
          </View>
        </View> 
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#f5f5f5',
    backgroundColor: '#E9EDF3',    
    paddingHorizontal: 5,
    // paddingTop: 25,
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
    // backgroundColor: 'red'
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
});

