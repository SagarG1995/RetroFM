import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Platform, Alert } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import ThankyouModal from '../../components/ThankyouModal'
import Header from '../../components/Header/header'
import FastImage from '@d11/react-native-fast-image'
import { payviaPhonepay } from '../../helpers/phonePeAPI'
import { getPaymentDetailsData, getPlanData, updatePaymentStatusData } from '../../Util'
import LoaderComponent from '../../components/Loader/loaderComponent'
import { useDispatch, useSelector } from 'react-redux'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { setIsSubscribed } from '../../features/adsSlice'
import FooterTab from '../../components/FooterTab'
import { Purchase, PurchaseError, purchaseErrorListener, purchaseUpdatedListener, requestPurchase, Sku, useIAP } from 'react-native-iap'

type PropsType = NativeStackScreenProps<any>;

const Checkout: FC<PropsType> = ({ route, navigation }: any) => {

  const dispatch = useDispatch()
  const { user } = useSelector((state: any) => state.userauth);

  const [plan_id, setPlanId] = useState(route.params.plan_id)
  const [amount, setAmount] = useState(route.params.amount)
  const [loader, setLoader] = useState(false)
  const [selectedMethod, setSelectedMethod] = useState('')
  const [paymentDetailsData, setPaymentDetailsData] = useState<any>(null)
  const [showPaymentStatusModal, setshowPaymentStatusModal] = useState(false)


  const {
    connected,
    products, 
    currentPurchase,
    currentPurchaseError,
    initConnectionError,
    finishTransaction,
  } = useIAP();

  useEffect(() => {
    getPlanDetails()
  }, [])

  useEffect(() => {
    const errorSubscription = purchaseErrorListener((error: PurchaseError) => {
      console.log("errorSubscription ===> ",error);      
      Alert.alert("oops!", error?.message ? error?.message+error?.debugMessage : error?.debugMessage ?? "")
    });
    return () => {
      errorSubscription.remove();
    };
  }, []);

  useEffect(() => {
    const purchaseSubscription = purchaseUpdatedListener(async(purchase: Purchase) => {
      console.log("purchaseSubscription ==> ",purchase);
      const transactionReceipt = purchase?.transactionReceipt
      if(transactionReceipt){
        const transactionId = purchase?.transactionId
        Alert.alert(transactionId+"")
       await finishTransaction({purchase})
      }
    });
    return () => {
      purchaseSubscription.remove();
    };
  }, []);


  const getPlanDetails = async () => {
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
      setPaymentDetailsData({ ...response?.data, phonenumber: user?.phone })
    }
  }


  const onChoosePaymentMethod = (mode: string) => {
    setSelectedMethod(mode)
  }

  const onPay = async () => {

    if (selectedMethod === "otherpay") {

    }
    if (selectedMethod === "phonepay") {
      _phonepay()
    }
    if (selectedMethod === "googleplaypay") {
      if(connected){
        _handleGooglePlayPurchase("daily_plan")
      }else{
        Alert.alert("not connected")
      }
    }
  }


  const _phonepay = () => {
    payviaPhonepay(paymentDetailsData).then(res => {
      console.log("ppay sdk ==> ", res);

      updatePaymentStatus(res?.status)
    }).catch(err => {
      Alert.alert(err)
    })
  }


  const updatePaymentStatus = (status: any) => {
    setLoader(true)
    const frmdata = new FormData();
    frmdata.append("transaction_id", paymentDetailsData?.transaction_id)
    frmdata.append("payment_status", status)

    updatePaymentStatusData(frmdata).then(res => {
      if (res?.data?.status === false) {
        Alert.alert("Oops!!!", 'Payment Failed.')
      } else if (res?.data?.status === true) {
        dispatch(setIsSubscribed(true))
        setshowPaymentStatusModal(true)
      }
    }).catch(err => {
      Alert.alert("Oops!!!", 'Payment Failed. '+JSON.stringify(err))
    }).finally(() => {
      setLoader(false)
    })
  }

  const _handleGooglePlayPurchase = async (sku: Sku) => {
    // const params = Platform.select({
    //   ios: {
    //     sku: '<some sku>',
    //     andDangerouslyFinishTransactionAutomaticallyIOS: false
    //   },
    //   android: {
    //     skus: ['<some sku>']
    //   }
    // })
    await requestPurchase({skus: [sku]}).then(res => {

    }).catch(err => {
      console.log(err);
      
    })
    // console.log(products);    
  }
  


  return (
    <View style={styles.container}>
      <Header backEvent={true} onBackPress={() => navigation.goBack()} />
      <View style={styles.content}>
        <Text style={styles.heading}>Pay With</Text>

        <TouchableOpacity activeOpacity={0.5} style={[styles.paycard]} onPress={() => onChoosePaymentMethod("phonepay")}>
          <FastImage source={require("../../../assets/images/phonepay.png")} resizeMode='contain' style={styles.cardlogo} />
          <Text style={styles.cardtxt}>PhonePe</Text>
          <View style={[styles.checkbox,  selectedMethod === 'phonepay' && { backgroundColor: 'red' }]} />
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.5} style={[styles.paycard]} onPress={() => onChoosePaymentMethod("googleplaypay")}>
          <FastImage source={require("../../../assets/images/google-play.png")} resizeMode='contain' style={styles.cardlogo} />
          <Text style={styles.cardtxt}>Google Play Pay</Text>
          <View style={[styles.checkbox, selectedMethod === 'googleplaypay' && { backgroundColor: 'red' }]} />
        </TouchableOpacity>
        {/*
        <TouchableOpacity activeOpacity={0.5} style={[styles.paycard]} onPress={() => onChoosePaymentMethod("otherpay")}>
          <FastImage source={require("../../../assets/images/other-pay.png")} resizeMode='contain' style={styles.cardlogo} />
          <Text style={styles.cardtxt}>Other</Text>
          <View style={[styles.checkbox]}>
            <View style={[styles.checkboxinner, selectedMethod === 'otherpay' && { backgroundColor: 'red' }]} />
          </View>
        </TouchableOpacity> */}


        <TouchableOpacity style={[styles.payBtn, selectedMethod === "" && { backgroundColor: '#800000' }]} disabled={selectedMethod === "" ? true : false} onPress={onPay}>
          <Text style={styles.payBtnTxt}>Pay ₹{amount} </Text>
        </TouchableOpacity>

      </View>
      <FooterTab />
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

export default Checkout

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080808"
  },
  content: {
    flex: 1
  },
  heading: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 50
  },
  paycard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginTop: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  cardlogo: {
    width: 20,
    height: 20
  },
  cardtxt: {
    fontWeight: 'bold',
    fontSize: 15,
    color: 'black'
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 20 / 2,
    borderColor: 'red',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center'
  },
  checkboxinner: {
    flex: 1
  },
  payBtn: {
    backgroundColor: 'red',
    paddingVertical: 15,
    marginHorizontal: 20,
    borderRadius: 8,
    marginTop: 'auto',
    marginBottom: 20
  },
  payBtnTxt: {
    fontWeight: 'bold',
    fontSize: 15,
    color: 'white',
    textAlign: 'center'
  }
})