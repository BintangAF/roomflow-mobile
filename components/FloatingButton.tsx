import { Alert, Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useState } from 'react'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { router, useRouter } from 'expo-router';

export default function FloatingButton() {
    const router = useRouter();

    const [icon_1] = useState(new Animated.Value(5));
    const [icon_2] = useState(new Animated.Value(5));

    const [pop, setPop] = useState(false);

    const popIn = () => {
        setPop(true);
        Animated.timing(icon_1, {
            toValue: 65,
            duration: 350,
            useNativeDriver: false,
        }).start();        
        Animated.timing(icon_2, {
            toValue: 65,
            duration: 350,
            useNativeDriver: false,
        }).start();        
        
    };

    const popOut = () => {
        setPop(false);
        Animated.timing(icon_1, {
            toValue: 5,
            duration: 350,
            useNativeDriver: false,
        }).start();

        Animated.timing(icon_2, {
            toValue: 5,            
            duration: 350,
            useNativeDriver: false,
        }).start();
    }

    const handleClickTukarRuangan = () => {
        router.push('/tambahData/tambahTukarRuangan');
        popOut();
    }

    const handleClickBooking = () => {
        router.push('/tambahData/tambahBooking');
        popOut();
    }

  return (
    <View style={styles.container}>
        <Animated.View style={[styles.circle, { bottom: icon_1, left: icon_1 }]} >
            <TouchableOpacity                 
                onPress={handleClickTukarRuangan}
            >
                <MaterialCommunityIcons name='home-plus' size={35} color={'#fff'} />
            </TouchableOpacity>
        </Animated.View>
        <Animated.View style={[styles.circle, { bottom: icon_2, right: icon_2 }]} >
            <TouchableOpacity                 
                onPress={handleClickBooking}
            >
                <MaterialCommunityIcons name='book-plus' size={35} color={'#fff'} />
            </TouchableOpacity>
        </Animated.View>
        <TouchableOpacity                 
            style={[styles.circle, styles.triggerButton]}
            onPress={() => pop === false ? popIn() : popOut()}
        >
            <MaterialCommunityIcons name={pop ? 'close' : 'plus'} size={35} color={'#fff'} />
        </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
    container: {
        // position: 'absolute',
        // left: 'auto',
        // right: 'auto',
        height: 70,
        width: 70,
        bottom: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    triggerButton: {
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    circle: {
        backgroundColor: '#54A2F7',        
        position: 'absolute',              
        height: 60,
        width: 60,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
})