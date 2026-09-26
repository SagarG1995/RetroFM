import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Dimensions, ScrollView, Alert } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import Header from '../../components/Header/header'
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList } from 'react-native'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { getPaymentDetailsData, getPlanData, updatePaymentStatusData } from '../../Util';
import ThankyouModal from '../../components/ThankyouModal';
import SubscribeDetails from '../../components/SubscribeDetails';
import LoaderComponent from '../../components/Loader/loaderComponent';
import FooterTab from '../../components/FooterTab';
import UpdateModal from '../../components/UpdateModal';
import { connect, useDispatch, useSelector } from 'react-redux';
import { payviaPhonepay } from '../../helpers/phonePeAPI';
import { setIsSubscribed } from '../../features/adsSlice';
import { useIAP } from 'react-native-iap';
import { store } from '../../store';
import { setStoreConnection, setStoreProducts } from '../../features/inAppSlice';

const { width, height } = Dimensions.get("window")


const PlanScreen: FC<{
    navigation: NativeStackScreenProps<any>;
    route: NativeStackScreenProps<any>;
}> = ({ navigation }: any) => {

    const { user } = useSelector((state: any) => state.userauth);
    const dispatch = useDispatch()

    const {
        connected,
        getProducts,
        getSubscriptions,
      } = useIAP();

      const inAppProducts = useSelector((state: any) => state?.inApp?.products)

    const [plans, setPlans] = useState([])
    const [isUserSubscribed, setIsUserSubscribed] = useState(false)
    const [subscriptionDetails, setSubscriptionDetails] = useState(null)
    const [loader, setLoader] = useState(false)
    const [paymentEnabled, setPaymentEnabled] = useState(false)
    const [paymentMessage, setPaymentMessage] = useState("")

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            // getPlans()
            // Alert.alert(JSON.stringify(inAppProducts));
        });
        return unsubscribe;
    }, [navigation])

    
    const getPlans = async () => {
        setLoader(true)
        const response: any = await getPlanData();
       
        setLoader(false)
        if (response?.data?.status === true) {
            console.log(response?.data?.details);
            
            setPaymentEnabled(response?.data?.paymentEnabled)
            if (response?.data?.paymentEnabled === true) {
                setPlans(response?.data?.details)
                if (response?.data?.subscriptionStatus === true) {
                    setIsUserSubscribed(true)
                    setSubscriptionDetails(response?.data?.subscriptionDetails)
                } else {
                    setIsUserSubscribed(false)
                    setSubscriptionDetails(null)
                }
            } else {
                Alert.alert("Oops!", response?.data?.paymentMessage)
                setPaymentMessage(response?.data?.paymentMessage)
            }
        }
    }

    const _manupulatingPlanData = () => {

    }

    const onPressOrder = (plan_id: any, amount: any) => {
        if (paymentEnabled) {
            navigation.navigate("Checkout", { plan_id: plan_id, amount: amount })
            // getPlanDetails(plan_id)
        } else {
            Alert.alert("Oops!", paymentMessage)
        }
    }

    const renderPlanCards = ({ item, index }: any): any => {
       return (
            <ImageBackground source={require("../../../assets/images/subbg.png")} style={styles.planCard} resizeMode='stretch' >
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                    <Text style={styles.cardHeading}>{item.title}</Text>
                    {
                        item?.discount_allowed === '1' &&
                        <View style={{ marginTop: 30 }}>
                            <Text style={styles.orginalAmount}>₹ {item.originalPrice}/-</Text>
                            <View style={styles.linethrough} />
                        </View>
                    }
                    {
                        item?.discount_allowed === '1' &&
                        <Text style={styles.discount}>{item.discount}</Text>
                    }

                    <Text style={[styles.cardAmount, item?.discount_allowed === '0' && { marginTop: 70 }]}>₹ {item.discountedPrice}/-</Text>

                    <View style={{ marginTop: item?.discount_allowed === '0' ? 50 : 15, }}>
                        <Text style={styles.cardLabel}>
                            {item.descriptions}
                        </Text>
                    </View>

                    <View style={[{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 }]}>
                        <AntDesign name="calendar" color={"#fff"} size={20} />
                        <Text style={styles.validation}>Validity: {item.duration_text} Day(s)</Text>
                    </View>

                    <TouchableOpacity style={styles.orderBtn} activeOpacity={0.9} onPress={() => onPressOrder(item.id, item.discountedPrice)} >
                        <Text style={styles.orderBtnLabel} adjustsFontSizeToFit numberOfLines={1}>Subscribe Now</Text>
                    </TouchableOpacity>

                </View>
                {/*
               
                

                 */}
            </ImageBackground>
        )
    }

    return (
        <View style={styles.container}>
            <Header backEvent={true} onBackPress={() => navigation.goBack()} />
            <ScrollView contentContainerStyle={styles.content}>
                {
                    (!isUserSubscribed && paymentEnabled) &&
                    <Text style={styles.heading}>Upgrade To Premium For More Features</Text>
                }
                {
                    paymentEnabled === false &&
                    <Text style={[styles.heading, { marginTop: '50%', textTransform: 'capitalize' }]}>{paymentMessage}</Text>
                }
                {
                    !isUserSubscribed ?
                        <FlatList
                            data={plans}
                            renderItem={renderPlanCards}
                            keyExtractor={(item: any, index: number) => index + ""}
                            horizontal
                            contentContainerStyle={{
                                flexGrow: 1,
                                justifyContent: 'center',
                                paddingHorizontal: 40
                            }}
                            style={{
                                marginTop: 30
                            }}
                            ItemSeparatorComponent={() => <View style={{ marginLeft: 20 }} />}
                        />
                        :
                        <SubscribeDetails
                            data={subscriptionDetails}
                        />
                }

            </ScrollView>
            <UpdateModal />
            <FooterTab />
            {
                loader &&
                <LoaderComponent />
            }
        </View>
    )
}

export default PlanScreen
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#080808"
    },
    content: {
        flexGrow: 1,
        paddingBottom: 20
    },
    heading: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 20
    },
    subTypeBtn: {
        paddingHorizontal: 40,
        paddingVertical: 6,
        borderRadius: 100,
        backgroundColor: "#191919",
    },
    subTypeTitle: {
        color: "#3C3C3C"
    },
    planCard: {
        // minHeight: '50%',
        // maxHeight: '75%',
        width: width / 1.5,
        height: height / 1.7
        // backgroundColor: 'pink'
    },
    cardHeading: {
        color: '#fff',
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 40,
        paddingLeft: 15,
    },
    orginalAmount: {
        color: '#fff',
        fontSize: 38,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingLeft: 10,
        // textDecorationLine: 'line-through',
        //  textDecorationStyle:"dashed"
    },
    linethrough: {
        height: 5,
        borderRadius: 10,
        backgroundColor: '#ff0000',
        width: '45%',
        position: 'absolute',
        alignSelf: 'center',
        top: "50%",
        transform: [{ rotate: '170deg' }]
    },
    cardAmount: {
        color: '#fff',
        fontSize: 38,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingLeft: 10,
        marginTop: '5%'
    },
    discount: {
        color: '#ff0000',
        fontSize: 25,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingLeft: 10,
        marginTop: 10
    },
    cardLabel: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    validation: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingLeft: 5,
    },
    orderBtn: {
        marginTop: 'auto',
        marginBottom: 25,
        padding: 10,
        backgroundColor: '#ff0000',
        borderRadius: width / 2,
        marginHorizontal: 30,
        borderColor: "#191919",
        borderWidth: 10
    },
    orderBtnLabel: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
        textAlign: 'center',
    }
})