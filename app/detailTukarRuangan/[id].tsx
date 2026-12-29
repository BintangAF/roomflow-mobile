import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Alert, ActivityIndicator, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import api from '@/scripts/axiosConfig';
import { apiService, setAuthToken } from '@/scripts/apiService';
import { API_ENDPOINTS } from '@/scripts/apiConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AntDesign, Fontisto } from '@expo/vector-icons';
import NetInfo from "@react-native-community/netinfo";
import { capitalizeEachWord, capitalizeFirstLetter } from '@/scripts/stringUtils';
import { getStatusColor } from '@/scripts/colorUtils';
import ErrorDisplay from '@/components/ErrorDisplay';

export default function DetailTukarRuang () {
  const { id } = useLocalSearchParams();
  const [tukarRuangData, setTukarRuangData] = useState(null);
  const [loading, setLoading] = useState(true);  
  const [loadingSubmit, setLoadingSubmit] = useState(false);  
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);

  const [userData, setUserData] = useState(null); 
  
  useEffect(() => {
    const authenticate = async () => {
      try {        
        // cek status login
        const data = await AsyncStorage.getItem('userData');
        const token = await AsyncStorage.getItem('token');
        if (data) {
          try{
            const parsedData = JSON.parse(data); // Parse data dari AsyncStorage
          
            if(parsedData.role !== 'guru') {
              router.replace('/login');
              return;
            } else {
              setUserData(parsedData);            
              setAuthToken(token);
            }

          }catch(err) {
            console.error('Invalid JSON in AsyncStorage:', err);
            router.replace('/login');
          }
        } else {
          throw new Error('Data user tidak ditemukan');
        }
      } catch (error) {
        console.error('Error Auth:', error.message);
        // Alert.alert('Error', error.message);
        router.replace('/login');
      } 
    };

    authenticate();
  }, []);

  const fetchData = async () => {    
    try {
      setErrorType(null);
      setErrorMessage('');

      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }
      
      // for Developmetnt
      const response = await api.get(`get_tukar_ruangan_detail.php?id=${id}`);
      if (response.data.error) {
        Alert.alert('Error', response.data.error);
        return;
      } else {
        setTukarRuangData(response.data);
      }        
      // end Development
      
      // for Production
      // const response = await apiService.get(API_ENDPOINTS.TUKAR_RUANGAN_DETAIL, id);
      // if(response.success) {
      //   setTukarRuangData(response.data.data_tukar_ruangan);

      //   if(response.data.data_tukar_ruangan.length === 0) {
      //     setErrorType('noData');
      //     setErrorMessage('Data tidak ditemukan');
      //   }
      // } else {
      //   setErrorType('server');
      //   setErrorMessage(response.message);
      //   // console.error(response.message);
      // }
      // end Production
      
    } catch (error) {
      if (!error.response) {
        // Tidak ada response = masalah koneksi
        setErrorType('connection');
        setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      } else {
        // Ada response tapi error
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
    };         
  }, [userData, id]);

  const handleRetry = () => {
    setErrorType(null);
    setErrorMessage('');
    setLoading(true);
    fetchData();
  }
  
  const handleClickCancel = () => {
    Alert.alert(
      "Konfirmasi Batal",
      "Apakah Anda yakin ingin membatalkan permintaaan ini?",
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

      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }
      
      // for Development
      const response = await api.post(`delete_tukar_ruangan.php?id=${id}`, { id });
      if (response.data.success) {
        Alert.alert('Berhasil', response.data.success);
        router.replace('/guru/tukarRuangan');
      } else {
        Alert.alert('Gagal', response.data.error || 'Gagal menghapus permintaan tukar ruangan');
      }
      // End Development

      // for Production
      // const response = await apiService.postWithToken(API_ENDPOINTS.TUKAR_RUANGAN_CANCEL, {}, id);
      // if(response.success) {
      //   Alert.alert('Berhasil', response.message);
      //   router.replace('/guru/tukarRuangan');
      // } else {
      //   Alert.alert('Gagal', response.message);
      // }
      // end Production
    } catch (error) {
      Alert.alert('Gagal', 'Terjadi kesalahan saat membatalkan permintaan tukar ruangan');
    } finally {
      setLoadingSubmit(false);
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
    
  const bukanDibatalkan = tukarRuangData.status === 'menunggu' ? true : false;

  const hari = capitalizeFirstLetter(tukarRuangData.hari) || '-';
  
  const tanggal = new Date(tukarRuangData.tanggal).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const jenisKegiatan = capitalizeEachWord(tukarRuangData?.jenis_kegiatan) || '-'; 
  const status = capitalizeFirstLetter(tukarRuangData?.status) || '-';   
  
  return (
    <SafeAreaView style={styles.container}>      
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.sectionContainer}>
          <View style={[styles.contentContainerFlex, {paddingVertical: 10, borderBottomWidth: 0}]}>          
            <Text style={[styles.label, {marginBottom: 0}]}>Status</Text>
            <Text style={[styles.label, {color: getStatusColor(tukarRuangData?.status), marginBottom: 0}]}>{status}</Text>
          </View>
        </View>

        {tukarRuangData.status === 'ditolak' && ( 
          <View style={styles.sectionContainer}>
            <View style={[styles.contentContainer, {borderBottomWidth: 0}]}>
              <Text style={styles.label}>Alasan Ditolak</Text>
              <Text style={styles.text}>{tukarRuangData?.alasan_ditolak || '-'}</Text>
            </View>
          </View>
        )}
        
        <View style={styles.sectionContainer}>
          <View style={styles.contentContainerFlex}>          
            <Text style={styles.label}>Ruangan Awal</Text>  
            <Text style={styles.text}>{tukarRuangData?.nama_ruangan_awal || '-'}</Text>          
          </View>          
          <View style={styles.contentContainerFlex}>          
            <Text style={styles.label}>Pindah ke Ruangan</Text>  
            <Text style={styles.text}>{tukarRuangData?.nama_ruangan_baru || '-'}</Text>            
          </View>          
          <View style={styles.contentContainer}>
            <Text style={styles.label}>Ruangan di Tukar pada</Text>
            <Text style={styles.text}>{tanggal}</Text>          
          </View>
          <View style={[styles.contentContainer, {borderBottomWidth: 0,}]}>
            <Text style={styles.label}>Alasan Tukar</Text>
            <Text style={styles.text}>{tukarRuangData?.alasan || '-'}</Text>
          </View>
        </View>        
        
        <View style={styles.sectionContainer}>
          <View style={styles.headerSection}>
            <Text style={styles.headerText}>Informasi Jadwal Terkait</Text>
          </View>
          <View style={styles.contentContainerFlex}>          
            <Text style={styles.label}>Ruangan</Text>  
            <Text style={styles.text}>{tukarRuangData?.nama_ruangan_awal || '-'}</Text>          
          </View>          
          <View style={styles.contentContainerFlex}>
            <Text style={styles.label}>Hari</Text>
            <Text style={styles.text}>{hari}</Text>
          </View>                     
          <View style={styles.contentContainerFlex}>
            <View style={styles.timeContent}>
              <Text style={styles.label}>Waktu Mulai</Text>  
              <Text style={styles.text}>{tukarRuangData?.waktu_mulai || '-'}</Text>  
            </View>            
            <View style={[
              styles.timeContent, {
                paddingLeft: 25,
                borderLeftWidth: 1, 
                borderLeftColor: '#d1cdcd',               
            }]}>
              <Text style={styles.label}>Waktu Selesai</Text>  
              <Text style={styles.text}>{tukarRuangData?.waktu_selesai || '-'}</Text>  
            </View>            
          </View>                            
          <View style={styles.contentContainerFlex}>
            <Text style={styles.label}>Jenis Kegiatan</Text>
            <Text style={styles.text}>{jenisKegiatan}</Text>
          </View>         

          {tukarRuangData.id_kelas && (          
            <View style={styles.contentContainerFlex}>
              <Text style={styles.label}>Kelas</Text>
              <Text style={styles.text}>{tukarRuangData?.nama_kelas || '-'}</Text>
            </View>        
          )}
            
          <View style={[styles.contentContainer, {borderBottomWidth: 0,}]}>
            <Text style={styles.label}>Detail Kegiatan</Text>
            <Text style={styles.text}>{tukarRuangData?.detail_kegiatan || '-'}</Text>
          </View>          
        </View>              
      </ScrollView>

      {/* Button Hapus & Simpan Perubahan */}
      {bukanDibatalkan ?  (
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 5,
    // paddingVertical: 20,
    // backgroundColor: '#f5f5f5',    
    backgroundColor: '#E9EDF3',    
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
  headerSection: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#d1cdcd',
  },
  headerText: {
    fontSize: 18,
    fontFamily: 'Quicksand-Bold',
    color: '#333',
    textAlign: 'center',
  },
  // buttons: {
  //   flexDirection: 'row',
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   marginTop: 10,
  //   marginBottom: 10,
  // },  
  deleteButton: {
    backgroundColor: 'red',
  },
  deleteText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Quicksand-SemiBold',
  },
  roomName: {
    fontSize: 17,
    fontFamily: 'Quicksand-Medium',
    color: '#333',
  },
  contentContainer: {
    paddingVertical: 15,            
    justifyContent: 'center',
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
    fontSize: 16,
    fontFamily: 'Quicksand-Bold',    
    color: 'black',    
  }, 
  text: {
    flexShrink: 1,
    fontSize: 16,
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
