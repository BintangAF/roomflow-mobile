import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  
  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack
           screenOptions={
            {
              headerStyle: {
                backgroundColor: colorScheme === 'dark' ? '#121212' : '#fff',                                
                
              },
              headerTitleStyle: {
                fontFamily: 'Quicksand-SemiBold',
              },
              headerTintColor: colorScheme === 'dark' ? '#fff' : '#000',
              headerTitleAlign: 'center',   
            }
          }
        >          
          <Stack.Screen name="tambahBooking" options={{ title: 'Booking Baru' }} />
          <Stack.Screen name="tambahTukarRuangan" options={{ title: 'Tukar Ruangan Baru' }} />
        </Stack>      
        <StatusBar style="dark" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}