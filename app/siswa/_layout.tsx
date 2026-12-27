// app/_layout.tsx
import { router, Stack, Tabs } from 'expo-router';
import { View, TouchableOpacity, StyleSheet, Text, Alert } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TabLayout() {
  const handleNotifPress = () => {
    router.push('/notifikasi');    
  }; 
  
  const handleLoginPress = async () => {
      try {          
          await AsyncStorage.removeItem('userData'); // hapus status login                
          router.replace('/login');                           
      } catch (error) {
          Alert.alert('Logout Gagal!', "Silahkan coba lagi nanti");
          console.error('Logout Gagal: ', error);
      } 
  };     
  
  return (
    <SafeAreaProvider>
      <Tabs      
        screenOptions={{                  
          headerShown: true,
          headerTransparent: true,        
          headerTitleStyle: {
            fontFamily: 'Quicksand-Bold',
            color: 'black',
          },
          headerTintColor: '#fff',
          headerRight: () => (
            <TouchableOpacity onPress={handleNotifPress} style={styles.bellIcons}>
              <MaterialCommunityIcons name='bell-outline' size={25} color={'#5a5b5e'} />
            </TouchableOpacity>
          ),
          tabBarActiveTintColor: '#54A2F7',
          tabBarInactiveTintColor: '#8e9cab',                      
          tabBarLabelStyle: {
            fontFamily: 'Quicksand-Bold',
          },                      
          tabBarStyle: {
            backgroundColor: '#ffffff',            
            // borderTopRightRadius: 20,
            // borderTopLeftRadius: 20,
          },          
          tabBarHideOnKeyboard: true,                    
        }}>
        <Tabs.Screen
          name="jadwalSiswa"
          options={{           
            title: 'Jadwal',
            headerTitle: 'Jadwal Ruangan',
            tabBarIcon: ({ focused, color }) => (
              <Ionicons 
                name={focused ? 'calendar' : 'calendar-outline'} 
                size={24} 
                color={color} 
              />
            ),
          }}
        />      
        <Tabs.Screen
          name="profil"
          options={{
            title: 'Profil',
            headerTitle: '',
            headerTitleAlign: 'center',
            headerRight: () => null,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons 
                name={focused ? 'person' : 'person-outline'} 
                size={24} 
                color={color} 
              />
            ),
          }}
        />
      </Tabs>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({  
  bellIcons: {
    marginRight: 15, 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    padding: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  loginButton: {
    // marginRight: 15, 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    paddingVertical: 5,
    paddingHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  loginText: {
    fontSize: 16,
    fontFamily: 'Quicksand-SemiBold',
    color: 'black',
  },    
});
