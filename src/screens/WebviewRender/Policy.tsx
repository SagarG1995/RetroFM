import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import HomeHeader from '../../components/HomeHeader'
import WebView from 'react-native-webview'
import { useRoute } from '@react-navigation/native'

const Policy = () => {
    const param = useRoute<any>()?.params

    if (!param?.url) return null

    return (
        <View style={styles.container}>
            <HomeHeader showBack />
            <WebView
                source={{
                    uri: param?.url
                }}
            />
        </View>
    )
}

export default Policy

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000'
    }
})