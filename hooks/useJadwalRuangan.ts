import { API_ENDPOINTS } from "@/scripts/apiConfig";
import { apiService, setAuthToken } from "@/scripts/apiService";
import api from "@/scripts/axiosConfig";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, router } from "expo-router";
import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { capitalizeEachWord } from "@/scripts/stringUtils";

export default function useJadwalRuangan() {
  const navigation = useNavigation();
  const [userData, setUserData] = useState(null);
  const [scheduleData, setScheduleData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Filter & Search state  
  const [filteredData, setFilteredData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    tanggal: "",
    waktuMulai: "",
    waktuSelesai: "",
    hari: "",
    jenisKegiatan: "",
    ruangan: "",
    kelas: "",
  });
  const [isFilterTanggal, setIsFilterTanggal] = useState(true);
  const [tanggal, setTanggal] = useState<Date | null>(null);
  const [waktuMulai, setWaktuMulai] = useState<Date | null>(null);
  const [waktuSelesai, setWaktuSelesai] = useState<Date | null>(null);
  const [selectedHari, setSelectedHari] = useState(null);
  const [selectedJenisKegiatan, setSelectedJenisKegiatan] = useState(null);  
  const [ruanganOptions, setRuanganOptions] = useState([]);
  const [selectedRuangan, setSelectedRuangan] = useState(null);
  const [kelasOptions, setKelasOptions] = useState([]);
  const [selectedKelas, setSelectedKelas] = useState(null);
  const [showTanggalPicker, setShowTanggalPicker] = useState(false);
  const [showWaktuMulaiPicker, setShowWaktuMulaiPicker] = useState(false);
  const [showWaktuSelesaiPicker, setShowWaktuSelesaiPicker] = useState(false);
  const [isFilterSet, setIsFilterSet] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Bottom Sheet state
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ["60%", "70%"], []);
  
  useEffect(() => {
    navigation.setOptions({ tabBarStyle: isFilterOpen ? { display: "none" } : { display: "flex" }}); // Hide tab bar
  }, [isFilterOpen, navigation]);
  
  const jenis_kegiatan = ['rapat', 'belajar mengajar', 'ujian', 'workshop', 'lainnya'];
  const hari = ['senin', 'selasa', 'rabu', 'kamis', 'jumat'];      

  const jenisKegiatanOptions = jenis_kegiatan.map((jenis_kegiatan) => ({
    label: capitalizeEachWord(jenis_kegiatan),
    value: jenis_kegiatan,
  }));

  const hariOptions = hari.map((nama_hari) => ({
    label: nama_hari.charAt(0).toUpperCase() + nama_hari.slice(1),
    value: nama_hari,
  }));
  
  // Autentikasi user
  useEffect(() => {
    const autenticate = async () => {
      try {        
        // cek status login
        const data = await AsyncStorage.getItem('userData');
        const token = await AsyncStorage.getItem('token');                
        
        if (data) {
          const parsedData = JSON.parse(data); // Parse data dari AsyncStorage
          
          if(parsedData.role !== 'guru' && parsedData.role !== 'siswa') {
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
  
  // Fetch data
  const fetchData = useCallback(async () => {        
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
      const response = await api.get('get_schedule.php');      
      setScheduleData(response.data);        
      setFilteredData(response.data);        
      // END FOR DEVELOPMENT
    
      // FOR PRODUCTION
      // const response = await apiService.get(API_ENDPOINTS.JADWAL);
      // if(response.success) {
      //   setScheduleData(response.data.modal_jadwal);        
      //   setFilteredData(response.data.modal_jadwal);        

      //   if(response.data.modal_jadwal.length === 0) {
      //     setErrorType('noData');
      //     setErrorMessage('Data jadwal ruangan tidak ditemukan');
      //     // setError(response.message);
      //   }
      // } else {
      //   setErrorType('server');
      //   setErrorMessage(response.message);
      //   // setError(response.message);
      // }
      // END FOR PRODUCTION
    } catch (error) {      
    
      if (!error.response) {
        // Tidak ada response = masalah koneksi
        // setConnectionError(true);        
        setErrorType('connection');
        setErrorMessage('Periksa koneksi anda dan coba lagi');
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

      console.error(error.message);            
    } finally {
      setLoading(false);
    }
  }, []);          
  
  // Fetch data dropdown
  const fetchDropdownFilterData = useCallback(async () => {
    try {
       // Check network connection first
      //  const networkState = await NetInfo.fetch();
      //  if (!networkState.isConnected) {
      //    setErrorType('connection');
      //    setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //    return;
      //  }
      
      const [ruanganResponse, kelasResponse] = await Promise.all([
          // FOR DEVELOPMENT
          api.get('get_ruangan.php'),
          api.get('get_kelas.php'),

          // FOR PRODUCTION
          // apiService.get(API_ENDPOINTS.RUANGAN),
          // apiService.get(API_ENDPOINTS.KELAS),
      ]);
  
      // Validate API responses
      // if (!ruanganResponse.success || !kelasResponse.success) {
      //   setErrorType('server');
      //   setErrorMessage('Gagal memuat data filter. Silakan coba lagi.');
      //   return;
      // }
      
      const ruanganData = ruanganResponse.data.map((item: any) => ({
        label: item.nama_ruangan,
        value: item.nama_ruangan,
      }));
      
      const kelasData = kelasResponse.data.map((item: any) => ({
        label: item.nama_kelas,
        value: item.nama_kelas,
      }));
  
      setRuanganOptions(ruanganData);
      setKelasOptions(kelasData);        
      setErrorType(null);
      setErrorMessage('');
        
    } catch (error) {
      setErrorType('server');
      setErrorMessage('Terjadi kesalahan saat memuat data filter.');
      console.error('Gagal memuat data dropdown:', error);
    }
  }, []);
  
  useEffect(() => {
    if(!userData) return;   
    fetchData();
    fetchDropdownFilterData();
  }, [userData, fetchData, fetchDropdownFilterData]);
  
  // Add the new polling useEffect here
  useEffect(() => {
    if(!userData) return; // Only start polling if user is authenticated
    
    // Set up polling every 30 seconds
    const interval = setInterval(() => {
      fetchData();
      fetchDropdownFilterData();
    }, 300000);

    // Cleanup on unmount
    return () => clearInterval(interval);
  }, [userData, fetchData, fetchDropdownFilterData]);
     
  const handleRetry = () => {
    if (userData) {
      setErrorType(null);
      setErrorMessage('');
      setLoading(true);
      fetchData();
      fetchDropdownFilterData();
    }
  };
  
  const applyFilters = useCallback(() => {
    let filtered = [...scheduleData];
  
    // Filter berdasarkan searchQuery
    if (searchQuery) {
      filtered = filtered.filter((item) =>
        ["nama_guru"].some((key) =>
          item[key]?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
  
    // Filter berdasarkan tanggal
    if (filters.tanggal) {
      filtered = filtered.filter((item) => item.tanggal === filters.tanggal);
    }
  
    // Filter berdasarkan hari
    if (filters.hari) {
      filtered = filtered.filter((item) => item.hari === filters.hari);
    }
  
    // Filter berdasarkan waktu mulai
    if (filters.waktuMulai) {
      filtered = filtered.filter((item) => item.waktu_mulai_format_Hi >= filters.waktuMulai);
    }
  
    // Filter berdasarkan waktu selesai
    if (filters.waktuSelesai) {
      filtered = filtered.filter((item) => item.waktu_selesai_format_Hi <= filters.waktuSelesai);
    }
  
    // Filter berdasarkan jenis kegiatan
    if (filters.jenisKegiatan) {
      filtered = filtered.filter(
        (item) => item.jenis_kegiatan === filters.jenisKegiatan
      );
    }

    // Filter berdasarkan ruangan
    if (filters.ruangan) {
      filtered = filtered.filter(
        (item) => item.nama_ruangan === filters.ruangan || item.nama_ruangan_diminta === filters.ruangan
      );
    }

    // Filter berdasarkan kelas
    if (filters.kelas) {
      filtered = filtered.filter(
        (item) => item.nama_kelas === filters.kelas
      );
    }
  
    // Update filteredData
    setFilteredData(filtered);
  }, [scheduleData, searchQuery, filters]);
  
  useEffect(() => {
    applyFilters();
  }, [searchQuery, filters, applyFilters]);
    
  const handleApplyFilter = () => {

    if((!tanggal && !selectedHari) && !waktuMulai && !waktuSelesai && !selectedJenisKegiatan && !selectedRuangan && !selectedKelas) {
      Alert.alert('Perhatian', 'Mohon minimal lengkapi satu filter.');
      return;
    }  
      
    const updatedFilters = {
      tanggal: isFilterTanggal && tanggal ? 
        new Date(tanggal.getTime() - (tanggal.getTimezoneOffset() * 60000))
          .toISOString()
          .split('T')[0] 
        : null,
      hari: isFilterTanggal ? null : selectedHari,
      waktuMulai: waktuMulai ? waktuMulai.toTimeString().split(' ')[0].substring(0, 5) : null,
      waktuSelesai: waktuSelesai ? waktuSelesai.toTimeString().split(' ')[0].substring(0, 5) : null,
      jenisKegiatan: selectedJenisKegiatan || null,
      ruangan: selectedRuangan || null, 
      kelas: selectedKelas || null,
    };   

    // For Debugging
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
    setIsFilterTanggal(true);
    setTanggal(null);
    setWaktuMulai(null);
    setWaktuSelesai(null);
    setSelectedHari(null);
    setSelectedJenisKegiatan(null);
    setSelectedRuangan(null);
    setSelectedKelas(null);

    // Reset filters ke nilai default
    setFilters({
      tanggal: "",
      waktuMulai: "",
      waktuSelesai: "",
      hari: "",
      jenisKegiatan: "",
      ruangan: "",
      kelas: "",
    });

    // Reset filteredData ke scheduleData asli
    setFilteredData(scheduleData);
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
    scheduleData,
    filteredData,
    error,
    loading,
    searchQuery,
    setSearchQuery,       
    isFilterTanggal,
    setIsFilterTanggal,
    showTanggalPicker,
    setShowTanggalPicker,
    showWaktuMulaiPicker,    
    setShowWaktuMulaiPicker,
    showWaktuSelesaiPicker,   
    setShowWaktuSelesaiPicker, 
    tanggal,
    setTanggal,
    selectedHari,
    hariOptions,
    setSelectedHari,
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
    kelasOptions,
    selectedKelas,
    setSelectedKelas,
    snapPoints,
    bottomSheetModalRef,   
    handleSheetChanges,
    handleOpenBottomSheet,
    handleApplyFilter,
    handleResetFilter,
    isFilterSet,    
    fetchData,
    errorType,    
    errorMessage,    
    connectionError,
    handleRetry,
  }
}