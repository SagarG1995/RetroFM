import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAdsInitialized } from '../features/adsSlice';
import { store } from '../store';
import { AppOpenAd, TestIds, AdEventType, MobileAds, MaxAdContentRating } from 'react-native-google-mobile-ads';

export async function setRequestAdsConfiguration() {
    // try {
    //     await MobileAds().openAdInspector();
    //     // The promise will resolve when the inspector is closed.
    // } catch (error) {
    //     // The promise will reject if ad inspector is closed due to an error.
    //     console.log(error);
    // }

    MobileAds()
        .setRequestConfiguration({
            // Update all future requests suitable for parental guidance
            // maxAdContentRating: MaxAdContentRating.G,
            // An array of test device IDs to allow.
            // testDeviceIdentifiers: ['EMULATOR'],
        })
        .then(() => {
            console.log("Request Ads config successfully set!")
            initialize_Ads()
        }).catch(err => {
            console.log("Request Ads config not set!")
            store.dispatch(setAdsInitialized(false))
        })
}

export function initialize_Ads() {

    MobileAds()
        .initialize()
        .then(adapterStatuses => {
            console.log('adapterStatuses  ',adapterStatuses);
            if (adapterStatuses.length > 0) {
                const filter_name = adapterStatuses.filter(item => item.name === "com.google.android.gms.ads.MobileAds")[0]

                if (filter_name) {
                    if (filter_name.state === 1) {
                        store.dispatch(setAdsInitialized(true))
                    } else {
                        store.dispatch(setAdsInitialized(false))
                    }
                } else {
                    store.dispatch(setAdsInitialized(false))
                }
            }
        }, error => {
            console.log(error);
            store.dispatch(setAdsInitialized(false))
        });
}

export function shouldShowAds() {
    const adsStore = store.getState().adsauth

    // if(!adsStore.is_ads_initialized){
    //     return false
    // }

    // console.log('adsStore.user_subscribed  ===> ',adsStore.user_subscribed);
    const show_ads = adsStore.user_subscribed ? false : true // if has subscription dont show ads
    return  show_ads
    // return true
}

export function isInitializedAds() {
    const adsStore = store.getState().adsauth
    return adsStore.is_ads_initialized
}

export function bannerUnitId (page) {
    const adsStore = store.getState().adsauth
    // return TestIds.BANNER
    // return __DEV__ ? TestIds.BANNER : adsStore.ads_unitID.banner_ads.unit_id
    return adsStore.ads_unitID.banner_ads.unit_id
}

export function appOpenAdUnitId () {
    const adsStore = store.getState().adsauth
    // return  TestIds.APP_OPEN
    // return __DEV__ ? TestIds.APP_OPEN : adsStore.ads_unitID.ads_open_app.unit_id
    return adsStore.ads_unitID.ads_open_app.unit_id
}

export function interstitialUnitId () {
    const adsStore = store.getState().adsauth
    // return TestIds.INTERSTITIAL
    // return __DEV__ ? TestIds.INTERSTITIAL : adsStore.ads_unitID.interstitial_ads.unit_id
    return adsStore.ads_unitID.interstitial_ads.unit_id
}

export function fewardedAdsUnitId () {
    const adsStore = store.getState().adsauth
    // return TestIds.REWARDED
    return adsStore.ads_unitID.rewardedAds.f_ads_unit
}

export function lrewardedAdsUnitId (){
    const adsStore = store.getState().adsauth
    // return TestIds.REWARDED
    return adsStore.ads_unitID.rewardedAds.l_ads_unit
}


export async function isFirstLoginAdsShowed(){
    const ads_showed = await AsyncStorage.getItem("@ads_showed_first_login")    
    
    if(ads_showed && ads_showed === '0'){
        return false
    }else{
        return true
    }
}

export async function setFirstLoginAdsShowed(){
    await AsyncStorage.setItem('@ads_showed_first_login', '1');
}

export async function clearFirstLoginAdsShowed(){
    await AsyncStorage.setItem('@ads_showed_first_login', '0');
}


