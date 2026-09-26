import axios from 'axios';
import base64 from 'react-native-base64'
// import { sha256 } from 'react-native-sha256';
import { store } from '../store';
import PhonePePaymentSDK from 'react-native-phonepe-pg'
import { Alert, Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { hashString } from '@preeternal/react-native-file-hash';


export const PHONEPE_PAYMENT_URI = "https://www.retrofm.in/create-subscription/"


const is_debug = false

const ENVIRONMENT = is_debug ? "SANDBOX" : "PRODUCTION"
const MERCHANTID = is_debug ? "PGTESTPAYUAT77" : "M22MLEB382WLF"
const KEY_INDEX = 1
const API_KEY = is_debug ? "14fa5465-f8a7-443f-8477-f986b8fcfde9" : "efc780b3-d2fb-4cde-bb50-7a6762fdabcf"
const BASE_URL = is_debug ? 'https://api-preprod.phonepe.com/apis/pg-sandbox' : 'https://mercury-t2.phonepe.com' //'https://api.phonepe.com/apis/hermes'




export const _base64 = (data) => {
    return base64.encode(JSON.stringify(data))
}

export const _sha256 = async (data) => {
    let _vsha256 =  await hashString(data, 'SHA-256');
    // await sha256(data).then(hash => {
    //     _vsha256 = hash
    // })
    return _vsha256
}

const initPhonePe = async (merchant_id) => {
    return new Promise((resolve, reject) => {
        PhonePePaymentSDK.init(
            ENVIRONMENT,
            merchant_id,
            // MERCHANTID,
            'null',
            true
        ).then(result => {
            // console.log("phonepay init ==> ", result);
            resolve(result)
        }).catch(err => {
            console.log('phonepay init err  ===> ', err);
            reject(false)
        })
    })
}


export const payviaPhonepay = async (data = null) => {
    return new Promise(async (resolve, reject) => {
        if (data !== null) {
            const initPP = await initPhonePe(data?.merchant_id)

            if (initPP === false) {
                return
            }
            const payload = {
                "merchantId": data?.merchant_id,
                "merchantTransactionId": data?.transaction_id,
                "merchantUserId": data?.merchant_user_id,
                "amount": data?.amount,
                "mobileNumber": data?.phonenumber,
                "paymentInstrument": {
                    "type": "PAY_PAGE"
                }
            }

            const base64payload = await _base64(payload)

            const string = await _sha256(base64payload + "/pg/v1/pay" + data?.api_key)
            const checksum = string + "###" + data?.api_key_index
            console.log('checksum  ',checksum);

         return await PhonePePaymentSDK.startTransaction(base64payload, checksum, null, null).then(a => {
                console.log("PhonePePaymentSDK ===>", JSON.stringify(a));
                resolve(a)
            }).catch(err => {
                console.log("PhonePePaymentSDK err ===>", JSON.stringify(err));
                reject(err)
            })

        }
    })

}

export const checkStatus = async (data) => {

    const url = "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/status/" + data?.merchant_id + "/" + data?.transaction_id

    let x_verify = await _sha256("/pg/v1/pay/" + data?.merchant_id + "/" + data?.transaction_id + data?.api_key)
    x_verify = x_verify + "###" + data?.api_key_index

    const header = {
        accept: 'text/plain',
        "Content-Type": "application/json",
        "X-VERIFY": x_verify,
        "X-MERCHANT-ID": data?.merchant_id
    }

    const options = {
        method: 'get',
        url: url,
        headers: header
    }
    axios
        .request(options)
        .then(function (response) {
            console.log(response.data);
        })
        .catch(function (error) {
            console.error(JSON.stringify(error));
        });
}

const getDeviceContext = async (data) => {

    if (Platform.OS === 'android') {
        const initPP = await initPhonePe(data?.merchant_id)

        if (initPP === false) {
            return false
        }
        return await PhonePePaymentSDK.getUpiAppsForAndroid().then(upiApps => {
            if (upiApps != null) {
                const parse = JSON.parse(upiApps)
                const _filter = parse.filter((item) => item?.applicationName === "PhonePe")
                return _filter?.[0]?.version ?? false
            } else {
                return false
            }
        }).catch(err => {
            console.log(err);

            return false
        })

    }
}


export const createSubscription = async (data) => {
    createUserSubscription(data)
}


export const createUserSubscription = async (data) => {

    const versioncode = await getDeviceContext(data)

    const url = BASE_URL + '/v3/recurring/subscription/create'

    const payload = {
        "merchantId": data?.merchant_id,
        "merchantSubscriptionId": data?.subscriptionId,
        "merchantUserId": data?.merchant_user_id,
        "authWorkflowType": "TRANSACTION", // "PENNY_DROP",// "TRANSACTION",
        "amount": data?.amount,
        "amountType": "FIXED",
        "frequency": data?.frequency,
        "recurringCount": data?.recurringCount,
        "mobileNumber": data?.phonenumber,
        "deviceContext": {
            "phonePeVersionCode": versioncode		         //Only for ANDROID 
        }
    }

    console.log("createUserSubscription ===> ", payload);

    const base64payload = await _base64(payload)

    const string = await _sha256(base64payload + "/v3/recurring/subscription/create" + data?.api_key)
    const checksum = string + "###" + data?.api_key_index

    const header = {
        // accept: '*/*',
        "Content-Type": "application/json",
        "X-VERIFY": checksum
    }

    const body = {
        "request": base64payload
    }

    const options = {
        method: 'post',
        url: url,
        headers: header,
        data: body
    };
    axios
        .request(options)
        .then(async function (response) {

            console.log('====================================');
            console.log('response ', response);
            console.log('====================================');
            await AsyncStorage.setItem("phonepe_subscription_id",response?.data?.data?.subscriptionId+"")
            if (response?.data?.success) {
                submitAuthRequest({ ...data, subscriptionId: response?.data?.data?.subscriptionId })
            }
        })
        .catch(function (error) {
            Alert.alert("Oops!", "Could not create subscription: " + error?.message)
            console.log("createUserSubscription error ==> ", JSON.stringify(error));
        });
}

export const submitAuthRequest = async (data) => {

    const url = BASE_URL + '/v3/recurring/auth/init'
    const payload = {
        "merchantId": data?.merchant_id,
        "merchantUserId": data?.merchant_user_id,
        "subscriptionId": data?.subscriptionId,
        "authRequestId": data?.transaction_id,
        "amount": data?.amount,
        "paymentInstrument": {
            "type": "UPI_INTENT",
            "targetApp": ""
        },
        "deviceContext": {
            "deviceOS": "ANDROID"
        }
    }

    console.log('submitAuthRequest  ====> ', payload);

    const base64payload = await _base64(payload)

    const string = await _sha256(base64payload + "/v3/recurring/auth/init" + data?.api_key)
    const checksum = string + "###" + data?.api_key_index

    const header = {
        accept: '*/*',
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
        "X-CALLBACK-URL": ""
    }

    const body = {
        "request": base64payload
    }
    const options = {
        method: 'post',
        url: url,
        headers: header,
        data: body
    };
    await axios
        .request(options)
        .then(function (response) {
            console.log('====================================');
            console.log("auth status response ===  ", response);
            console.log('====================================');
            if (response?.data?.code === "SUCCESS") {
                
                Linking.openURL(response?.data?.data?.redirectUrl).catch(err => {
                    console.log('redirect erro => ', err);
                })
            } else {
                Alert.alert("Somthing went wrong for submitting auth request.")
            }
        })
        .catch(function (error) {
            Alert.alert("Oops!", "Could not create auth request: " + error?.message)
            console.log("submit auth error => ", JSON.stringify(error));
        });
}

export const checkAuthRequestStatus = async (data) => {

    const url = BASE_URL + '/v3/recurring/auth/status/' + data?.merchant_id + '/' + data?.transaction_id

    const string = await _sha256('/v3/recurring/auth/status/' + data?.merchant_id + '/' + data?.transaction_id + data?.api_key)
    const checksum = string + "###" + data?.api_key_index

    const header = {
        accept: '*/*',
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
    }

    const options = {
        method: 'get',
        url: url,
        headers: header,
    };

    return await axios
        .request(options)
        .then(function (response) {
            return response?.data
        })
        .catch(function (error) {
            console.log("auth status error => ", JSON.stringify(error));
            return { success: false }
        });
}

export const recurringDebitInit = async (data) => {


    const url = BASE_URL + '/v3/recurring/debit/init'

    const payload = {
        "merchantId": data?.merchant_id,
        "merchantUserId": data?.merchant_user_id,
        "subscriptionId": data?.subscriptionId,
        "transactionId": data?.transaction_id,
        "autoDebit": true,
        "amount": data?.amount
    }
    console.log('recurringDebitInit =>  ', payload);

    const base64payload = await _base64(payload)

    console.log(base64payload);


    const string = await _sha256(base64payload + "/v3/recurring/debit/init" + data?.api_key)
    const checksum = string + "###" + data?.api_key_index
    console.log(checksum);

    const header = {
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
    }

    const options = {
        method: 'get',
        url: url,
        headers: header,
    };

    return await axios
        .request(options)
        .then(function (response) {
            console.log('recurringDebitInit ', response);

            // return response?.data
        })
        .catch(function (error) {
            console.log("recurringDebitInit err => ", JSON.stringify(error));
            // return { success: false }
        });
}