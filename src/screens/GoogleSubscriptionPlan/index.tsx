import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ImageBackground, Dimensions, Alert } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import Header from '../../components/Header/header'
import UpdateModal from '../../components/UpdateModal'
import FooterTab from '../../components/FooterTab'
import { useSelector } from 'react-redux'
import AntDesign from 'react-native-vector-icons/AntDesign'
import GoogleSubscriptionPlanCard from '../../components/GoogleSubscriptionPlanCard'
import { Purchase, PurchaseError, purchaseErrorListener, purchaseUpdatedListener, requestPurchase, useIAP } from 'react-native-iap'
import { logCustomEvent } from '../../helpers/analyticsHelper'
import { getPlanData, getPlanEligibility, updatePaymentStatusData } from '../../Util'
import PlanCard from '../../components/PlanCard'
import LoaderComponent from '../../components/Loader'
import { store } from '../../store'
import { setIsSubscribed } from '../../features/adsSlice'
import ThankyouModal from '../../components/ThankyouModal'
import { useNavigation } from '@react-navigation/native'


const { width, height } = Dimensions.get("window")

const GoogleSubscriptionPlan = ({

}: any) => {

  const {
    requestSubscription,
    currentPurchase,
    currentPurchaseError,
    initConnectionError,
    connected,
    finishTransaction,
  } = useIAP();
  const navigation = useNavigation<any>()
  const inAppProducts = useSelector((state: any) => state?.inApp?.products)

  const [googlePlans, setGooglePlans] = useState([])
  const [loader, setLoader] = useState(false)
  const [successModalData, setSuccessModalData] = useState<any>(null)
  const [showPaymentStatusModal, setShowPaymentStatusModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState("")
  const [selectedPlanPrice, setSelectedPlanPrice] = useState<any>("")
  const [selectedPlanCurrency, setSelectedPlanCurrency] = useState("inr")
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false)
  const [transactionId, setTransactionId] = useState<any>(null)


  useEffect(() => {
    getGooglePlans()
  }, [])

  const getGooglePlans = async () => {
    setLoader(true)
    let body = {
      payment_gateway: 2 // for google
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    const response: any = await getPlanData(frmdata).finally(() => setLoader(false))
    // console.log("google plans  ===> ",(response?.data));

    if (response?.status) {
      _manipulatePlans(response?.data?.details)
    }
  }


  const _manipulatePlans = (plans: any) => {
    console.log(plans);
    console.log('inAppProducts ==> ',(inAppProducts));

    let final_products: any = []

    for (const [key, value] of Object.entries(plans)) {

      const googlePlanObject = inAppProducts?.filter((item: any, index: number) => item?.id === key)
      // console.log('googlePlanObject  ',googlePlanObject);

      const offer_id = value?.google_product_offer_id

      if (offer_id !== "") {

        googlePlanObject[0]?.subscriptionOfferDetailsAndroid?.map((item: any, index: number) => {

          if (item?.offerId === offer_id) {

            const offer_price_obj = item?.pricingPhases?.pricingPhaseList[0]
            const base_price_obj = item?.pricingPhases?.pricingPhaseList[1]
            setSelectedPlanCurrency(base_price_obj?.priceCurrencyCode)
            final_products.push({
              descriptions: googlePlanObject[0]?.description,
              duration: value?.duration,
              duration_text: value?.duration,
              title: googlePlanObject[0]?.displayName,
              discountedPrice: offer_price_obj?.formattedPrice === 'Free' ? base_price_obj?.formattedPrice?.substring(1) : offer_price_obj?.formattedPrice?.substring(1),
              discount_allowed: offer_price_obj?.formattedPrice === 'Free' ? '0' : '1',
              originalPrice: base_price_obj?.formattedPrice?.substring(1),
              price: base_price_obj?.formattedPrice,
              offerToken: item?.offerToken,
              productId: googlePlanObject[0]?.id
            })

          }

        })

      } else {
        console.log(googlePlanObject);

        googlePlanObject[0]?.subscriptionOfferDetailsAndroid?.map((item: any, index: number) => {

          const base_price_obj = item?.pricingPhases?.pricingPhaseList[item?.pricingPhases?.pricingPhaseList?.length - 1]

          setSelectedPlanCurrency(base_price_obj?.priceCurrencyCode)
          final_products.push({
            descriptions: googlePlanObject[0]?.description ?? item?.description,
            duration: value?.duration,
            duration_text: value?.duration,
            title: googlePlanObject[0]?.displayName,
            discountedPrice: base_price_obj?.formattedPrice?.substring(1),
            discount_allowed: '0',
            originalPrice: base_price_obj?.formattedPrice?.substring(1),
            price: base_price_obj?.formattedPrice,
            offerToken: item?.offerToken,
            productId: googlePlanObject[0]?.id
          })
        })
      }
    }
    console.log('final_products ', final_products);

    setGooglePlans(final_products)

  }

  useEffect(() => {
    const errorSubscription = purchaseErrorListener((error: PurchaseError) => {
      if (error?.code !== "E_USER_CANCELLED") {
        console.log('purchaseErrorListener  error => ', error);
        Alert.alert("oops!", error?.message ? error?.message + error?.debugMessage : error?.debugMessage ?? "")
      }
      logCustomEvent("GOOGLE_PLAY_SUBSCRIPTION_FAILED", {
        message: error?.message + "",
        name: error?.name + "",
        responseCode: error?.responseCode + "",
        debugMessage: error?.debugMessage + "",
        code: error?.code + "",
        productId: error?.productId + ""
      })
      // Alert.alert("oops!", error?.message ? error?.message + error?.debugMessage : error?.debugMessage ?? "")
    });
    return () => {
      errorSubscription.remove();
    };
  }, []);

  useEffect(() => {
    const purchaseSubscription = purchaseUpdatedListener(async (purchase: Purchase) => {
      const transactionReceipt = purchase?.transactionReceipt
      if (transactionReceipt) {
        const transactionId = purchase?.transactionId
        console.log('purchaseUpdatedListener transactionId  ===> ', transactionId);
        setTransactionId(transactionId)
        setIsPaymentSuccess(true)
        await finishTransaction({ purchase })
        // updatePaymentStatus(transactionId, "SUCCESS")
        logCustomEvent("GOOGLE_PLAY_SUBSCRIPTION_SUCCESS", {
          productId: purchase?.productId + "",
          transactionId: purchase?.transactionId + "",
          transactionDate: purchase?.transactionDate + "",
          transactionReceipt: purchase?.transactionReceipt + "",
          purchaseToken: purchase?.purchaseToken + ""
        })
      }
    })
    return () => {
      purchaseSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (successModalData) {
      setShowPaymentStatusModal(true)
    }
  }, [successModalData])

  useEffect(() => {
    if (isPaymentSuccess === true) {
      updatePaymentStatus(transactionId, "SUCCESS", selectedPlan, selectedPlanPrice)
    }
  }, [isPaymentSuccess, transactionId])

  const updatePaymentStatus = (transaction_id: any, status: any, plan_type?: any, plan_price?: any) => {

    const frmdata = new FormData();
    frmdata.append("transaction_id", transaction_id)
    frmdata.append("payment_status", status)
    frmdata.append("payment_gateway_type", '2')
    frmdata.append("plan_type", plan_type ?? selectedPlan)
    frmdata.append("price", plan_price ?? selectedPlanPrice)
    frmdata.append("currency_code", selectedPlanCurrency)
    console.log("updatePaymentStatus param ===========> ", JSON.stringify(frmdata));

    setLoader(true)
    updatePaymentStatusData(frmdata).then((res: any) => {
      console.log("updatePaymentStatusData =====> ", JSON.stringify(res?.data));

      if (res?.data?.status === false) {
        logCustomEvent("GOOGLE_PLAY_PAYMENT_UPDATE_ERROR", {
          error: JSON.stringify(res),
          transactionDate: new Date().toString(),
        })
        Alert.alert("Oops!!!", 'Payment Failed.')
      } else if (res?.data?.status === true) {
        // console.log('res?.data  ',res?.data);

        setSuccessModalData({
          heading_text: res?.data?.heading_text,
          body_text: res?.data?.body_text
        })
        logCustomEvent("GOOGLE_PLAY_PAYMENT_UPDATE_SUCCESS", {
          transactionId: transaction_id + "",
          transactionDate: new Date().toString(),
        })
        store.dispatch(setIsSubscribed(true))
        // setShowPaymentStatusModal(true)
      }
    }).catch(err => {
      console.log(JSON.stringify(err));

      Alert.alert("Oops!!!", 'Payment Failed. ' + JSON.stringify(err))
    }).finally(() => {
      setLoader(false)
    })
  }

  const _onPress = async (data: any) => {
    // console.log(data);
    // return
    setSelectedPlan(data?.title)
    setSelectedPlanPrice((+data?.discountedPrice / 100) * 100)
    // console.log((+data?.discountedPrice / 100) * 100);

    try {
      await requestPurchase({
        request: {
          apple: { sku: data?.productId },
          google: {
            skus: [data?.productId],
            // Only include subscriptionOffers when offers are available
            ...(data?.offerToken && { subscriptionOffers: [{ sku: data?.productId, offerToken: data?.offerToken }] }),
          },
        },
        type: 'subs',
      });
      return
      await requestPurchase({
        sku: data?.productId,
        ...(data?.offerToken && {
          subscriptionOffers: [{ sku: data?.productId, offerToken: data?.offerToken }],
        }),
      });
    } catch (error) {
      console.log(error);

      // updatePaymentStatus("null", "FALSE", data?.title, data?.discountedPrice)
      // if (error instanceof PurchaseError) {
      //   console.log({ message: `[${error.code}]: ${error.message}`, error });
      // } else {
      //   const err = JSON.parse(JSON.stringify(error))
      //   console.log(" ===> ", err);
      //   if (err?.code == "E_USER_CANCELLED") {
      //     Alert.alert("Oops!", err?.message)
      //   }
      // }
    }
  }


  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* <Text>Google</Text> */}
        {
          googlePlans?.length > 0 &&
          googlePlans.map((item: any, index: number) =>
            <PlanCard data={item} key={index + "_gplan"} onPress={(data: any) => _onPress(data)} containerStyle={{ marginTop: index === 0 ? 0 : 15, }} />

          )
        }
      </ScrollView>
      {
        loader &&
        <LoaderComponent />
      }
      {
        showPaymentStatusModal &&
        <ThankyouModal
          data={successModalData}
          onClose={() => {
            setShowPaymentStatusModal(false)
            navigation.navigate("HomeScreen")
          }}
        />
      }
    </View>
  )
}

export default GoogleSubscriptionPlan

/**
 *  <GoogleSubscriptionPlanCard
              data={item}
              key={index + "_"}
              onPress={(productId: any, token: any) => _onPress(productId, token)}
            />
 */


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080808"
  },
  content: {
    flexGrow: 1,
    paddingBottom: 20,
    paddingHorizontal: 40,
    paddingTop: 20
  },
  heading: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20
  },
})