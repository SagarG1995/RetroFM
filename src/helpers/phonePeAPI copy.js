import axios from 'axios';
import base64 from 'react-native-base64'
// import { sha256 } from 'react-native-sha256';
import { hashString } from '@preeternal/react-native-file-hash';
import { store } from '../store';

const BASE_URL = 'https://api-preprod.phonepe.com/apis/pg-sandbox';

const SUB_API_BASE_URL = "https://api-preprod.phonepe.com/apis/hermes"  // "https://api-preprod.phonepe.com/apis/pg-sandbox/v3/recurring/"

const callApi = async (slug, method, payloads) => {

 
    const header = {
        'Content-Type': "application/json",
        'X-Verify': payloads?.checksum,
        // "Retry-After": 3600
    }

    await axios({
        method: method,
        url: SUB_API_BASE_URL + slug,
        data: {
            request: payloads?.base64
        },
        headers:header
    }).then(response => {
        console.log("api response ---> ",response);
    }).catch(err => {
        console.log(JSON.stringify(err));
    })

    
}

export const getPayloads = async (data, slug, salt_key, salt_key_index) => {
    const base64 = await base64Payload(data)
   
    const concat_payload = base64 + slug + salt_key

    const _checksum = await getchecksum(concat_payload, salt_key_index)

    return {
        base64,
        checksum: _checksum
    }
}


export const base64Payload = (payload) => {

    // const payload = {
    //     merchantId: data?.merchant_id,
    //     merchantTransactionId: data?.transaction_id,
    //     merchantUserId: data?.merchant_user_id,
    //     amount: data?.amount,
    //     paymentInstrument: {
    //         "type": "PAY_PAGE"
    //     }
    // }

    return base64.encode(JSON.stringify(payload))
}

export const getchecksum = async (concat_payload, salt_key_index) => {

    let getchecksum =  await hashString(concat_payload, 'SHA-256');
    // await sha256(concat_payload).then(hash => {
    //     getchecksum = hash
    // })
    getchecksum += "###" + salt_key_index

    return getchecksum
}

/******************    SUBSCRIPTION FLOW     ******************/

//////////////  1 ////////////

export const startMandateFlow = async (data) => {

    await creatUserSubscription(data)

}

const creatUserSubscription = async (data) => {
    
    const slug  = "/v3/recurring/subscription/create"

    const param = {
        "merchantId":data?.merchant_id,
        "merchantSubscriptionId": data?.subscriptionId,
        "merchantUserId": data?.merchant_user_id,
        "authWorkflowType": "TRANSACTION",		  //PENNY_DROP or TRANSACTION
        "amountType": "FIXED",		          //FIXED or VARIABLE
        "amount": data?.amount,
        "frequency": data?.frequency,
        "recurringCount": data?.recurringCount,
        "mobileNumber": '9163029201'
    }

    console.log("crete user sub ===> ",param);

    // const param = {
    //     "merchantId": "PGTESTPAYUAT",
    //     "merchantSubscriptionId": "MSUB1234PGTESTPAYUAT6789012345",
    //     "merchantUserId": "PGTESTPAYUAT123456789",
    //     "authWorkflowType": "TRANSACTION",	          //PENNY_DROP or TRANSACTION
    //     "amountType": "FIXED",		          //FIXED or VARIABLE
    //     "amount": 39000,
    //     "frequency": "MONTHLY",
    //     "recurringCount": 12,
    //     "mobileNumber": "9163029201"
    //   }

    const payloads  = await getPayloads(param, slug, data?.api_key, data?.api_key_index)
    console.log(payloads);
    // return
    await callApi("subscription/create",'post', payloads)
}


// const fetchAllSubscription = async () => {
//     const slug = "/v3/recurring/subscription/user/PGTESTPAYUAT/230/all"

//     const payloads = await getPayloads(null, slug, "099eb0cd-02cf-4e2a-8aca-3e6c6aff0399", 1)
// }