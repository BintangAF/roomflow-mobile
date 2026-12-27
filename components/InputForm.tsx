import { StyleSheet, TextInput, TouchableOpacity, View, Text } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';

type Props = {
    title: string,
    placeholder: string,
    value: string,
    onChangeText: (text:string) => void,
    editable: boolean,    
    
}

export default function InputForm({title, placeholder = '', value, onChangeText, editable = true}: Props) {
    const [showPassword, setShowPassword] = useState(false);        
    
    return (
        <View style={styles.inputContainer}>  
            <Text style={styles.label}>{title === 'password' ? 'Password' : 'Username'}</Text>
            <View style={[title === 'password' && styles.inputFieldPassword]}>
                <TextInput 
                    placeholder={placeholder} 
                    style={styles.inputField} 
                    placeholderTextColor='gray' 
                    secureTextEntry={title === 'password' && !showPassword ? true : false}
                    value={value}
                    onChangeText={onChangeText}
                    editable={editable}                    
                    autoCapitalize={title === 'password' ? 'none' : 'sentences'}
                />
                {title === 'password' && value ? (
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <Feather name={showPassword ? "eye-off" : "eye"} size={23} />
                    </TouchableOpacity>
                ) : null}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({        
    inputContainer: {
        width: '100%',
        flexDirection: 'column',
        justifyContent: 'center',        
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        borderColor: 'black',
        marginBottom: 15,
        paddingVertical: 15,    
        paddingHorizontal: 20,    
    },
    label: {
        fontSize: 15,
        fontFamily: 'Quicksand-SemiBold',
        color: '#888',
        // backgroundColor: 'yellow'
    },
    inputField: {        
        flexShrink: 1,
        width: '100%',
        fontSize: 17,
        fontFamily: 'Quicksand-SemiBold',        
        // backgroundColor: 'red',
        paddingHorizontal: 0,
        // paddingVertical: 0,
        paddingTop: 5,
    },
    inputFieldPassword: {
        // width: '90%',
        flexDirection: 'row',
        alignItems: 'center',
        
    },
    
})