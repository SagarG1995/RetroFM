import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Dimensions, ScrollView, Alert, AppState } from 'react-native'
import React, { FC, useEffect, useRef, useState } from 'react'
import Header from '../../components/Header/header'
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList } from 'react-native'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { getBanners, getPaymentDetailsData, getPlanData, updatePaymentStatusData } from '../../Util';
import ThankyouModal from '../../components/ThankyouModal';
import SubscribeDetails from '../../components/SubscribeDetails';
import LoaderComponent from '../../components/Loader/loaderComponent';
import FooterTab from '../../components/FooterTab';
import UpdateModal from '../../components/UpdateModal';
import { connect, useDispatch, useSelector } from 'react-redux';
import { checkAuthRequestStatus, createSubscription, payviaPhonepay } from '../../helpers/phonePeAPI';
import { setIsSubscribed, setSubscriptionType } from '../../features/adsSlice';
import { useIAP } from 'react-native-iap';
import { store } from '../../store';
import { setStoreConnection, setStoreProducts } from '../../features/inAppSlice';
import { useNavigation, useRoute } from '@react-navigation/native';
import { logCustomEvent } from '../../helpers/analyticsHelper';
import PlanCard from '../../components/PlanCard';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get("window")


const PlanScreen: FC<{
 
}> = () => {

    const navigation = useNavigation<any>()
    const { user } = useSelector((state: any) => state.userauth);
    const dispatch = useDispatch()
    
    const [loader, setLoader] = useState(false)
    const [showPaymentStatusModal, setshowPaymentStatusModal] = useState(false)
    const [paymentDetails, setPaymentDetails] = useState(null)

    const [plans , setPlans] = useState([])

    const appState = useRef(AppState.currentState);

    useEffect(() => {
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                if(paymentDetails){
                    _checkAuthSubmitStatus()
                }
            }
            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [paymentDetails]);

    useEffect(() => {
        getPhonePePlans()
    },[])

    const handelBannerImage = async () => {

    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    let body = {
      location: 'home',
      timeZone: timeZone
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      // console.log(frmdata);

      const response: any = await getBanners(frmdata);
      let resStatus = response?.data?.status;

      if (resStatus === true) {
        const formattedBanners = response?.data?.details
        dispatch(setIsSubscribed(response?.data?.subscribed))
        dispatch(setSubscriptionType(response?.data?.payment_gateway_type))
      } 
    } catch (error) {
    }
  };


    const getPhonePePlans = async () => {
        setLoader(true)
        let body = {
          payment_gateway: 1 // for phone pe
        };
        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
          frmdata.append(key, value);
        }
        const response: any = await getPlanData(frmdata).finally(() => setLoader(false))
        setLoader(false)
        if (response?.data?.status) {
            setPlans(response?.data?.details)           
        }
      }

    const onPressSubscribe = (plan_id: any, amount: any) => {
        getPlanDetails(plan_id)
    }

    const _checkAuthSubmitStatus = async () => {
        setLoader(true)
        const res = await checkAuthRequestStatus(paymentDetails)
        
        if(res?.success){            
            if(res?.data?.transactionDetails?.state === "COMPLETED" && res?.data?.transactionDetails?.payResponseCode === "SUCCESS"){
                updatePaymentStatus(paymentDetails, "SUCCESS")
            }
            if(res?.data?.transactionDetails?.state === "FAILED"){
                updatePaymentStatus(paymentDetails, "FAILURE")
            }
            if(res?.data?.transactionDetails?.state === "PENDING"){
                updatePaymentStatus(paymentDetails, "INTERUPTED")
            }
        }
        setLoader(false)        
    }

    const getPlanDetails = async (plan_id: any) => {
        setLoader(true)
        let body = {
            payment_gateway_type: 1,
            plan_id: plan_id,
            payment_mode: 1,
        };
        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
            frmdata.append(key, value);
        }
        const response: any = await getPaymentDetailsData(frmdata);        
        setLoader(false)
        if (response?.data?.status) {
            setPaymentDetails({ ...response?.data, phonenumber: user?.phone })
            _initPhonePe({ ...response?.data, phonenumber: user?.phone })
        }
    }

    const _initPhonePe = async (paymentDetailsData: any) => {        
        await createSubscription(paymentDetailsData)
        // return
        return await payviaPhonepay(paymentDetailsData).then(res => {
            console.log("ppay sdk ==> ", res);

            updatePaymentStatus(paymentDetailsData, res?.status)
        }).catch(err => {
            Alert.alert(err)
        })
    }

    const updatePaymentStatus = async (paymentDetailsData: any, status: any) => {

        const phonepe_subscription_id = await AsyncStorage.getItem("phonepe_subscription_id") 
        if(!phonepe_subscription_id || phonepe_subscription_id === '' || phonepe_subscription_id === undefined || phonepe_subscription_id === null){
            Alert.alert("Could not update patment status. Please check after sometime.")
            return
        }
        setLoader(true)
        const frmdata = new FormData();
        frmdata.append("transaction_id", paymentDetailsData?.transaction_id)
        frmdata.append("payment_status", status)
        frmdata.append("payment_gateway_type", "1")
        frmdata.append("plan_type", paymentDetailsData?.frequency)
        frmdata.append("price", (+paymentDetailsData?.amount) / 100)
        frmdata.append("currency_code", paymentDetailsData?.payment_currency)
        frmdata.append("phonepe_subscription_id", phonepe_subscription_id)

        console.log(JSON.stringify(frmdata));

        // return

        updatePaymentStatusData(frmdata).then((res: any) => {
            console.log("updatePaymentStatusData ==> ",res);
            //  Alert.alert("Oops!!!", JSON.stringify(res))
              handelBannerImage()
            if (res?.data?.status === false) {
                Alert.alert("Oops!!!", 'Payment Failed.')
                logCustomEvent("PHONEPE_PAYMENT_UPDATE_ERROR", {
                    error: JSON.stringify(res),
                    transactionDate: new Date().toString(),
                })
                
            } else if (res?.data?.status === true) {
                dispatch(setIsSubscribed(true))
                setshowPaymentStatusModal(true)
                logCustomEvent("PHONEPE_PAYMENT_UPDATE_SUCCESS", {
                    transactionId: paymentDetailsData?.transaction_id + "",
                    transactionDate: new Date().toString(),
                })
            }
           
        }).catch(err => {
            Alert.alert("Oops!!!", 'Payment Failed. ' + JSON.stringify(err))
        }).finally(() => {
            setLoader(false)
            setPaymentDetails(null)
        })
    }

    const renderPlanCards = ({ item, index }: any): any => {
        return (
            <PlanCard data={item} onPress={() => onPressSubscribe(item.id, item.discountedPrice)} />
        )
    }

    return (
        <View style={styles.container}>
            {/* <Header backEvent={true} onBackPress={() => navigation.goBack()} /> */}

            <FlatList
                data={plans}
                renderItem={renderPlanCards}
                keyExtractor={(item: any, index: number) => index + ""}
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingHorizontal: 20,
                    paddingBottom: 30
                }}
                ItemSeparatorComponent={() => <View style={{ marginTop: 20 }} />}
            />

            {
                loader &&
                <LoaderComponent />
            }
            {
                showPaymentStatusModal &&
                <ThankyouModal
                    onClose={() => {
                        setshowPaymentStatusModal(false)
                        navigation.navigate("HomeScreen")
                    }}
                />
            }
        </View>
    )
}

export default PlanScreen
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
})