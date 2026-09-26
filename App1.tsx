/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  ToastAndroid,
  View,
} from 'react-native';
import VersionInfo from 'react-native-version-info'
import { Provider, useDispatch, useSelector } from 'react-redux';
import Entry from './Entry';
import { persistor, store } from './src/store'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setRequestAdsConfiguration, shouldShowAds } from './src/helpers/ads';
import { appOpenFromBackground, appOpenFromQuitState } from './src/helpers/notification';
// import { AppEventsLogger, Settings } from 'react-native-fbsdk-next';
import NetInfo, { useNetInfo } from "@react-native-community/netinfo";
import { setNetConnection } from './src/features/netInfoSlice';
import { AppEventsLogger } from 'react-native-fbsdk-next';
// import TrackPlayer from 'react-native-track-player';
import analytics, { firebase, getAnalytics, getAppInstanceId, setAnalyticsCollectionEnabled } from '@react-native-firebase/analytics';
import { updateLastAppuseDataApi, userlogin } from './src/Util';
import TrackPlayer, { AppKilledPlaybackBehavior, Capability, RepeatMode } from 'react-native-track-player';
import FastImage from '@d11/react-native-fast-image';
import Navigation from './src/components/Navigation/navigation';
import { PersistGate } from 'redux-persist/integration/react';
// import { persistor } from './store';
import { setToken } from './src/features/userSlice';
import Splash from './src/screens/Splash';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';
import { endConnection, initConnection, requestPurchase, useIAP } from 'react-native-iap';
import { setStoreConnection, setStoreProducts } from './src/features/inAppSlice';
import { clearCurrentSongData, setCurrentAudioData, setIsPlayingAudioOrTrailer } from './src/features/audioSlice';
import "./src/translation"
import i18next from './src/translation';
// import RNScreenshotPrevent, { addListener } from 'react-native-screenshot-prevent';
import { _logAnalyticsAppOpen, _setAnalyticsConsentMode } from './src/helpers/analyticsHelper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getApp } from '@react-native-firebase/app';

// RNScreenshotPrevent.enabled(true);

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false, // Reanimated runs in strict mode by default
});

function App(props: any) {

  const {
    connected,
    subscriptions,
    fetchProducts,

  } = useIAP();

  const isAdsShowing = store.getState()?.adsauth?.isAdsShowing
  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);

  const skus = ['monthly_subscription_plan', 'quarterly_subscription_plan', "daily_subscription_plan"]

  const getAppVersion = async () => {
    var current_app_versionName
    var current_app_versionCode

    if (Platform.OS === 'android') {
      current_app_versionName = VersionInfo.appVersion.toString()
      current_app_versionCode = VersionInfo.buildVersion.toString()
      await AsyncStorage.setItem("curr_v_code", current_app_versionCode)
      await AsyncStorage.setItem("curr_v_name", current_app_versionName)
    } else {
      current_app_versionName = VersionInfo.appVersion.toString()
      current_app_versionCode = VersionInfo.buildVersion.toString()
      await AsyncStorage.setItem("curr_v_code", current_app_versionCode)
      await AsyncStorage.setItem("curr_v_name", current_app_versionName)
    }
  }

  useEffect(() => {
    _setLanguage()
    _setAnalyticsConsentMode()
    _logAnalyticsAppOpen()
  }, [])

  const _setLanguage = async () => {
    await AsyncStorage.removeItem("lastPlayedStoryId")
    await AsyncStorage.getItem("app_language").then((res: any) => {
      // import "./src/translation"
      i18next.changeLanguage(res ?? "en")
    })
  }

  useEffect(() => {
    setupTrackPlayer()
    _setupfirebase()
    appOpenFromBackground()
    appOpenFromQuitState()
    // // Settings.setAppID('226437156890834');
    getAppVersion()
    AppEventsLogger.logEvent('fb_mobile_activate_app');
    setRequestAdsConfiguration()
    store.dispatch(setIsPlayingAudioOrTrailer(null))
    store.dispatch(clearCurrentSongData())
    return () => {
      try {
        if (shouldShowAds() && isAdsShowing === false) {
          // TrackPlayer.reset()
        }
      } catch (err) { };
    };
  }, [])

  const setupTrackPlayer = async () => {
    store.dispatch(clearCurrentSongData())
    // await TrackPlayer.setupPlayer()
    await TrackPlayer.setRepeatMode(RepeatMode.Off);
    await TrackPlayer.updateOptions({

      // stoppingAppPausesPlayback: true,      
      android: {
        appKilledPlaybackBehavior:
          AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.Stop,
      ],
      // compactCapabilities: [
      //   Capability.Play,
      //   Capability.Pause,
      //   Capability.SkipToNext,
      //   Capability.SkipToPrevious,
      // ],
      notificationCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.Stop,
      ]
    });
  }

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      store.dispatch(setNetConnection(state.isConnected))
    });

    return () => {
      unsubscribe()
    }

  }, [])

  // PGTESTPAYUAT
  // M22MLEB382WLF

  const _setupfirebase = async () => {
    const analytics = getAnalytics(getApp());
    await getAppInstanceId(analytics);
    await setAnalyticsCollectionEnabled(analytics,true);
  }

  const updateLastAppUseData = async () => {
    const param = {
      app_version: VersionInfo.appVersion.toString()
    }
    // console.log(param);    
    const response: any = await updateLastAppuseDataApi(param)
    // console.log("background task response OK ");

  }

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        updateLastAppUseData()
      }
      // console.log(nextAppState);
      if (nextAppState === 'background') {
        if (shouldShowAds() === true) {
          _pauseTrack()
        }
      }

      appState.current = nextAppState;
      setAppStateVisible(appState.current);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const _pauseTrack = async () => {
    await TrackPlayer.pause()
    // await TrackPlayer.stop()
    // await TrackPlayer.reset()
  }

  useEffect(() => {
    initConnection();
    return () => {
      endConnection();
    };
  }, []);

  useEffect(() => {
    store.dispatch(setStoreConnection(connected))
    if (connected) {
      getGoogleProducts();
    }
  }, [connected]);


  const getGoogleProducts = async () => {

    // await requestPurchase({
    //   request: {
    //     google: { skus: skus },
    //   },
    //   type: 'in-app',
    // }).then(res=>{
    //   console.log('getGoogleProducts ', res);
      
    // })
    // return
    fetchProducts({ skus: skus }).then((res: any) => {
      // console.log('fetchProducts => ',res);

    }).catch(err => {
      console.log('fetchProducts err ===> ',err);
    })
  }


  useEffect(() => {
    console.log('google => subscriptions  ', subscriptions);

    if (subscriptions.length > 0) {
      store.dispatch(setStoreProducts(subscriptions))
    } else {
      store.dispatch(setStoreProducts([]))
    }
  }, [subscriptions])


  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaView style={{ flex: 1, backgroundColor: "#000", }}>
          <StatusBar backgroundColor="#000" barStyle={'light-content'} />
          {<Entry />}
        </SafeAreaView>
      </PersistGate>
    </Provider>
  );
}

export default App


// app - 18.5.0