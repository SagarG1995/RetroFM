import { View, Text, Modal, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import FastImage from '@d11/react-native-fast-image'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import moment from 'moment'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useNavigation } from '@react-navigation/native'
import { shouldShowAds } from '../../helpers/ads'
import { useTranslation } from 'react-i18next'

const { height, width } = Dimensions.get("screen")

const SubscriptionModal = () => {

    const { t } = useTranslation()
    const navigation = useNavigation<any>()
    const { user_subscribed } = useSelector((state: any) => state?.adsauth)
    const userData = useSelector((state: any) => state.userauth)
    const [visible, setVisible] = useState(false)
    const _timer = useRef<NodeJS.Timeout | null>(null)
    // console.log(userData);
    
    const datetoday = moment(new Date()).format("DD-MM-yyyy")

    useEffect(() => {
        // console.log("user_subscribed ", user_subscribed);        
        // if (user_subscribed === false) {
        _populateModal()
        // }
        return () => {
            if (_timer.current) {
                clearTimeout(_timer.current);
            }
        }
    }, [])

    const _populateModal = async () => {
        const storedDate = await AsyncStorage.getItem("storedDate")
        console.log('storedDate  ', storedDate);
        console.log('datetoday  ', datetoday);

        if (storedDate !== null) {
            if (storedDate !== datetoday) {
                await AsyncStorage.setItem('storedDate', datetoday)
                _timer.current = setTimeout(() => {
                    setVisible(true)
                }, 10000);
            }
        }

        if (storedDate === null) {
            await AsyncStorage.setItem('storedDate', datetoday)
            _timer.current = setTimeout(() => {
                setVisible(true)
            }, 10000);
        }
    }

    const onPressSubScribeBtn = async () => {
        setVisible(false)
        navigation.navigate('PaymentMethod');
    }

    // if(user_subscribed === true){
    //     return null
    // }
    // console.log(userData?.payment_audio_image);
    
    if (userData?.payment_audio_image === null || userData?.payment_audio_image === undefined || userData?.payment_audio_image === "") {
        return null
    }
    return (
        <Modal
            transparent
            visible={visible}
        >
            <View style={styles.container}>
                <View style={styles.content}>
                    {
                        <TouchableOpacity style={styles.closeBtn} onPress={() => setVisible(false)}>
                            <MaterialCommunityIcons name='close-circle' size={40} color={"#fff"} />
                        </TouchableOpacity>
                    }
                    <Image
                        source={{
                            uri: userData?.payment_audio_image
                        }}
                        resizeMode='stretch'
                        style={styles.image}
                    />
                    {/* <FastImage
                        source={{
                            uri: userData?.payment_audio_image,
                            priority: FastImage.priority.high
                        }}
                        resizeMode='stretch'
                        style={styles.image}
                    /> */}
                    <TouchableOpacity style={styles.btn} onPress={onPressSubScribeBtn}>
                        <Text style={styles.btnTxt}>{t("subscription_modal_button")}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    )
}

export default SubscriptionModal

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center'
    },
    content: {
        paddingVertical: 20,
        marginHorizontal: 30,
        borderRadius: 10,
        alignItems: 'center'
    },
    image: {
        width: '90%',
        height: height / 2,
        borderRadius: 12,

    },
    closeBtn: {
        position: 'absolute',
        right: 0,
        top: -15,
        zIndex: 999,
        padding: 10
    },
    btn: {
        width: '80%',
        height: 53,
        backgroundColor: '#FF0000',
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30
    },
    btnTxt: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600'
    },
})