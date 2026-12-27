import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, View, Text, StyleSheet, Alert, ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { useIsFocused } from "@react-navigation/native";
import api from "@/scripts/axiosConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, AntDesign } from "@expo/vector-icons";
import NotificationList from "@/components/NotificationList";
import { apiService, setAuthToken } from "@/scripts/apiService";
import { API_ENDPOINTS } from "@/scripts/apiConfig";
import { getStatusColor } from "@/scripts/colorUtils";
import ErrorDisplay from "@/components/ErrorDisplay";

export default function notifikasiScreen() {
  const router = useRouter();  
  const isFocused = useIsFocused();

  const [userData, setUserData] = useState(null);
  const [notificationData, setNotificationData] = useState([]);    
  const [loading, setLoading] = useState(true);  
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | 'noData' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');  
  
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
        console.error('Error Auth: ', error.message);
        // Alert.alert('Error', error.message);
        router.replace('/login');
      } 
    };

    autenticate();
  }, []);
  
  const fetchNotificationData = useCallback(async () => {        
    try {
      setErrorType(null);
      setErrorMessage('');

      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');        
      //   return;
      // }
      
      // FOR DEVELOPMENT
      const response = await api.get(`get_notification.php?id_user=${userData.id_user}`);
      setNotificationData(response.data);        

      // FOR PRODUCTION
      // const response = await apiService.get(API_ENDPOINTS.NOTIFIKASI);
    //   if(response.success) {
    //     setNotificationData(response.data.modal_notifikasi);

    //     if(response.data.modal_notifikasi.length === 0) {
    //       setErrorType('noData');
    //       setErrorMessage('Tidak ada notifikasi');
    //     }
    //   } else {
    //     setErrorType('server');
    //     setErrorMessage(response.message);
    //     // console.error(response.message);
    //   }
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
      
      console.error(error.message);
      // setError(error.message);
      // setError("Gagal memuat notifikasi");
    } finally {
      setLoading(false);
    }
  }, [userData]);   

  useEffect(() => {
    if(userData) {
      fetchNotificationData();
    };        
  }, [userData, fetchNotificationData]);  	
 
  // Add the new polling useEffect here
  useEffect(() => {
    if (!userData || !isFocused) return;
    
    const interval = setInterval(() => {
      if (AppState.currentState === "active") {
        fetchNotificationData();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [userData, isFocused, fetchNotificationData]);
  
  const handleRetry = () => {
    if(userData) {
      setErrorType(null);
      setErrorMessage('');
      setLoading(true);
      fetchNotificationData();
    }
  };	

  if(loading) {
    return(
      <View style={styles.center}>        
        <ActivityIndicator size={"large"} color={'#007bff'} />        
      </View>
    )
  }
    
  if(errorType) {
    return (
      <ErrorDisplay type={errorType} message={errorMessage} onRetry={handleRetry} />
    )
  }      

	return (    
    <SafeAreaView style={styles.container}>        
      <NotificationList notificationData={notificationData} onRefresh={fetchNotificationData} />
    </SafeAreaView>    
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
    // backgroundColor: "#F5F5F5",
    backgroundColor: "#E9EDF3",
    paddingHorizontal: 5,
	},
  scrollContainer: {
    paddingHorizontal: 10,
    paddingTop: 5,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {      
    justifyContent: 'center',
    alignItems: 'center',
    color: 'red', 
    fontSize: 16 
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
	bottomSheetContainer: {
		flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 20,    
		// alignItems: "flex-start",
    // justifyContent: 'center',    
	},
  titleContainer: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    marginBottom: 17,
    // backgroundColor: 'blue'
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',    
  },
  title: {
    fontSize: 19,
    fontFamily: 'Quicksand-SemiBold',
    flexShrink: 1,
    // backgroundColor: 'red'
  },
  messageContainer: {
    padding: 13,
    backgroundColor: "#F5F5F5",
    borderRadius: 15,
  },
  message: {
    fontSize: 16,
    fontFamily: 'Quicksand-Medium',
  },
  historyDetailContainer: {
    alignItems: 'flex-end',
    marginTop: 10,
    // backgroundColor: 'red'
  },
  historyDetail: {    
    color: 'gray',
    fontSize: 14,
    fontFamily: 'Quicksand-Medium',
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
