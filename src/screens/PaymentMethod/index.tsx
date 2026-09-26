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
    const [selectedMode, setSelectedMode] = useState<any | string>('')
    const [loader, setLoader] = useState(false)
    const [isUserSubscribed, setIsUserSubscribed] = useState(false)
    const [subscriptionDetails, setSubscriptionDetails] = useState(null)

    const [methods, setMethods] = useState<any>([])



    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            _getMethods()
            logCustomEvent("VISIT_SUBSCRIPTION_PAGE", {
                time: new Date().toString()
            })
        });
        return unsubscribe;
    }, [navigation])

    const _getMethods = async () => {
        setLoader(true)
        getPlanData().then((res: any) => {
            // console.log(res?.data);
            if (res?.data?.status) {
                if (res?.data?.subscriptionStatus === true) {
                    setIsUserSubscribed(true)
                    setSubscriptionDetails(res?.data?.subscriptionDetails)
                } else {
                    setIsUserSubscribed(false)
                    setSubscriptionDetails(null)
                    setMethods(res?.data?.paymentGatewayDetails)
                    console.log(res?.data?.paymentGatewayDetails);
                    
                    setSelectedMode(res?.data?.paymentGatewayDetails[0]?.name)
                }
            }
        }).catch(err => {
            setMethods([])
        }).finally(() => setLoader(false))
    }


    const _onProceed = (method: string) => {
        setSelectedMode(method)
    }

    return (
        <View style={styles.container}>
            <HomeHeader showBack />
            {
                (isUserSubscribed === false) &&
                <>
                    <Text style={styles.heading}>{t("paypage_heading")}</Text>
                    <View style={styles.menuContainer}>
                        {
                            methods?.map((item: any, index: number) =>
                                <TouchableOpacity style={[styles.plancard, selectedMode === item?.name && styles.activeCard]} onPress={() => _onProceed(item?.name)} key={item?.id + ""}>
                                    <View style={styles.logoContainer}>
                                        <FastImage
                                            source={
                                                item?.name === 'PhonePe' ?
                                                    require("../../../assets/images/phonepay.png")
                                                    :
                                                    require("../../../assets/images/google-play.png")
                                            }
                                            resizeMode='contain' style={styles.cardlogo} />
                                    </View>
                                    <Text style={[styles.cardtxt, selectedMode === index && styles.activeCardText]}>{item?.name}</Text>
                                </TouchableOpacity>
                            )
                        }
                    </View>
                </>
            }
            <View style={{ flex: 1, paddingBottom: 80 }}>
                {
                    (isUserSubscribed === false) &&
                    <View style={{ flex: 1, paddingTop: 20 }}>
                        {
                            (selectedMode === 'PhonePe') ?
                                <PlanScreen />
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
        backgroundColor: "#080808",
        // paddingBottom: 80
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