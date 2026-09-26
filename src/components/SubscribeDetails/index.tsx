import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import FastImage from '@d11/react-native-fast-image'
import { useTranslation } from 'react-i18next'

const SubscribeDetails = ({
    data = null
}: any) => {
    const {t} = useTranslation()

    return (
        <View style={styles.container}>
            <FastImage
                source={require("../../../assets/images/logo.png")}
                resizeMode='contain'
                style={styles.logo}
            />
            <View>
                <FastImage
                    source={require("../../../assets/images/speark.png")}
                    resizeMode='contain'
                    style={styles.speark}                    
                />
                <Text style={styles.amount}>{data?.amount ?? 0}</Text>
                <Text style={styles.period}>For {data?.duration} days</Text>
                <Text style={styles.purchseDate}>{t("subscription_details_modal_text1")}: {data?.payment_date}</Text>
                <Text style={styles.features}>{data?.descriptions}</Text>
            </View>

            <View style={[styles.tableRow, {marginTop: 10}]}>
                <Text style={styles.label}>{t("subscription_details_modal_text2")}:</Text>
                <Text style={styles.value}>{data?.gateway}</Text>
            </View>
            <View style={[styles.tableRow]}>
                <Text style={styles.label}>{t("subscription_details_modal_text3")}:</Text>
                <Text style={styles.value}>{data?.transaction_id}</Text>
            </View>
            <View style={[styles.tableRow]}>
                <Text style={styles.label}>{t("subscription_details_modal_text4")}</Text>
                <Text style={styles.value}>{data?.subscription_end}</Text>
            </View>

        </View>
    )
}

export default SubscribeDetails

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#191919',
        paddingVertical: 20,
        marginHorizontal: 20,
        paddingHorizontal: 20,
        borderRadius: 20,
        marginTop: 20,
        // position: 'absolute',
        // width: '100%'
    },
    logo: {
        width: 100,
        height: 100,
        alignSelf: 'center'
    },
    speark: {
        width: '100%',
        height: 100,
        alignSelf: 'center'
    },
    amount: {
        fontSize: 35,
        color: '#fff',
        textAlign: 'center',
        fontWeight: 'bold',
        top: -40
    },
    period: {
        fontSize: 15,
        color: '#706F6F',
        textAlign: 'center',
        top: -30
    },
    purchseDate: {
        fontSize: 15,
        color: '#fff',
        textAlign: 'center',
        top: -20
    },
    features: {
        fontSize: 15,
        color: '#706F6F',
        textAlign: 'center',
        top: -10
    },
    tableRow:{
        flexDirection: 'row',
        alignItems:'center',   
        borderBottomColor: '#262626',
        borderBottomWidth: 1,
        paddingVertical: 12
    },
    label:{
        flex: 0.6,
        fontSize: 15,
        color: '#706F6F',
        fontWeight: '100'
    },
    value:{
        flex: 0.4,
        fontSize: 15,
        color: '#fff',
        fontWeight: '500'
    }
})