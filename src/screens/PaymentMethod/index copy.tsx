import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import FastImage from '@d11/react-native-fast-image'
import Header from '../../components/Header/header'
import FooterTab from '../../components/FooterTab'
import UpdateModal from '../../components/UpdateModal'
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'
import PlanScreen from '../Plan'
import GoogleSubscriptionPlan from '../GoogleSubscriptionPlan'
import { getPlanData } from '../../Util'
import SubscribeDetails from '../../components/SubscribeDetails'
import LoaderComponent from '../../components/Loader'
import { logCustomEvent } from '../../helpers/analyticsHelper'
import { useTranslation } from 'react-i18next'
import HomeHeader from '../../components/HomeHeader'
import ThankyouModal from '../../components/ThankyouModal'

const PaymentMethod = ({
    navigation
}: any) => {

    const { t } = useTranslation()
    const [selectedMode, setSelectedMode] = useState(0)
    const [loader, setLoader] = useState(false)
    const [phonePeEnabled, setPhonepeEnabled] = useState(false)
    const [paymentMessage, setPaymentMessage] = useState("")
    const [phonePePlans, setPhonePePlans] = useState([])
    const [isUserSubscribed, setIsUserSubscribed] = useState(false)
    const [subscriptionDetails, setSubscriptionDetails] = useState(null)


    const _onProceed = (method: string) => {
        if (method === 'phonepe') {
            setSelectedMode(0)
        }
        if (method === 'googleplaypay') {
            setSelectedMode(1)
        }
    }

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            getPhonePePlans()
            logCustomEvent("VISIT_SUBSCRIPTION_PAGE", {
                time: new Date().toString()
            })
        });
        return unsubscribe;
    }, [navigation])

    const getPhonePePlans = async () => {
        setLoader(true)

        let body = {
            payment_gateway: 1 // for phone pe
        };

        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
            frmdata.append(key, value);
        }

        const response: any = await getPlanData(frmdata);
        setLoader(false)

        if (response?.data?.status === true) {
            setPhonepeEnabled(response?.data?.paymentEnabled)
            setSelectedMode(response?.data?.paymentEnabled ? 0 : 1)
            if (response?.data?.paymentEnabled === true) {

                setPhonePePlans(response?.data?.details)
                if (response?.data?.subscriptionStatus === true) {
                    setIsUserSubscribed(true)
                    setSubscriptionDetails(response?.data?.subscriptionDetails)
                } else {
                    setIsUserSubscribed(false)
                    setSubscriptionDetails(null)
                }
            } else {
                // Alert.alert("Oops!", response?.data?.paymentMessage)
                setPaymentMessage(response?.data?.paymentMessage)
            }
        }
    }


    return (
        <View style={styles.container}>
            {/* <Header backEvent={true} onBackPress={() => navigation.goBack()} /> */}
            <HomeHeader showBack />
            {
                (isUserSubscribed === false) &&
                <>
                    <Text style={styles.heading}>{t("paypage_heading")}</Text>
                    <View style={styles.menuContainer}>
                        {
                            phonePeEnabled === true &&
                            <TouchableOpacity style={[styles.plancard, selectedMode === 0 && styles.activeCard]} onPress={() => _onProceed('phonepe')}>
                                <View style={styles.logoContainer}>
                                    <FastImage source={require("../../../assets/images/phonepay.png")} resizeMode='contain' style={styles.cardlogo} />
                                </View>
                                <Text style={[styles.cardtxt, selectedMode === 0 && styles.activeCardText]}>PhonePe</Text>
                            </TouchableOpacity>
                        }
                        <TouchableOpacity style={[styles.plancard, selectedMode === 1 && styles.activeCard]} onPress={() => _onProceed('googleplaypay')}>
                            <View style={styles.logoContainer}>
                                <FastImage source={require("../../../assets/images/google-play.png")} resizeMode='contain' style={styles.cardlogo} />
                            </View>
                            <Text style={[styles.cardtxt, selectedMode === 1 && styles.activeCardText]}>Google Play</Text>
                        </TouchableOpacity>
                    </View>
                </>
            }
            <View style={{ flex: 1 }}>
                {
                    (isUserSubscribed === false) &&
                    <View style={{ flex: 1, paddingTop: 20 }}>
                        {
                            (selectedMode == 0 && phonePeEnabled === true) ?
                                <PlanScreen plans={phonePePlans} />
                                :
                                <GoogleSubscriptionPlan />
                        }
                    </View>
                }                
                {
                    isUserSubscribed === true &&
                    <SubscribeDetails
                        data={subscriptionDetails}
                    />
                }
            </View>
            {/* {
                phonePeEnabled === false &&
                <Text style={[styles.heading, { marginTop: '50%', textTransform: 'capitalize' }]}>{paymentMessage}</Text>
            } */}

            <UpdateModal />
            {
                loader &&
                <LoaderComponent />
            }
            <FooterTab />
        </View>
    )
}

export default PaymentMethod

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#080808"
    },
    menuContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        marginTop: 20
    },
    heading: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 10
    },
    cardlogo: {
        width: 20,
        height: 20
    },
    plancard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 15,
        justifyContent: 'center'
    },
    logoContainer: {
        width: 40,
        height: 30,
        borderRadius: 10,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center'
    },
    cardtxt: {
        fontSize: 15,
        color: '#fff',
        textAlign: 'center',
        marginLeft: 10
    },

    activeCard: {
        backgroundColor: '#f96b6b',
        borderColor: 'red',
        borderWidth: 1,
        borderRadius: 10
    },
    activeCardText: {
        fontWeight: 'bold'
    }
})