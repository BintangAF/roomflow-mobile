import { StyleSheet, Text, View } from 'react-native'
import React, { useEffect } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import  { router } from 'expo-router'

export default function add() {
  // Route to jadwal
  useEffect(() => {
    router.replace('/guru/jadwalGuru');
  }, [])
  
  
  return (
    <SafeAreaView>
      <Text>add</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({})