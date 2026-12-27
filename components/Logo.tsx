import { StyleSheet } from "react-native";
import { Image } from "expo-image";

const PlaceholderImage = require('@/assets/images/roomflow-icon.png');

export default function Logo() {
    return <Image source={PlaceholderImage} style={styles.image} />
}

const styles = StyleSheet.create({
    image: {
        width: 270,
        height: 270,
        // borderRadius: 18,
        // borderWidth: 1,
    }
}) 