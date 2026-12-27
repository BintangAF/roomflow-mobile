import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { AntDesign, Feather, FontAwesome, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import api from '@/scripts/axiosConfig';
import NetInfo from '@react-native-community/netinfo';
import DateTimePicker from '@react-native-community/datetimepicker';
import { apiService, setAuthToken } from '@/scripts/apiService';
import { API_ENDPOINTS } from '@/scripts/apiConfig';
import { logger } from 'react-native-reanimated/lib/typescript/logger';
import { capitalizeEachWord, capitalizeFirstLetter } from '@/scripts/stringUtils';
import ErrorDisplay from '@/components/ErrorDisplay';

export default function TambahTukarRuangan() {
  const [userData, setUserData] = useState(null);
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);

  const [selectedJadwal, setSelectedJadwal] = useState(null);
  const [selectedRuangan, setSelectedRuangan] = useState(null);
  const [tanggal, setTanggal] = useState<Date | null>(null);
  const [selectedHari, setSelectedHari] = useState<string | null>(null);
  const [alasan, setAlasan] = useState('');

  const [jadwalOptions, setJadwalOptions] = useState([]);
  const [ruanganOptions, setRuanganOptions] = useState([]);
  const [showTanggalPicker, setshowTanggalPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  useEffect(() => {
    const authenticate = async () => {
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
        console.error('Error Auth: ', error.message);
        // Alert.alert('Error', error.message);
        router.replace('/login');
      } 
    };
    
    authenticate();
  }, []); 

  const fetchDropdownData = async () => {        
    try {
      setErrorType(null);
      setErrorMessage('');
      setLoading(true);
      // setConnectionError(false);
      
      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }
      
      // for Developmetnt
      const response = await api.get(`get_dropdown_d_tukar_ruang.php?id_user=${userData.id_user}`);
      if (response.data) {

        const jadwalData = response.data.jadwal.map((jadwal: any) => ({
          label: `${jadwal.ruangan} | ${jadwal.jenis_kegiatan} | ${ jadwal.tanggal ? new Date(jadwal.tanggal).toLocaleDateString('id-ID', {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }) : jadwal.hari}, ${jadwal.waktu_mulai} - ${jadwal.waktu_selesai} ${jadwal.kelas ? `| ${jadwal.kelas}` : ''} | ${jadwal.detail_kegiatan}`,
          value: jadwal.id_jadwal,
        }));

        const ruanganData = response.data.ruangan.map((ruangan: any) => ({
          label: ruangan.nama_ruangan,
          value: ruangan.id_ruangan,
        }))
        
        setJadwalOptions(jadwalData)
        setRuanganOptions(ruanganData);
      }

      // For Porduction
//       const [jadwalResponse, ruanganResponse] = await Promise.all([
//         apiService.get(API_ENDPOINTS.JADWAL_RUTIN, userData.id_user),
//         apiService.get(API_ENDPOINTS.RUANGAN),
//       ]);

//       if(!jadwalResponse.data || !ruanganResponse.data) {
//         setErrorType('noData');
//         setErrorMessage('Terjadi kesalahan saat mengambil data dropdown.');
//         return;
//       }

//       const jadwalData = jadwalResponse.data.modal_jadwal_rutin.map((jadwal: any) => ({
//         label: `Ruangan: ${jadwal.nama_ruangan} 
// Kegiatan & Waktu: ${capitalizeEachWord(jadwal.jenis_kegiatan)} | ${capitalizeFirstLetter(jadwal.hari)}, ${jadwal.waktu_mulai__format_Hi} - ${jadwal.waktu_selesai__format_Hi} 
// Kelas: ${jadwal.nama_kelas || '-'} 
// Detail Kegiatan: ${jadwal.detail_kegiatan}`,
//         value: jadwal.id_jadwal_rutin,
//       }));

//       const ruanganData = ruanganResponse.data.modal_ruangan.map((ruangan: any) => ({
//         label: ruangan.nama_ruangan,
//         value: ruangan.id_ruangan,
//       }))
      
//       setJadwalOptions(jadwalData)
//       setRuanganOptions(ruanganData);      
    } catch (error) {
      if (!error.response) {
        // Tidak ada response = masalah koneksi
        // setConnectionError(true);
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
        setErrorMessage('Terjadi kesalahan saat mengambil data dropdown.');
      }
    
      console.error(error.message);
      // console.error('Gagal memuat data dropdown:', error.message);
      // Alert.alert('Gagal', 'Gagal memuat data dropdown. Silakan coba lagi.');
    } finally {
      setLoading(false); // Selesai memuat data dropdown
    }
  };
  
  useEffect(() => {
    if (userData) {;    
      fetchDropdownData();
    }
  }, [userData]);

  const handleRetry = () => {
    setErrorType(null);
    setErrorMessage('');
    setLoading(true);
    fetchDropdownData();
  };

  const handleSubmit = async () => {
    if (!userData) return;
    
    if (!selectedJadwal || !tanggal || !selectedRuangan || !alasan) {
      Alert.alert('Gagal', 'Harap lengkapi semua data yang diperlukan');
      return;
    } 

    if (alasan.trim().length < 10) {
      Alert.alert('Validasi Gagal', 'Alasan tukar minimal 10 karakter');
      return;
    }
    
    const formData = {
      form_name: 'tambah__tukar_ruangan',
      id_jadwal_rutin: selectedJadwal,
      tanggal: tanggal ? 
      new Date(tanggal.getTime() - (tanggal.getTimezoneOffset() * 60000))
        .toISOString()
        .split('T')[0] 
      : null, 
      id_ruangan: selectedRuangan,
      alasan_request: alasan.trim(),        
      // id_user: userData.id_user ?? null,
    }

    // console.log(formData);      
    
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
      
      // For Development
      const response = await api.post('add_tukar_ruangan.php', tukarRuangData);
      if (response.data.success) {
        Alert.alert('Berhasil', response.data.success);
        router.replace('/guru/tukarRuangan');
      } else {
        Alert.alert('Gagal', response.data.error || 'Gagal mengirim data');
      }

      // For Porduction
      // const response = await apiService.postWithToken(API_ENDPOINTS.TUKAR_RUANGAN_ADD, formData);
      // if (response.success) {
      //   Alert.alert('Berhasil', response.message);
      //   router.replace('/guru/tukarRuangan');
      // } else {
      //   Alert.alert('Gagal', response.message || 'Gagal mengirim data');
      // }
    } catch (error) {        
      Alert.alert('Gagal', 'Terjadi kesalahan saat mengirim data');
    } finally {
      setLoadingSubmit(false);
    }    
  };

  // Modify the jadwal onChange handler to extract the day
  const handleJadwalChange = async (item: any) => {
    setSelectedJadwal(item.value);
    
    try {
      const response = await apiService.get(API_ENDPOINTS.JADWAL_RUTIN_DETAIL, item.value);
      // console.log(response.data.data_jadwal_rutin.hari);
      
      if (response.success && response.data.data_jadwal_rutin) {
        setSelectedHari(response.data.data_jadwal_rutin.hari);
      }
    } catch (error) {
      console.error('Error fetching jadwal details:', error);
    }
  };

  // Add date validation function
  const validateDate = (date: Date): boolean => {        
    // Get day name in Indonesian
    const days = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
    const selectedDayIndex = days.indexOf(selectedHari || '');
    const dateDay = date.getDay();
  
    // Check if day matches
    if (dateDay !== selectedDayIndex) {
      Alert.alert('Validasi Gagal', `Tanggal harus hari ${capitalizeFirstLetter(selectedHari || '')}`);
      return false;
    }
  
    // Check if date is at least 7 days from now
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 7);
    minDate.setHours(0, 0, 0, 0);
  
    if (date < minDate) {
      Alert.alert('Validasi Gagal', 'Tanggal harus minimal 7 hari dari sekarang');
      return false;
    }
  
    return true;
  };
    
  if(loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size={'large'} color={'#007bff'} />
      </View>
    )
  }
  
  if(errorType) {
    return (
      <ErrorDisplay type={errorType} message={errorMessage} onRetry={handleRetry} />
    )
  }

  const tanggalText = tanggal ? new Date(tanggal).toLocaleDateString('id-ID',  {
    weekday: 'long',
    day: '2-digit',
    month: 'long', 
    year: 'numeric',
  }) : 'Pilih Tanggal';
  
  return (
    <SafeAreaView style={styles.container}>      
      <ScrollView style={styles.scrollContainer}>
        {/* Dropdown Jadwal */}
        <Dropdown
          style={styles.button}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          search
          searchPlaceholder="Cari..."
          data={jadwalOptions}
          labelField="label"
          valueField="value"
          placeholder="Pilih Jadwal"
          value={selectedJadwal}
          onChange={handleJadwalChange}
          renderLeftIcon={() => <Ionicons style={styles.icon} name="calendar-outline" size={25} color="black" />}
        />

        {/* Dropdown Ruangan */}
        <Dropdown
          style={styles.button}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          search
          searchPlaceholder="Cari Ruangan..."
          data={ruanganOptions}
          labelField="label"
          valueField="value"
          placeholder="Pilih Ruangan Baru"
          value={selectedRuangan}
          onChange={(item) => setSelectedRuangan(item.value)}
          renderLeftIcon={() => <MaterialCommunityIcons style={styles.icon} color="black" name="door" size={25} />}
        />

      {/* Pilih Tanggal */}
        <View>
          <TouchableOpacity style={[styles.button, styles.buttonContent]} onPress={() => setshowTanggalPicker(true)}>
            <Ionicons style={styles.icon} name="calendar-outline" size={25} color="black" />
            <View style={styles.textContainer}>
              <Text style={styles.selectedTextStyle}>{tanggalText}</Text>
              <FontAwesome name="angle-right" size={19} color="gray" />
            </View>            
          </TouchableOpacity>
          {showTanggalPicker && (
            <DateTimePicker 
              value={tanggal || new Date(new Date().setDate(new Date().getDate() + 7))}
              mode='date'
              display='default'
              minimumDate={new Date(new Date().setDate(new Date().getDate() + 7))}
              onChange={(event, selectedDate) => {
                setshowTanggalPicker(false);
                if(!selectedJadwal) {
                  Alert.alert('Validasi Gagal', 'Pilih jadwal terlebih dahulu');
                  return false;
                } else {
                  if (selectedDate) {
                    if (validateDate(selectedDate)) {
                      setTanggal(selectedDate);
                    } else {
                      Alert.alert(
                        'Validasi Gagal', 
                        'Pilih tanggal yang sesuai dengan hari jadwal dan minimal 7 hari dari sekarang'
                      );
                    }
                  }
                }
              }}
            />
          )}
        </View>

        {/* Alasan Textarea */}
        <View style={[styles.button, {alignItems: 'stretch'}]}>
          <View style={styles.buttonContent}>
            <Feather style={styles.icon} name="clipboard" size={25} color="black" />
            <Text style={styles.placeholderStyle}>Alasan Tukar</Text>
          </View>
          <TextInput
            style={styles.textarea}
            placeholder="Masukkan alasan tukar ruangan"
            value={alasan}
            onChangeText={setAlasan}
            multiline
            numberOfLines={4}
          />
        </View>
      </ScrollView>
      {/* Tombol Submit */}
      <TouchableOpacity style={styles.submitButton} disabled={loadingSubmit} onPress={handleSubmit}>
        {loadingSubmit ? (
          <ActivityIndicator size={"large"} color={'#fff'} /> 
        ) : (                  
          <Text style={styles.submitText}>Kirim Permintaan</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 25,
    // backgroundColor: '#f5f5f5',
    backgroundColor: '#E9EDF3',     
    paddingHorizontal: 10,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContainer: {
    paddingHorizontal: 10,
  },
  inputContainer: {
    // flexDirection: 'column',
    marginVertical: 10,
  },  
  label: {
    fontSize: 18,
    marginBottom: 10,
  },
  button: {    
    alignItems: 'center',
    // height: 55,
    paddingVertical: 17,
    // borderColor: 'gray',
    backgroundColor: '#fff',
    // borderWidth: 0.5,
    borderRadius: 12,
    paddingHorizontal: 10,
    marginBottom: 20,
    elevation: 5,    
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },    
    shadowRadius: 2,
  },
  icon: {
    marginRight: 15,
  },
  placeholderStyle: {
    fontSize: 17,
    fontFamily: 'Quicksand-Medium',
  },
  selectedTextStyle: {
    fontSize: 17,
    fontFamily: 'Quicksand-Medium',    
  },  
  buttonContent: {
    flexDirection: 'row',    
    alignItems: 'center',            
  },   
  textContainer: {
    flex: 1,
    flexShrink: 1,    
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingRight: 5,
  },  
  textarea: {
    height: 150,    
    textAlignVertical: 'top',
    borderWidth: 0.5,
    borderColor: 'gray',
    borderRadius: 8,
    marginTop: 15,
    paddingHorizontal: 8,
    fontSize: 16,
    fontFamily: 'Quicksand-Medium',
    backgroundColor: '#f5f5f5',
  }, 
  inputWaktuContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    columnGap: 10,
  },
  inputWaktu: {    
    flexShrink: 1,
    width: '50%',
  },
  submitButton: {
    marginVertical: 10,
    paddingVertical: 13,
    // marginHorizontal: 15,
    backgroundColor: '#54A2F7',
    borderRadius: 10,
    alignItems: 'center',
  },
  submitText: {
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
