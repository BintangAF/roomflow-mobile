import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { SafeAreaProvider } from 'react-native-safe-area-context';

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
            }
          }
        >                   
          <Stack.Screen name="index" options={{ 
            title: 'Detail Jadwal',
            headerTitleAlign: 'center',                   
          }} />          
        </Stack>      
        <StatusBar style="dark" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}