import ModalDropdown from '@/components/ModalDropdown';
import TukarRuanganList from '@/components/TukarRuanganList';
import { Ionicons, MaterialCommunityIcons, AntDesign } from '@expo/vector-icons';
import { BottomSheetModalProvider, BottomSheetModal, BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import React, { useCallback, } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ActivityIndicator, StyleSheet, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import useTukarRuangan from '@/hooks/useTukarRuangan';
import ErrorDisplay from '@/components/ErrorDisplay';

export default function TukarRuangan() {

  const {
    tukarRuangData,
          error,
          loading,
          searchQuery,
          setSearchQuery,
          isFilterSet,
          setIsFilterSet,
          filteredData,
          isFilterBaru,
          setIsFilterBaru,
          tanggal,
          setTanggal,
          showTanggalPicker,
          setShowTanggalPicker,
          statusOptions,
          selectedStatus,
          setSelectedStatus,
          bottomSheetModalRef,
          handleSheetChanges,
          snapPoints,
          handleOpenBottomSheet,
          handleApplyFilter,
          handleResetFilter,
          fetchTukarRuangData,
          errorType,
          errorMessage,
          connectionError,
          handleRetry,
  } = useTukarRuangan();
  
	// renders
	const renderBackdrop = useCallback(
		(props:any) => (
			<BottomSheetBackdrop
				{...props}
        enableTouchThrough={false}
        pressBehavior={"close"}
				disappearsOnIndex={-1}
				appearsOnIndex={0}
        opacity={0.3}
			/>
  ),[] );
  
  if(loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size={'large'} color={'#007bff'} />
      </View>
    )
  }  

  if(errorType) {
    return (
      <ErrorDisplay type={errorType} message={errorMessage} onRetry={handleRetry} />
    )
  }

  // if(tukarRuangData.length === 0) {
  //   return(
  //     <View style={styles.center}>
  //       <Ionicons name="alert-circle" size={64} color="#999" />
  //       <Text style={styles.emptyText}>Belum ada data tukar ruang</Text>
  //       <TouchableOpacity style={styles.refreshButton} onPress={handleRetry}>
  //         <Text style={styles.refreshText}>Refresh</Text>
  //       </TouchableOpacity>
  //     </View>  
  //   )
  // } 

  return (
    <GestureHandlerRootView>
      <SafeAreaView style={styles.container}>            
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.searchBar}>
            <MaterialCommunityIcons name={"magnify"} size={20} color="#5a5b5e" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari dari nama ruangan"                  
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity 
                style={styles.clearButton}
                onPress={() => setSearchQuery('')}
              >
                <Ionicons name="close" size={16} color="#5a5b5e" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.buttonFilter} onPress={handleOpenBottomSheet}>
            <MaterialCommunityIcons name={isFilterSet ? "filter-check-outline" : "filter-outline"} size={28} color="#5a5b5e" />
          </TouchableOpacity>
        </View>

        {/* Data Tukar Ruangan */}
        <View style={styles.dataListContainer}>
          {filteredData.length > 0 ? (
            <TukarRuanganList tukarRuangData={filteredData} onRefresh={fetchTukarRuangData} />            
          ) : (
            <View style={styles.centerContent}>
              <Ionicons name="alert-circle" size={64} color="#999" />
              <Text style={styles.emptyText}>
                Tidak menemukan data yang dicari
              </Text>
            </View>
          )}
        </View>

         {/* Bottom Sheet Modal */}
        <BottomSheetModalProvider>
          <BottomSheetModal
            ref={bottomSheetModalRef}                                                                        
            onChange={handleSheetChanges}                
            snapPoints={snapPoints}
            enableDynamicSizing={true}
            enableDismissOnClose={true}
            backdropComponent={renderBackdrop}
          >
            <BottomSheetView style={styles.bottomSheetContainer}>                                                              
              <View style={styles.filterHeader}>
                <TouchableOpacity onPress={() => bottomSheetModalRef.current?.close()}>
                  <Ionicons name="close" size={25} color={'black'} />
                </TouchableOpacity>
                <Text style={styles.filterTitle}>Filter</Text>                  
                <TouchableOpacity onPress={handleResetFilter}>
                  <Text style={styles.resetButton}>Reset</Text>
                </TouchableOpacity>
              </View>

              {/* Filter Tanggal */}
               <View style={styles.filterSection}>
                <Text style={styles.filterTitleSection}>Tanggal</Text>                                                                
                <View style={styles.inputContainer}>                  
                  <TouchableOpacity style={[styles.inputText, styles.datePicker]} onPress={() => setShowTanggalPicker(true)}>
                    <Text style={styles.datePickerText} >            
                      {tanggal ? new Date(tanggal).toLocaleDateString('id-ID',  {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'short', 
                        year: 'numeric',
                      }) : 'Pilih Tanggal'}                      
                    </Text>
                    <MaterialCommunityIcons name='calendar-today' size={20} color={'black'}/>
                  </TouchableOpacity>
                  {showTanggalPicker && (
                    <DateTimePicker 
                      value={tanggal || new Date()}
                      mode='date'
                      display='default'
                      onChange={(event, selectedDate) => {
                        setShowTanggalPicker(false);
                        if(selectedDate) setTanggal(selectedDate);              
                      }}
                    />
                  )}
                </View>                                              
              </View>

              {/* <View style={styles.filterSection}>
                <Text style={styles.filterTitleSection}>Waktu</Text>                  
                  <View style={styles.radioButtonContainer}>
                    <TouchableOpacity 
                      style={[styles.radioButton, isFilterBaru && styles.radioButtonActive]}
                      onPress={() => setIsFilterBaru(true)}
                    >
                      <Text style={[styles.radioText, isFilterBaru && styles.radioTextActive]}>Baru</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.radioButton, isFilterBaru === false  && styles.radioButtonActive]}
                      onPress={() => setIsFilterBaru(false)}
                    >
                      <Text style={[styles.radioText, isFilterBaru === false && styles.radioTextActive]}>Lama</Text>
                    </TouchableOpacity>
                  </View>
              </View>
                          */}              

              {/* Pilih Status */}
              <View style={styles.filterSection}>
                <Text style={styles.filterTitleSection}>Status</Text>
                <ModalDropdown 
                  options={statusOptions} 
                  placeholder={"Pilih Status"} 
                  value={selectedStatus} 
                  onChange={(value) => setSelectedStatus(value)}   
                  iconLibrary="MaterialCommunityIcons"
                  iconName="dots-horizontal-circle-outline"                   
                />                
              </View>
                                                         
              <View style={styles.filterButtons}>
                {/* <TouchableOpacity style={[styles.submitFilter, {backgroundColor: '#fff', borderWidth: 1,borderColor: 'black'}]} onPress={handleResetFilter}>
                  <Text style={[styles.submitFilterText, {color: 'black'}]}>Reset</Text>
                </TouchableOpacity> */}
                <TouchableOpacity style={styles.submitFilter} onPress={handleApplyFilter}>
                  <Text style={styles.submitFilterText}>Terapkan</Text>
                </TouchableOpacity>                
              </View>
                                                         
            </BottomSheetView>            
          </BottomSheetModal>
        </BottomSheetModalProvider>  
        
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#f5f5f5',
    backgroundColor: '#E9EDF3',
    paddingHorizontal: 5,
    paddingTop: 60,
  },  
  header: {
    paddingVertical: 8,
    marginHorizontal: 10,
    flexDirection: 'row',      
    justifyContent: 'space-between',
    alignItems: 'center',
    // backgroundColor: 'red',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: "#fff",
    borderRadius: 8,      
    height: 40,      
    paddingHorizontal: 12,
    marginRight: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchInput: {
    flex: 1,
    height: '100%', // Take full height of parent
    marginLeft: 8,
    marginRight: 8,
    fontSize: 15,
    fontFamily: 'Quicksand-Regular',
    padding: 0,
  },
  searchIcon: {
    padding: 2,
  },
  clearButton: {
    height: 24, // Explicit height for clear button
    width: 24, // Explicit width for clear button
    borderRadius: 12, // Half of height/width for perfect circle      
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonFilter: {
    height: 40, // Set explicit height
    width: 40, // Set explicit width for square button
    alignItems: 'flex-end',
    justifyContent: 'center', // Center the icon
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
    elevation: 4,
    // backgroundColor: 'blue',
  },
  dataListContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden'
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white'
  },    
  bottomSheetContainer: {
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 20,           
  },    
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  filterTitle: { 
    textAlign: 'center',
    fontSize: 23, 
    fontFamily: "Quicksand-Bold", 
    marginBottom: 10 
  },
  filterCloseButton: {
    padding: 5,
  },
  resetButton: {
    color: 'red',
    fontSize: 16,
    fontFamily: "Quicksand-SemiBold", 
  },
  filterSection: {
    marginBottom: 15,
  },
  filterTitleSection: {      
    marginBottom: 10,
    fontSize: 18, 
    fontFamily: "Quicksand-Bold", 
  },
  inputContainer: {
    flexDirection: 'column',
    // marginVertical: 10,
  },  
  inputText: {
    // height: 50,
    fontSize: 17,
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 10,   
   },
  datePicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    alignItems: 'center',
  },
  datePickerText: {
    fontSize: 17,
    fontFamily: 'Quicksand-Medium',
  },
  radioButtonContainer: { 
    flexDirection: 'row',
    // justifyContent: 'space-between',
    justifyContent: 'center',
    // paddingHorizontal: 15,
    columnGap: 10,
    // marginBottom: 10, 
  },
  radioButton: { 
    flexShrink: 1,
    width: '100%',
    padding: 8, 
    borderWidth: 1, 
    borderColor: 'gray', 
    borderRadius: 8, 
    justifyContent: 'center',
    alignItems: 'center',
    // marginRight: 10 
  },
  radioButtonActive: { 
    backgroundColor: '#54A2F7', 
    borderColor: '#54A2F7' 
  },
  radioText: { 
    fontSize: 16,
    color: 'black',
    fontFamily: 'Quicksand-SemiBold', 
  },
  radioTextActive: { 
    color: 'white' 
  },        
  filterButtons: {
    flexDirection: 'row',
    justifyContent: 'center',    
    paddingVertical: 20,
    columnGap: 10.
  },
  submitFilter: {
    flexShrink: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 10,     
  },
  submitFilterText: {
    color: '#fff',
    fontFamily: 'Quicksand-Bold',
    fontSize: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: { 
    justifyContent: 'center',
    alignItems: 'center',
    color: 'red', 
    fontSize: 16 
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  noConnectionText: {
    marginTop: 5,
    fontSize: 16,
    color: "gray",
    fontFamily: 'Quicksand-SemiBold',
  },
  refreshButton: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#2196F3',
    borderRadius: 999,
  },
  refreshText: {
    color: '#fff',
    fontFamily: 'Quicksand-Bold',
    fontSize: 16,
  },
});
