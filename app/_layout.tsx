import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import 'expo-dev-client';


import { useColorScheme } from '@/hooks/useColorScheme';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fonstLoaded, error] = useFonts({
    'Quicksand-Bold': require('@/assets/fonts/Quicksand-Bold.ttf'),
    'Quicksand-Light': require('@/assets/fonts/Quicksand-Light.ttf'),
    'Quicksand-Medium': require('@/assets/fonts/Quicksand-Medium.ttf'),
    'Quicksand-Regular': require('@/assets/fonts/Quicksand-Regular.ttf'),
    'Quicksand-SemiBold': require('@/assets/fonts/Quicksand-SemiBold.ttf'),  
  });

  useEffect(() => {
    if(error) throw error;
    if(fonstLoaded) SplashScreen.hideAsync();
  }, [fonstLoaded, error]);
  
  if(!fonstLoaded) return null;
  
  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack          
          screenOptions={{            
            animation: 'fade_from_bottom',                        
          }}          
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />                                        
          <Stack.Screen name="onBoardingScreen" options={{ headerShown: false }} />                                        
          <Stack.Screen name="guru" options={{ headerShown: false }} />          
          <Stack.Screen name="siswa" options={{ headerShown: false }} />          
          <Stack.Screen name="+not-found" />        
          <Stack.Screen name="login" options={{ headerShown: false }} />                                        
          <Stack.Screen           
            name="notifikasi" 
            options={{ 
              // headerShown: false,              
              headerTitle: 'Notifikasi',
              headerTitleAlign: 'center',
              headerTitleStyle: {
                fontFamily: 'Quicksand-SemiBold',
              }
            }} />                
          <Stack.Screen name="detailJadwal" options={{ headerShown: false }} />
          <Stack.Screen name="detailBooking" options={{ headerShown: false }} />
          <Stack.Screen name="detailTukarRuangan" options={{ headerShown: false }} />
          <Stack.Screen name="tambahData" options={{ headerShown: false }} />
        </Stack>      
        <StatusBar style="dark" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}