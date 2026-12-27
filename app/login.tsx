import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Text, View, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import InputForm from "@/components/InputForm";
import Logo from "@/components/Logo";
import api from "@/scripts/axiosConfig";
import axios from "axios";
import { API_ENDPOINTS } from "@/scripts/apiConfig";
import { apiService } from "@/scripts/apiService";
import { AntDesign } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import ErrorDisplay from "@/components/ErrorDisplay";

export default function Index() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');      
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [errorType, setErrorType] = useState<'connection' | 'validation' | 'server' | 'system' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  // const [connectionError, setConnectionError] = useState(false);

  const autentikasi = async () => {      
    try {
      const data = await AsyncStorage.getItem("userData"); // Ambil role dari AsyncStorage
      if (data) {
        const parsedData = JSON.parse(data); // Parse data dari AsyncStorage
        // console.log(parsedData);
        
        // cek Role pengguna
        if(parsedData.role === 'guru') {
          router.replace('/guru/jadwalGuru');            
        } else if(parsedData.role === 'siswa'){          
          router.replace('/siswa/jadwalSiswa');                        
        }
      } 
      // Jika role tidak ada, tetap biarkan di halaman login      
    } catch (error) {
      setErrorType('system');
      setErrorMessage('Terjadi kesalahan saat memuat status login.');
      console.error('Gagal memuat status login:', error);        
    }
  };
  
  // Cek Status Login
  useEffect(() => {    
    autentikasi();
  }, []);         

  // PRODUCTION LOGIN ----------------------------------------
  const handleLogin = async () => {        
    try {      
      setLoadingSubmit(true);
      setErrorType(null);
      setErrorMessage('');
      // setConnectionError(false);
  
      if (!username || !password) {
        // setErrorType('validation');
        // setErrorMessage('Username dan Password harus diisi.');
        Alert.alert('Gagal', 'Username dan Password harus diisi.');
        return;
      }
  
      // Cek koneksi internet
      // const state = await NetInfo.fetch();
      // if (!state.isConnected) {
      //   setErrorType('connection');
      //   setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
      //   // setConnectionError(true);      
      //   return;
      // }
      
      // FOR DEVELOPMENT
      const response = await api.post('login.php', {
        username,
        password
      });                   

      const data = response.data;

      // Sinpan ke AsyncStorage
      await AsyncStorage.setItem('userData', JSON.stringify(data));                       
      
      Alert.alert('Login Berhasil', 'Selamat Datang ' + data.username);
      router.replace('/guru/jadwalGuru');
      // END FOR DEVELOPMENT

      //   FOR PRODUCTION
      // const jsonData = {
      //   username: username,
      //   password: password,
      //   form_name: "login"
      // };
  
      // const response = await apiService.post(API_ENDPOINTS.LOGIN, jsonData);
  
      // const data = await response; 
      // // console.log("Response API:", data);
  
      // if (data.success) {
      //   const userData = data.data.data_user; // Objek user ada di dalam `data.data`       

      //   if(userData.role === 'guru' || userData.role === 'siswa') {  
      //      // Simpan token dan userData ke AsyncStorage
      //     await AsyncStorage.setItem("userData", JSON.stringify(userData));
      //     await AsyncStorage.setItem("token", data.data.token);
               
      //     Alert.alert(data.message, "Selamat Datang " + userData.username);
          
      //     if(userData.role === 'guru') {
      //       router.replace("/guru/jadwalGuru");
      //     } else{
      //       router.replace("/siswa/jadwalSiswa");
      //     }
      //   } else {
      //     Alert.alert('Login Gagal', "Pastikan anda login dengan akun guru atau siswa");
      //   }          
      // } else {
      //   Alert.alert("Login Gagal", data.message || "Terjadi kesalahan.");
      // }
      //  END FOR PRODUCTION

    } catch (error) {                
      if (!error.response) {
        // setConnectionError(true);        
        // Tidak ada response = masalah koneksi
        setErrorType('connection');
        setErrorMessage('Periksa koneksi internet Anda dan coba lagi.');
        // Alert.alert(
        //   'Kesalahan Koneksi',
        //   'Periksa koneksi internet Anda dan coba lagi'
        // );
      } else {
        // Ada response tapi error
        setErrorType('server');        
        setErrorMessage(error.message || 'Terjadi kesalahan pada server. Silakan coba lagi.');
        // setConnectionError(false);
        // Alert.alert('Login Gagal', errorMessage);
      }
    } finally {      
      setLoadingSubmit(false);
    }
  };   
  
  const handleRetry = () => {
    // setConnectionError(false);
    // setUsername('');
    // setPassword('');    
    setErrorType(null);
    setErrorMessage('');    
    if(errorType === 'system') autentikasi();
  };
  
  // const handleEntryAsSiswa = async () => {      
  //   try {
  //     const dummyData = {
  //       role: 'siswa',
  //     };
  //     await AsyncStorage.setItem('userData', JSON.stringify(dummyData));
  //     await AsyncStorage.setItem('token', 'dummyToken');     
  //     router.replace('/siswa/jadwalSiswa');
  //   } catch (error) {
  //     Alert.alert('Error', 'Gagal menyimpan status login.');
  //   }    
  // };    
  
  if(errorType) {
    return (
      <ErrorDisplay type={errorType} message={errorMessage} onRetry={handleRetry} />
    )
  }
  
  return (    
    <SafeAreaView style={styles.container}>        
      <View style={styles.LogoContainer}>
          <Logo />
      </View>

      <View style={styles.titleContainer}>
        <Text style={styles.title}>Selamat Datang di RoomFlow!</Text>
      </View>
            
      <InputForm 
        title="username" 
        placeholder="Masukkan Username" 
        value={username} 
        onChangeText={(text) => setUsername(text)} 
        editable={true}        
        // otherStylesInput={[styles.inputLogin, {width : '100%'}]}
      />
      <InputForm 
        title="password" 
        placeholder="Masukkan Password" 
        value={password} 
        onChangeText={(text) => setPassword(text)} 
        editable={true}
        // otherStylesInput={styles.inputLogin}
      />            

      <TouchableOpacity style={styles.loginButton} disabled={loadingSubmit} onPress={handleLogin}>
        {loadingSubmit ? (
          <ActivityIndicator size={"large"} color={'#fff'} /> 
        ) : (
          <Text style={styles.label}>Login</Text>
        )}
      </TouchableOpacity>
      
      {/* <Text style={styles.link} onPress={handleEntryAsSiswa}>Masuk sebagai Siswa</Text> */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create ({
  container: {
    flex: 1,        
    backgroundColor: '#fff',
    // alignItems: 'center',
    justifyContent: 'center',
    padding: 20,    
  },       
  LogoContainer: {    
    alignItems: 'center',
    // marginBottom: 20,    
  },
  titleContainer: {
    marginBottom: 40,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Quicksand-Bold',
    color: '#000',
    textAlign: 'center',
  },  
  // inputLogin: {
  //   width: '90%',
  //   height: 50,                                
  //   fontSize: 17,
  //   color: 'black',                
  // },
  loginButton: {    
    backgroundColor: "#54A2F7", // Warna ungu untuk tombol    
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 5,
    // marginBottom: 25,
  },  
  label: {
    color: '#fff',
    fontFamily: 'Quicksand-Bold',
    fontSize: 18,
  },    
  link: {
    color:'blue',
    fontFamily: 'Quicksand-SemiBold',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
    
});
