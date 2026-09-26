import { firebase, getAnalytics, getAppInstanceId, logAppOpen, logEvent, logLogin } from '@react-native-firebase/analytics';
import { getApp } from '@react-native-firebase/app';

const analytics = getAnalytics(getApp());

export const _setAnalyticsConsentMode = async () => {
    await firebase.analytics().setConsent({
        analytics_storage: true,
        ad_storage: true,
        ad_user_data: true,
        ad_personalization: true,
    });
}

export const _logAnalyticsAppOpen = async () => {
    const appid = await getAppInstanceId(analytics)
    console.log("analytics app id ==> ", appid);
    await logAppOpen(analytics)
}

export const logAppLogin = async() => {
   await logLogin(analytics,{method: 'FIREBASE_OTP_LOGIN'})
}

export const _logAppOpen = async() => {
    await logAppOpen(analytics)
}

export const logCustomEvent = async (event_name, param) => {
   await logEvent(analytics, event_name, param)
}