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

export default function useTukarRuangan() {
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const [userData, setUserData] = useState(null);
    const [tukarRuangData, setTukarRuangData] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [connectionError, setConnectionError] = useState(false);
  
    // FIlter State
    const [filteredData, setFilteredData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState({          
      tanggal: "",
      status: "",
    });
    const [isFilterBaru, setIsFilterBaru] = useState(null);  
    const [tanggal, setTanggal] = useState<Date | null>(null);
    const [showTanggalPicker, setShowTanggalPicker] = useState(false);    
    const [selectedStatus, setSelectedStatus] = useState(null);  
    const [isFilterSet, setIsFilterSet] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
  
    // Bottom Sheet state
    const bottomSheetModalRef = useRef<BottomSheetModal>(null);
    const snapPoints = useMemo(() => ["45%"], []);
  
    useEffect(() => {
      navigation.setOptions({ tabBarStyle: isFilterOpen ? { display: "none" } : {display: "flex"}}); // Hide tab bar
    }, [isFilterOpen, navigation]);
       
    const status = ['menunggu', 'disetujui', 'ditolak', 'dibatalkan'];  
    const statusOptions = status.map((status, index) => ({
      label: capitalizeFirstLetter(status),
      value: status,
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
    
  const fetchTukarRuangData = useCallback(async () => {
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
      const response = await api.get(`get_tukar_ruangan.php?id_user=${userData.id_user}`);
      setTukarRuangData(response.data);
      setFilteredData(response.data);

      // FOR PRODUCTION
      // const response = await apiService.get(API_ENDPOINTS.TUKAR_RUANGAN, userData.id_user);
      // if(response.success) {
      //   setTukarRuangData(response.data.modal_tukar_ruangan);                  

      //   if(response.data.modal_tukar_ruangan.length === 0) {
      //     setErrorType('noData');
      //     setErrorMessage('Data tukar ruangan tidak ditemukan');
      //   }
      // } else {
      //   setErrorType('server');
      //   setErrorMessage(response.message);
      // }

    } catch (error) {

      if (!error.response) {
        // Tidak ada response = masalah koneksi
        // setConnectionError(true);
        // console.log('tidak ada respon');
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

      // setError(error.message);
      console.error('Error: ', error.message);
    } finally {
      setLoading(false);
    }
  }, [userData]);
      
  useEffect(() => {
    if(userData) {
      fetchTukarRuangData();
    };          
  }, [userData, fetchTukarRuangData]);

  useEffect(() => {
    if (!userData || !isFocused) return;

    const interval = setInterval(() => {
      if (AppState.currentState === 'active') {
        fetchTukarRuangData();
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [userData, isFocused, fetchTukarRuangData])
  
  
  const handleRetry = () => {
    if (userData) {
      setErrorType(null);
      setErrorMessage('');
      setLoading(true);
      fetchTukarRuangData();
    }
  };

    // Filter Hooks
    const applyFilters = useCallback(() => {
      let filtered = [...tukarRuangData];
    
      // Filter berdasarkan searchQuery
      if (searchQuery) {
        filtered = filtered.filter((item) =>
          ["nama_ruangan_diminta", "nama_ruangan_pengganti"].some((key) =>
            item[key]?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        );
      }     
  
      // Filter berdasarkan tanggal
    if (filters.tanggal) {
      filtered = filtered.filter((item) => item.tanggal  === filters.tanggal);
    }    
      
      // Filter by date range
      if (isFilterBaru === false) {
        filtered = filtered.filter((item) => {
          const itemDate = new Date(item.tanggal);
          return itemDate < new Date();
        });
      } else if(isFilterBaru === true) {
        filtered = filtered.filter((item) => {
          const itemDate = new Date(item.tanggal);
          return itemDate >= new Date();
        });
      }
        
      // Filter berdasarkan status
      if (filters.status) {
        filtered = filtered.filter(
          (item) => item.status === filters.status
        );
      }
    
      // Update filteredData
      setFilteredData(filtered);
    }, [tukarRuangData, searchQuery, filters]);
  
    useEffect(() => {
      applyFilters();
    }, [searchQuery, filters, applyFilters]);
    
    const handleApplyFilter = () => {

      if(!tanggal && !selectedStatus) {
        Alert.alert('Perhatian', 'Mohon minimal lengkapi satu filter.');
        return;
      }
      
      const updatedFilters = {    
        tanggal: tanggal ? 
        new Date(tanggal.getTime() - (tanggal.getTimezoneOffset() * 60000))
          .toISOString()
          .split('T')[0] 
        : null,      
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
      setIsFilterBaru(null);
      setTanggal(null);
      setSelectedStatus(null);
  
      // Reset filters ke nilai default
      setFilters({            
        tanggal: "",
        status: "",
      });
  
      // Reset filteredData ke scheduleData asli
      setFilteredData(tukarRuangData);
  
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
      tukarRuangData,
      error,
      loading,
      searchQuery,
      setSearchQuery,
      isFilterSet,
      setIsFilterSet,
      filteredData,
      isFilterBaru,
      setIsFilterBaru,
      tanggal,
      setTanggal,
      showTanggalPicker,
      setShowTanggalPicker,
      statusOptions,
      selectedStatus,
      setSelectedStatus,
      bottomSheetModalRef,
      handleSheetChanges,
      snapPoints,
      handleOpenBottomSheet,
      handleApplyFilter,
      handleResetFilter,
      fetchTukarRuangData,
      errorType,
      errorMessage,
      connectionError,
      handleRetry,
    }
}