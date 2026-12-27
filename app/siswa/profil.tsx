import InputForm from '@/components/InputForm';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { AntDesign, Feather, Ionicons, MaterialCommunityIcons, Octicons } from '@expo/vector-icons';

export default function ProfileScreen () {
  const [userData, setUserData] = useState(null);  
  const [loading, setLoading] = useState(true);
  const [loadingLogout, setLoadingLogout] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  
  useEffect(() => {
    const authenticate = async () => {
      try {        
        // cek status login
        const data = await AsyncStorage.getItem('userData');        
        if (data) {
          const parsedData = JSON.parse(data); // Parse data dari AsyncStorage
          
          if(parsedData.role !== 'siswa') {
            router.replace('/login');
            return;
          } else {          
            setUserData(parsedData);            
          }
        } else {
          throw new Error('Data user tidak ditemukan');
        }
      } catch (error) {
        // console.error('Error:', error.message);
        Alert.alert('Error', error.message);
        router.replace('/login');
      } finally {
        setLoading(false);
      }
    };

    authenticate();
  }, []);
  
  if(loading) {
    return (
      <View style={styles.center}>        
        <ActivityIndicator size={"large"} color={'#007bff'} />        
      </View>
    )
  }
  
  const handleLogout = () => {
    Alert.alert('Logout', 'Apakah Anda yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Logout', onPress: logout },
    ]);
  };

  const logout = async () => {
    try {
      setLoadingLogout(true);      
      await AsyncStorage.removeItem('userData'); // hapus status login      
      await AsyncStorage.removeItem('token'); // hapus token      
      router.replace('/login');                           
    } catch (error) {
      console.error('Logout Gagal: ', error);
    } finally {
      setLoadingLogout(false);
    }
  };

  if(!userData) {
    <View style={styles.center}>
      <Text style={styles.errorText}>Data pengguna tidak ditemukan.</Text>
    </View>
  }
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Profil Saya</Text>
        <View style={styles.profileIconContainer}>
          <FontAwesome6 name="user" size={64} color="#54A2F7" />
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>                           
        <View style={styles.contentHeader}>
          <Text style={styles.contentHeaderText}>Informasi Personal</Text>
        </View>
        
        <View style={styles.sectionContent}>
          <View style={styles.iconContainer}>
            <FontAwesome6 name="user" size={30} color="black" />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.label}>Nama Pengguna</Text>
            <Text style={styles.value}>{userData?.nama}</Text>
          </View>
        </View>

        <View style={styles.sectionContent}>
          <View style={styles.iconContainer}>
            <Octicons name="id-badge" size={30} color="black" />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.label}>Username</Text>
            <Text style={styles.value}>{userData?.username}</Text>
          </View>
        </View>

        <View style={styles.sectionContent}>
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="drama-masks" size={30} color="black" />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.label}>Role Akun</Text>
            <Text style={styles.value}>{userData?.role.charAt(0).toUpperCase() + userData?.role.slice(1)}</Text>
          </View>
        </View>        

        <TouchableOpacity 
          style={[styles.sectionContent, {
            backgroundColor: '#f5f5f5',
            paddingVertical: 10,
            borderRadius: 10,
            // paddingHorizontal: 
          }]} 
          disabled={loadingLogout} 
          onPress={handleLogout}>
          <View style={styles.iconContainer}>
            <Feather name="log-out" size={30} color="black" />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.label}>Log Out</Text>            
          </View>
          <View>
            {/* <Text style={styles.value}>ikon</Text> */}
          </View>
        </TouchableOpacity>
                                         
      </View>

      {/* Logout Button */}
      {/* <TouchableOpacity style={styles.logoutButton} disabled={loadingLogout} onPress={handleLogout}>
        {loadingLogout ? (
          <ActivityIndicator size={"large"} color={'#fff'} /> 
        ) : (
          <Text style={styles.logoutButtonText}>Logout</Text>
        )}
      </TouchableOpacity> */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E9EDF3',
    // backgroundColor: '#FFFFFF',
    paddingTop: 40,
    // paddingBottom: 20,
  },
  center: {
    flex: 1,
    backgroundColor: '#E9EDF3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: { 
    color: '#dc3545', 
    fontSize: 16, 
    marginTop: 20 
  },
  header: {
    // backgroundColor: '#4F91E2',
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',    
    marginBottom: 10,
  },
  headerText: {
    color: 'black',
    fontSize: 27,
    fontFamily: 'Quicksand-Bold',
    marginBottom: 20,
  },
  content: {
    flex: 1,    
    backgroundColor: 'white',
    paddingTop: 10,
    paddingHorizontal: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  }, 
  profileIconContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 999,    
  },
  contentHeader: {
    marginVertical: 7,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentHeaderText: {
    fontSize: 17,
    fontFamily: 'Quicksand-SemiBold',
    color: 'black',
  }, 
  sectionContent: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    marginBottom: 25,
    // backgroundColor: 'red',
  },
  iconContainer: {
    // padding: 5,
    marginRight: 17,
    justifyContent: 'center'
  },
  textContainer: {
    rowGap: 2,
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontFamily: 'Quicksand-Medium',
    color: 'black',
  },
  value: {
    fontSize: 17,
    fontFamily: 'Quicksand-SemiBold',
    color: 'black',
  },
  logoutButton: {
    backgroundColor: '#E74C3C',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
    marginHorizontal: 20,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Quicksand-Bold',
  },
});

