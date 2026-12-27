// app/_layout.tsx
import { router, Tabs } from 'expo-router';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FloatingButton from '@/components/FloatingButton';

export default function TabLayout() {
  const handleNotifPress = () => {
      router.push('/notifikasi');
      // Anda juga bisa menggunakan router dari `expo-router` untuk navigasi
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
          name="jadwalGuru"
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
          name="booking"
          options={{
            title: 'Booking',
            headerTitle: 'Booking Saya',
            tabBarIcon: ({ focused, color }) => (
              <Ionicons 
                name={focused ? 'book' : 'book-outline'} 
                size={24} 
                color={color} 
              />
            ),
          }}
        />
        <Tabs.Screen
          name="add"
          options={{                      
            title: '',          
            tabBarIcon: () => <FloatingButton />,
            headerShown: false,
            // tabBarButton: (props) => (
            //   <View {...props} style={{opacity: 1}}>
            //     <FloatingButton />
            //   </View>
            // ),
            href: '/guru/jadwalGuru' // This prevents the tab from being clickable
          }}
        />
        <Tabs.Screen
          name="tukarRuangan"
          options={{
            title: 'Tukar Ruangan',
            tabBarIcon: ({ focused, color }) => (
              <MaterialCommunityIcons 
                name={focused ? 'home-switch' : 'home-switch-outline'} 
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
  
});
