import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { MaterialIcons, Fontisto, MaterialCommunityIcons } from '@expo/vector-icons'
import { Dropdown } from 'react-native-element-dropdown'

type Option = {
    label: string;
    value: number;
  };

type Props = {
    options: Option[];
    search: boolean;
    searchPlaceholder: string;
    placeholder: string;
    value: number | null;
    onChange: (item: number) => void;
    iconName?: keyof typeof MaterialIcons.glyphMap | keyof typeof Fontisto.glyphMap;
    iconLibrary?: 'MaterialIcons' | 'Fontisto' | 'MaterialCommunityIcons'; // Tambahkan prop untuk menentukan library ikon
  };
  
  export default function ModalDropdown({
    options,
    search = false,
    searchPlaceholder = "Cari ...",
    placeholder,
    value,
    onChange,
    iconName = 'work-outline',
    iconLibrary = 'MaterialIcons', // Default ke MaterialIcons
  }: Props) {
    const renderIcon = () => {
      if (iconLibrary === 'Fontisto') {
        return <Fontisto style={styles.icon} color="black" name={iconName} size={20} />;
      } else if(iconLibrary === 'MaterialCommunityIcons') {
        return <MaterialCommunityIcons style={styles.icon} color="black" name={iconName} size={20} />
      }
      // Default ke MaterialIcons
      return <MaterialIcons style={styles.icon} color="black" name={iconName} size={20} />;
    };
  
    return (
      <Dropdown
        mode="modal"
        style={styles.dropdown}
        fontFamily="Quicksand-Medium"
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        data={options}
        search={search}
        searchPlaceholder={searchPlaceholder}
        labelField="label"
        valueField="value"
        placeholder={placeholder}
        value={value}
        onChange={(item) => onChange(item.value)}
        renderLeftIcon={renderIcon} // Gunakan fungsi renderIcon
      />
    );
  }
    
const styles = StyleSheet.create({
    dropdown: {
        height: 55,
        borderColor: 'gray',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 8,
        // marginBottom: 20,
      },
      icon: {
        marginRight: 10,
      },
      placeholderStyle: {
        fontSize: 16,
      },
      selectedTextStyle: {
        fontSize: 16,
      },
})