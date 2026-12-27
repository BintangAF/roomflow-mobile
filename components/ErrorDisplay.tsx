import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AntDesign } from '@expo/vector-icons';

// Komponen Error Message
export default function ErrorDisplay ({ type, message, onRetry }) {
    return (
      <View style={styles.errorContainer}>
        {type === 'connection' && <AntDesign name="disconnect" size={64} color="#777" />}
        {type === 'server' && <AntDesign name="warning" size={64} color="#777" />}
        {type === 'validation' && <AntDesign name="exclamationcircle" size={64} color="#777" />}
        {type === 'system' && <AntDesign name="warning" size={64} color="#777" />}
        {type === 'noData' && <AntDesign name="exclamationcircle" size={64} color="#777" />}
        {/* {type === 'server' && <AntDesign name="warning" size={64} color="#ff6b6b" />} */}
        {/* {type === 'validation' && <AntDesign name="exclamationcircle" size={64} color="#ffd93d" />} */}
        
        <Text style={styles.errorMessage}>{message}</Text>
        
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryText}>{type === 'noData' ? 'Refresh' : 'Coba Lagi'}</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  // Tambahan styles
  const styles = StyleSheet.create({    
    errorContainer: {
        flex: 1,                
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.25,
        elevation: 5,
    },
    errorMessage: {
        marginVertical: 16,
        textAlign: 'center',
        fontSize: 17,
        fontFamily: 'Quicksand-Medium',
        color: '#333'
    },
    refreshButton: {
        marginTop: 16,
        paddingVertical: 8,
        paddingHorizontal: 15,
        backgroundColor: '#2196F3',
        borderRadius: 999,
      },
    retryButton: {
        backgroundColor: '#2196F3',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 999
    },
    retryText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Quicksand-Bold'
    }
  });
  