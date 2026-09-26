import { View, Text, ImageBackground, StyleSheet, TouchableOpacity, Image } from 'react-native'
import React from 'react'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import { useTranslation } from 'react-i18next'
import { useNavigation } from '@react-navigation/native'
import { shouldShowAds } from '../../helpers/ads'

const NoNetwork = () => {

    const { t } = useTranslation()
    const navigation = useNavigation<any>()

    return (
        <View style={styles.container}>
            <View style={styles.content}>              
                <Image source={require("../../../assets/icons/app-logo.png")} style={{width: 150, height: 150, alignSelf: 'center'}} />
                <View style={{flex: 0.5,justifyContent: 'center', alignItems: 'center'}}>
                <Text style={styles.heading2} numberOfLines={2} adjustsFontSizeToFit>{t("no_network_heading2")}</Text>
                {
                    shouldShowAds() === false &&
                    <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate("Downloads")} >
                        <Text style={styles.btnTxt}>{t("no_network_button2")}</Text>
                    </TouchableOpacity>
                }
                {
                    shouldShowAds() === true &&
                    <TouchableOpacity style={styles.btn} >
                        <Text style={styles.btnTxt}>{t("no_network_button1")}</Text>
                    </TouchableOpacity>
                }
                </View>
            </View>
        </View>
    )
}

export default NoNetwork

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    content: {
        flex: 1,
        paddingTop: 100
    },
    heading1: {
        fontSize: 25,
        color: '#fff',
        marginTop: 10
    },
    heading2: {
        fontSize: 20,
        color: '#fff',
        marginTop: 10,
        textAlign: 'center',
        lineHeight: 28,
        width: "70%"
    },
    btn: {
        backgroundColor: 'red',
        width: '80%',
        paddingVertical: 15,
        borderRadius: 25,
        marginTop: 45
    },
    btnTxt: {
        fontSize: 16,
        color: '#fff',
        textAlign: 'center'
    }
})