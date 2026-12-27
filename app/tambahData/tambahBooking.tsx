import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AntDesign, Feather, FontAwesome, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { Dropdown } from 'react-native-element-dropdown';
import api from '@/scripts/axiosConfig';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from "@react-native-community/netinfo";
import { apiService, getAuthToken, setAuthToken } from '@/scripts/apiService';
import { API_ENDPOINTS } from '@/scripts/apiConfig';
import ErrorDisplay from '@/components/ErrorDisplay';
import { capitalizeEachWord } from '@/scripts/stringUtils';

const jenis_kegiatan = ['rapat', 'belajar mengajar', 'ujian', 'workshop', 'lainnya'];

export default function tambahBooking() {
  const [loading, setLoading] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [userData, setUserData] = useState(null);
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);
  
  const [ruanganOptions, setRuanganOptions] = useState([]);
  const [kelasOptions, setKelasOptions] = useState([]);

  const [selectedRuangan, setSelectedRuangan] = useState(null);
  const [selectedJenisKegiatan, setSelectedJenisKegiatan] = useState(null);
  const [detailKegiatan, setDetailKegiatan] = useState('');
  const [alasanRequest, setAlasanRequest] = useState('');
  const [selectedKelas, setSelectedKelas] = useState(null);
  const [tanggal, setTanggal] = useState<Date | null>(null);
  const [waktuMulai, setWaktuMulai] = useState<Date | null>(null);
  const [waktuSelesai, setWaktuSelesai] = useState<Date | null>(null);
  
  const [showTanggalPicker, setshowTanggalPicker] = useState(false);
  const [showWaktuMulaiPicker, setshowWaktuMulaiPicker] = useState(false);
  const [showWaktuSelesaiPicker, setshowWaktuSelesaiPicker] = useState(false);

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
        console.error('Error:', error.message);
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
      // setLoading(true);
      // setConnectionError(false);

      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }
      
      // For Development
      const response = await api.get('get_dropdown_d_booking.php');
      if (response.data) {
        setRuanganOptions(response.data.ruangan);          
        setKelasOptions(response.data.kelas);
      }
      
      // For Production
      // const [ruanganResponse, kelasResponse] = await Promise.all([               
      //     apiService.get(API_ENDPOINTS.RUANGAN),
      //     apiService.get(API_ENDPOINTS.KELAS),
      // ]);
  
      // if(!ruanganResponse.data || !kelasResponse.data) {
      //   setErrorType('server');
      //   setErrorMessage('Terjadi kesalahan saat mengambil data dropdown.');
      //   return;
      // }
      
      // const ruanganData = ruanganResponse.data.modal_ruangan.map((item: any) => ({
      //   label: item.nama_ruangan,
      //   value: item.id_ruangan,
      // }));
      
      // const kelasData = kelasResponse.data.modal_kelas.map((item: any) => ({
      //   label: item.nama_kelas,
      //   value: item.id_kelas,
      // }));
  
      // setRuanganOptions(ruanganData);
      // setKelasOptions(kelasData);              
      // END PRODUCTION
            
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
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {    
    if(userData) {;
      fetchDropdownData();
    }
  }, [userData]);
  
  const handleRetry = () => {
    setErrorType(null);
    setErrorMessage('');
    setLoading(true);
    fetchDropdownData();
  };
  
  const jenisKegiatanOptions = jenis_kegiatan.map((nama, index) => ({
    label: capitalizeEachWord(nama),
    value: nama,
  }));
  
  const handleSubmit = async () => {    
    if(!selectedRuangan || !selectedJenisKegiatan || !detailKegiatan || 
        !tanggal || !waktuMulai || !waktuSelesai || !alasanRequest ||
        (selectedJenisKegiatan === 'belajar mengajar' && !selectedKelas) || 
        (selectedJenisKegiatan === 'ujian' && !selectedKelas)) {
      Alert.alert('Gagal', 'Harap lengkapi semua data yang diperlukan');
      return;
    }    

    // Date validation
  const dateError = validateDate(tanggal);
  if (dateError) {
    Alert.alert('Validasi Gagal', dateError);
    return;
  }

  // Time validation  
  const timeError = validateTime(waktuMulai, waktuSelesai);
  if (timeError) {
    Alert.alert('Validasi Gagal', timeError);
    return;
  }

  // Text field validations
  if (detailKegiatan.trim().length < 10) {
    Alert.alert('Validasi Gagal', 'Detail kegiatan minimal 10 karakter');
    return;
  }

  if (alasanRequest.trim().length < 10) {
    Alert.alert('Validasi Gagal', 'Alasan request minimal 10 karakter');
    return;
  }
    
    const formData = {
      form_name: 'tambah_booking',
      jenis_kegiatan: selectedJenisKegiatan,
      id_kelas: selectedJenisKegiatan === 'belajar mengajar' || selectedJenisKegiatan === 'ujian' || selectedJenisKegiatan === 'workshop' ? selectedKelas : null,
      id_ruangan: selectedRuangan,
      waktu_mulai: waktuMulai ? waktuMulai.toTimeString().split(' ')[0] : null,
      waktu_selesai: waktuSelesai ? waktuSelesai.toTimeString().split(' ')[0]: null,
      tanggal: tanggal ? 
        new Date(tanggal.getTime() - (tanggal.getTimezoneOffset() * 60000))
          .toISOString()
          .split('T')[0] 
        : null,      
      detail_kegiatan: detailKegiatan.trim(),
      alasan_request: alasanRequest.trim(),
      id_user: userData.id_user ?? null,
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
      const response = await api.post('add_booking.php', formData);
      if (response.data.success) {
        Alert.alert('Berhasil', response.data.success);
        router.replace('/guru/booking');
      } else {
        Alert.alert('Gagal', response.data.error || 'Gagal mengirim data');
      }

      // For Production
      // const response = await apiService.postWithToken(API_ENDPOINTS.BOOKING_ADD, formData);      
      // if (response.success) {
      //   Alert.alert('Berhasil', response.message);
      //   router.replace('/guru/booking');
      // } else {
      //   Alert.alert('Gagal', response.message || 'Gagal mengirim data');
      // }
    } catch (error) {
      // Alert.alert('Gagal', 'Terjadi kesalahan saat mengirim data');
      Alert.alert('Gagal', error.message);
    } finally {
      setLoadingSubmit(false);
    }
  }
    
  // Add these validation functions at the top of the file
  const validateDate = (selectedDate: Date | null): string | null => {
    if (!selectedDate) return 'Tanggal harus dipilih';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (selectedDate < tomorrow) {
      return 'Tanggal booking minimal H+1 dari hari ini';
    }
    
    return null;
  };

  const validateTime = (startTime: Date | null, endTime: Date | null): string | null => {
    if (!startTime || !endTime) return 'Waktu mulai dan selesai harus diisi';
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    // Minimum duration 30 minutes
    const minDuration = 30 * 60 * 1000;
    
    if (end <= start) {
      return 'Waktu selesai harus lebih besar dari waktu mulai';
    }
    
    if (end.getTime() - start.getTime() < minDuration) {
      return 'Durasi minimal booking adalah 30 menit';
    }
    
    // Operating hours validation (example: 07:00 - 17:00)
    // const operatingStart = new Date(start).setHours(7, 0, 0);
    // const operatingEnd = new Date(end).setHours(17, 0, 0);
    
    // if (start < new Date(operatingStart) || end > new Date(operatingEnd)) {
    //   return 'Booking hanya tersedia antara jam 07:00 - 17:00';
    // }
    
    return null;
  };

  
  if(loading) {
    return (
      <View style={styles.center}>        
        <ActivityIndicator size="large" color="#0000ff" />        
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
    month: 'short', 
    year: 'numeric',
  }) : 'Pilih Tanggal';
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        {/* Pilih Nama Ruangan */}
        <Dropdown
          style={styles.button}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          search
          searchPlaceholder='Cari Ruangan...'
          data={ruanganOptions}
          labelField="label"
          valueField="value"
          placeholder="Pilih Ruangan"
          value={selectedRuangan}
          onChange={item => setSelectedRuangan(item.value)}
          renderLeftIcon={() => (
            <MaterialCommunityIcons style={styles.icon} color="black" name="door" size={25} />
          )}
        />                

        {/* Pilih Jenis Kegiatan */}
        <Dropdown
          style={styles.button}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}          
          data={jenisKegiatanOptions}
          labelField="label"
          valueField="value"
          placeholder="Pilih Jenis Kegiatan"
          value={selectedJenisKegiatan}
          onChange={item => setSelectedJenisKegiatan(item.value)}
          renderLeftIcon={() => (
            <MaterialIcons style={styles.icon} color="black" name="work-outline" size={25} />
          )}
        />       

        {/* Pilih Kelas */}        
        {selectedJenisKegiatan === 'belajar mengajar' || selectedJenisKegiatan === 'ujian' || selectedJenisKegiatan === 'workshop' ? (
          <Dropdown
          style={styles.button}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          search
          searchPlaceholder='Cari Kelas...'
          data={kelasOptions}
          labelField="label"
          valueField="value"
          placeholder="Pilih Kelas"
          value={selectedKelas}
          onChange={item => setSelectedKelas(item.value)}
          renderLeftIcon={() => (
            <MaterialCommunityIcons style={styles.icon} color="black" name="account-group" size={25} />
          )}
        />
        ) : null}                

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
              value={tanggal || new Date(new Date().setDate(new Date().getDate() + 1))}
              mode='date'
              minimumDate={new Date(new Date().setDate(new Date().getDate() + 1))}
              display='default'
              onChange={(event, selectedDate) => {
                setshowTanggalPicker(false);
                if(selectedDate) setTanggal(selectedDate);              
              }}
            />
          )}
        </View>

        <View style={styles.inputWaktuContainer}>
          {/* Pilih Waktu Mulai */}
          <View style={styles.inputWaktu}>            
            <TouchableOpacity style={[styles.button, styles.buttonContent]} onPress={() => setshowWaktuMulaiPicker(true)}>
              <MaterialCommunityIcons style={styles.icon} name='clock-time-seven-outline' size={25} color={'black'}/>              
              <Text style={styles.selectedTextStyle}>{waktuMulai ? waktuMulai.toTimeString().split(' ')[0] : 'Waktu Mulai'}</Text>              
            </TouchableOpacity>
            {showWaktuMulaiPicker && (
              <DateTimePicker 
                value={waktuMulai || new Date()}
                mode='time'
                display='default'
                onChange={(event, selectedTime) => {
                  setshowWaktuMulaiPicker(false);
                  if(selectedTime) setWaktuMulai(selectedTime);              
                }}
              />
            )}
          </View>

          {/* Pilih Waktu Selesai */}
          <View style={styles.inputWaktu}>            
            <TouchableOpacity style={[styles.button, styles.buttonContent]} onPress={() => setshowWaktuSelesaiPicker(true)}>
              <MaterialCommunityIcons style={styles.icon} name='clock-time-three-outline' size={25} color={'black'}/>
              <Text style={styles.selectedTextStyle} >{waktuSelesai ? waktuSelesai.toTimeString().split(' ')[0] : 'Waktu Selesai'}</Text>                              
            </TouchableOpacity>
            {showWaktuSelesaiPicker && (
              <DateTimePicker 
                value={waktuSelesai || new Date()}
                mode='time'
                display='default'
                onChange={(event, selectedTime) => {
                  setshowWaktuSelesaiPicker(false);
                  if(selectedTime) setWaktuSelesai(selectedTime);              
                }}
              />
            )}
          </View>        
        </View>

        {/* Isi Detail Kegiatan */}
        <View style={[styles.button, {alignItems: 'stretch'}]}>
          <View style={styles.buttonContent}>
            <Feather style={styles.icon} name="clipboard" size={25} color="black" />
            <Text style={styles.placeholderStyle}>Detail Kegiatan</Text>
          </View>
          <TextInput 
            style={styles.textarea} 
            value={detailKegiatan}
            onChangeText={setDetailKegiatan}
            multiline={true}
            numberOfLines={4}
            placeholder='Isi Detail Kegiatan' />        
        </View>

        {/* Isi Alasan Request */}
        <View style={[styles.button, {alignItems: 'stretch'}]}>
          <View style={styles.buttonContent}>
            <Feather style={styles.icon} name="clipboard" size={25} color="black" />
            <Text style={styles.placeholderStyle}>Alasan Permintaan Dibuat</Text>
          </View>
          <TextInput 
            style={styles.textarea} 
            value={alasanRequest}
            onChangeText={setAlasanRequest}
            multiline={true}
            numberOfLines={4}
            placeholder='Isi alasan permintaan dibuat' />        
        </View>
        
      </ScrollView>

      {/* Submit Button */}
      <TouchableOpacity style={styles.submitButton} disabled={loadingSubmit} onPress={handleSubmit}>
        {loadingSubmit ? (
          <ActivityIndicator size={"large"} color={'#fff'} /> 
        ) : (
          <Text style={styles.submitText}>Kirim Permintaan Booking</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
})