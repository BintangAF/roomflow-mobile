import { StyleSheet, Text, View } from 'react-native'
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function splashScreen() {
  useEffect(() => {        
      const autentikasi = async () => {      
          try {            
            const data = await AsyncStorage.getItem("userData"); // Ambil role dari AsyncStorage
            const onBoarded = await AsyncStorage.getItem("onBoarded"); // Ambil role dari AsyncStorage
            if (data) {
              const parsedData = JSON.parse(data); // Parse data dari AsyncStorage
              // console.log(parsedData);
                            
              // cek Role pengguna
              if(parsedData.role === 'guru') {
                router.replace('/guru/jadwalGuru');            
              } else if(parsedData.role === 'siswa'){          
                router.replace('/siswa/jadwalSiswa');                        
              } else {
                if(onBoarded)  {
                  router.replace('/login');
                } else {
                  router.replace('/onBoardingScreen');
                }                
              }
            } else {
              
              if(onBoarded)  {
                router.replace('/login');
              } else {
                router.replace('/onBoardingScreen');
              }              
            }                 
          } catch (error) {
            console.error('Gagal memuat status login:', error);        
          }
        };
    
        setTimeout(autentikasi, 3000);        
  }, [])
        
  return (
    <View style={styles.container}>
      <Image
        style={styles.image}
        source={require('@/assets/images/splash-icon.png')}
        contentFit="contain"        
      />
      {/* <Text style={styles.title}>RoomFlow</Text> */}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      // backgroundColor: '#54A2F7'
      backgroundColor: '#fff'
  },
  image: {
      width: 300,
      height: 300,
      borderRadius: 100,
      marginBottom: 20,
      // backgroundColor: 'red',
  },
  title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#54A2F7',
  },
})