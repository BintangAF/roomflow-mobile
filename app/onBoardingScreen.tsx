import { Dimensions, StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import Onboarding from "react-native-onboarding-swiper";
import { router } from "expo-router";
import { Image } from 'expo-image';
import AsyncStorage from "@react-native-async-storage/async-storage";

const {width, height} = Dimensions.get('window');

const pictureSlide1 = require('@/assets/images/slide-1.png');
const pictureSlide2 = require('@/assets/images/slide-2b.svg');
const pictureSlide3 = require('@/assets/images/slide-3.png');
 
export default function index() {

    useEffect(() => {
      checkIfAlreadeyOnboarded();
    }, [])
    
    const checkIfAlreadeyOnboarded = async () => {
        let onBoarded = await AsyncStorage.getItem('onBoarded');

        if(onBoarded) {
            router.replace('/login'); // ke screen login
        } 
    }
    
    const handleDone = async () => {                
        await AsyncStorage.setItem('onBoarded', 'true');
        router.replace('/login'); // ke screen login
    }
    
  return (
    <View style={styles.container}>
        <Onboarding                
            titleStyles={{fontFamily: 'Quicksand-Bold', fontSize: 22}}
            subTitleStyles={{fontFamily: 'Quicksand-Medium', fontSize: 16}}
            onSkip={handleDone}
            onDone={handleDone}
            containerStyles={{paddingHorizontal: 15}}
            bottomBarColor="#aed0f5"
            pages={[
                {
                    backgroundColor: '#fff',
                    image: (
                        <View style={styles.imageContainer}>
                            <Image
                                style={styles.image}
                                source={pictureSlide1}
                                contentFit="contain"                                                                                             
                            />
                        </View>
                    ),
                    title: 'Cek Jadwal dengan Mudah',
                    subtitle: 'Cek dan atur jadwal ruangan sekolahmu di mana saja, kapan saja. Tidak perlu repot lagi!',                    
                },
                {
                    backgroundColor: '#fff',
                    image: (
                        <View style={styles.imageContainer}>
                        <Image
                            style={styles.image}
                            source={pictureSlide2}
                            contentFit="contain"   
                        />
                    </View>
                    ),
                    title: 'Pengingat yang Tepat Waktu',
                    subtitle: 'Dapatkan notifikasi jadwal ruangan dan pengingat penting agar tidak ada yang terlewat.',
                },
                
                {
                    backgroundColor: '#fff',
                    image: (
                        <View style={styles.imageContainer}>
                            <Image
                                style={styles.image}
                                source={pictureSlide3}
                                contentFit="contain"   
                            />
                        </View>
                    ),
                    title: 'Semua Terorganisir',
                    subtitle: 'RoomFlow membantu sekolahmu lebih teratur dan efisien dalam mengelola ruangan.',
                },                
            
            ]}
        />
    </View>
  )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    imageContainer: {
        width: width*0.9,
        height: width,
    },
    image: {
        width: '100%',
        height: '100%',        
    }
})