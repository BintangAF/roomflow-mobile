import { Alert, AppState } from 'react-native'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '@/scripts/axiosConfig';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, router } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import NetInfo from "@react-native-community/netinfo";
import { API_ENDPOINTS } from '@/scripts/apiConfig';
import { apiService, setAuthToken } from '@/scripts/apiService';
import { capitalizeEachWord, capitalizeFirstLetter } from '@/scripts/stringUtils';

export default function useBooking() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [userData, setUserData] = useState(null);
  const [bookingData, setBookingData] = useState([]);  
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [connectionError, setConnectionError] = useState(false);

  // Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState({
    tanggal: "",
    waktuMulai: "",
    waktuSelesai: "",    
    ruangan: "",
    jenisKegiatan: "",
    status: "",
  });  
  const [tanggal, setTanggal] = useState<Date | null>(null);
  const [waktuMulai, setWaktuMulai] = useState<Date | null>(null);
  const [waktuSelesai, setWaktuSelesai] = useState<Date | null>(null);
  const [ruanganOptions, setRuanganOptions] = useState(null);
  const [selectedRuangan, setSelectedRuangan] = useState(null);  
  const [selectedJenisKegiatan, setSelectedJenisKegiatan] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [showTanggalPicker, setShowTanggalPicker] = useState(false);
  const [showWaktuMulaiPicker, setShowWaktuMulaiPicker] = useState(false);
  const [showWaktuSelesaiPicker, setShowWaktuSelesaiPicker] = useState(false);
  const [isFilterSet, setIsFilterSet] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Bottom Sheet state
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["80%"], []);

  useEffect(() => {
    navigation.setOptions({ tabBarStyle: isFilterOpen ? { display: "none" } : {display: "flex"}}); // Hide tab bar
  }, [isFilterOpen, navigation]);
  
  const jenis_kegiatan = ['rapat', 'belajar mengajar', 'ujian', 'workshop', 'lainnya'];  
  const jenisKegiatanOptions = jenis_kegiatan.map((nama, index) => ({
    label: capitalizeEachWord(nama),
    value: nama,
  }));
  
  const status = ['menunggu', 'disetujui', 'ditolak', 'dibatalkan'];  
  const statusOptions = status.map((nama, index) => ({
    label: capitalizeFirstLetter(nama),
    value: nama,
  }));    
  
  // Autentikasi
  useEffect(() => {
    const autenticate = async () => {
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
        // Alert.alert('Error Auth: ', error.message);
        router.replace('/login');
      } 
    };

    autenticate();
  }, []);
  
  const fetchBookingData = useCallback(async () => {
    if (!userData || !userData.id_user) return; // Cek userData sebelum melanjutkan    
    
    try {
      setErrorType(null);
      setErrorMessage('');
      // setLoading(true);
      // setConnectionError(false);

      // Cek koneksi internet
      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }

      // FOR DEVELOPMENT
      const response = await api.get(`get_booking.php?id_user=${userData.id_user}`);
      setBookingData(response.data);        
      setFilteredData(response.data);

      // FOR PRODUCTION
      // const response = await apiService.get(API_ENDPOINTS.BOOKING, userData.id_user);
      // if(response.success) {
      //   setBookingData(response.data.modal_booking);        
      //   setFilteredData(response.data.modal_booking);        

      //   if(response.data.modal_booking.length === 0) {
      //     setErrorType('noData');
      //     setErrorMessage('Data booking tidak ditemukan');
      //   }
      // } else {
      //   setErrorType('server');
      //   setErrorMessage(response.message);
      // }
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
        //   'Gagal memuat data jadwal ruangan'
        // );
        setErrorType('server');
        setErrorMessage('Terjadi kesalahan saat memuat data. Silakan coba lagi.');
      }    
      // setError(error.message);
      console.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [userData]);    
  
  const fetchDropdownFilterData = useCallback(async () => {
    try {
      // Cek koneksi internet
      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }
      
      // For DEVELOPMENT
      const response = await api.get(`get_ruangan.php`);
      if(response.data.error) {
        Alert.alert('Error', response.data.error);          
      } else {
        const ruanganData = response.data.map((item: any) => ({
          label: item.nama_ruangan,
          value: item.nama_ruangan,
        }));                  
        
        setRuanganOptions(ruanganData);          
      }
      
      // FOR PRODUCTION
      // const response = await apiService.get(API_ENDPOINTS.RUANGAN);
      // if(response.success) {        
      //   const ruanganData = response.data.modal_ruangan.map((item: any) => ({
      //     label: item.nama_ruangan,
      //     value: item.nama_ruangan,
      //   }));                         

      //   setRuanganOptions(ruanganData);          
      //   setErrorType(null);
      //   setErrorMessage('');
      // } else {
      //   setErrorType('server');
      //   setErrorMessage('Gagal memuat data filter. Silakan coba lagi.');
      //   return;
      // }  
    } catch (error) {
      setErrorType('server');
      setErrorMessage('Terjadi kesalahan saat memuat data filter.');
      console.error('Gagal memuat data dropdown:', error);
    }
  }, [userData]);
  
  useEffect(() => {
    if(userData) {
      fetchBookingData();      
      fetchDropdownFilterData();
    };     
  }, [userData, fetchBookingData, fetchDropdownFilterData])     

  // Add the new polling useEffect here
  useEffect(() => {
    if (!userData || !isFocused) return;
    
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') {
        fetchBookingData();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [userData, isFocused, fetchBookingData]);

  
  const handleRetry = () => {
    if (userData) {
      setErrorType(null);
      setErrorMessage('');
      setLoading(true);
      fetchBookingData();
      fetchDropdownFilterData();
    }
  };

  // Filter Hooks
  const applyFilters = useCallback(() => {
    let filtered = [...bookingData];
  
    // Filter berdasarkan searchQuery
    if (searchQuery) {
      filtered = filtered.filter((item) =>
        ["nama_kelas"].some((key) =>
          item[key]?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
  
    // Filter berdasarkan tanggal
    if (filters.tanggal) {
      filtered = filtered.filter((item) => item.tanggal  === filters.tanggal);
    }
      
    // Filter berdasarkan waktu mulai
    if (filters.waktuMulai) {
      filtered = filtered.filter((item) => item.waktu_mulai__format_Hi >= filters.waktuMulai);
    }
  
    // Filter berdasarkan waktu selesai
    if (filters.waktuSelesai) {
      filtered = filtered.filter((item) => item.waktu_selesai__format_Hi <= filters.waktuSelesai);
    }
  
    // Filter berdasarkan ruangan
    if (filters.ruangan) {
      filtered = filtered.filter((item) => item.nama_ruangan === filters.ruangan);
    }
    // Filter berdasarkan jenis kegiatan
    if (filters.jenisKegiatan) {
      filtered = filtered.filter((item) => item.jenis_kegiatan === filters.jenisKegiatan);
    }

    // Filter berdasarkan status
    if (filters.status) {
      filtered = filtered.filter(
        (item) => item.status === filters.status
      );
    }
  
    // Update filteredData
    setFilteredData(filtered);
  }, [bookingData, searchQuery, filters]);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, filters, applyFilters]);
  
  const handleApplyFilter = () => {

    if(!tanggal && !waktuMulai && !waktuSelesai && !selectedJenisKegiatan && !selectedRuangan && !selectedStatus) {
      Alert.alert('Perhatian', 'Mohon minimal lengkapi satu filter.');
      return;
    }
      
    const updatedFilters = {
      tanggal: tanggal ? 
        new Date(tanggal.getTime() - (tanggal.getTimezoneOffset() * 60000))
          .toISOString()
          .split('T')[0] 
        : null,      
      waktuMulai: waktuMulai ? waktuMulai.toTimeString().split(' ')[0].substring(0, 5) : null,
      waktuSelesai: waktuSelesai ? waktuSelesai.toTimeString().split(' ')[0].substring(0, 5) : null,
      jenisKegiatan: selectedJenisKegiatan || null,
      ruangan: selectedRuangan || null, 
      status: selectedStatus || null,
    };   
  
      // console.log(updatedFilters);    
      
      // Update state filters
      setFilters(updatedFilters);
  
      // Set Filter ke True
      setIsFilterSet(true);    
      
      // Tutup bottom sheet
      bottomSheetModalRef.current?.close();
  };  	
  
  const handleResetFilter = () => {
    // Reset semua state filter    
    setTanggal(null);
    setWaktuMulai(null);
    setWaktuSelesai(null);    
    setSelectedRuangan(null);    
    setSelectedJenisKegiatan(null);
    setSelectedStatus(null);

    // Reset filters ke nilai default
    setFilters({
      tanggal: "",
      waktuMulai: "",
      waktuSelesai: "",      
      ruangan: "",      
      jenisKegiatan: "",
      status: "",
    });

    // Reset filteredData ke scheduleData asli
    setFilteredData(bookingData);
    setIsFilterSet(false);

    // Tutup bottom sheet
    bottomSheetModalRef.current?.close();
  };    
  
  // Bottom Sheet Hooks
  // callbacks
  const handleSheetChanges = useCallback((index: number) => {
      if (index < 0) {
          setIsFilterOpen(false); // Tampilkan kembali bottom tab saat Bottom Sheet ditutup
      }
  }, []);

  const handleOpenBottomSheet = () => {		
      setIsFilterOpen(true);
      bottomSheetModalRef.current?.present();
  };    
  
  return {
    bookingData,
    error,
    loading,
    searchQuery,
    setSearchQuery,    
    isFilterSet,
    setIsFilterSet,
    filteredData,
    showTanggalPicker,
    setShowTanggalPicker,
    showWaktuMulaiPicker,    
    setShowWaktuMulaiPicker,
    showWaktuSelesaiPicker,    
    setShowWaktuSelesaiPicker,
    tanggal,
    setTanggal,         
    waktuMulai,
    setWaktuMulai,
    waktuSelesai,
    setWaktuSelesai,
    ruanganOptions, 
    selectedRuangan,
    setSelectedRuangan,
    jenisKegiatanOptions,
    selectedJenisKegiatan,
    setSelectedJenisKegiatan,
    statusOptions,
    selectedStatus,
    setSelectedStatus,
    bottomSheetModalRef,
    handleSheetChanges,
    snapPoints,
    handleOpenBottomSheet,
    handleApplyFilter,
    handleResetFilter,    
    fetchBookingData,
    errorType,
    errorMessage,
    connectionError,
    handleRetry,
  }
}