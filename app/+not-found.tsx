import { Link, router, Stack } from 'expo-router';
import { Alert, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export default function NotFoundScreen() {
  const [url, setUrl] = useState('/login');
  
  useEffect(() => {
    const autenticate = async () => {
      try {        
        // cek status login
        const data = await AsyncStorage.getItem('userData');
        if (data) {
          const parsedData = JSON.parse(data); // Parse data dari AsyncStorage
          
          if(parsedData.role === 'guru') {
            setUrl('/guru/jadwalGuru');                        
          } else if(parsedData.role === 'siswa') {          
            setUrl('/siswa/jadwalSiswa');                                    
          }
        } else {
          throw new Error('Data user tidak ditemukan');
        }
      } catch (error) {
        // console.error('Error:', error.message);
        Alert.alert('Error', error.message);
        router.replace('/login');
      } 
    };

    autenticate();
  }, []);
  
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <ThemedView style={styles.container}>
        <ThemedText type="title">This screen doesn't exist.</ThemedText>
        <Link href={url} style={styles.link}>
          <ThemedText type="link">Go to home screen!</ThemedText>
        </Link>
      </ThemedView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
