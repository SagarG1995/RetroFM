import { View, Text, StyleSheet, Image, ActivityIndicator, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid, AppState } from 'react-native'
import React, { FC, useCallback, useEffect, useRef, useState } from 'react'
import { useIsFocused } from '@react-navigation/native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Header from '../../components/Header';
import Slider from '../../components/Slider';
import Category from '../../components/Category';
import { getBanners, getHomeData, getSubscriptionStatus, homeApi, updateLastAppuseDataApi } from '../../Util';
import LoaderComponent from '../../components/Loader';
import UpdateModal from '../../components/UpdateModal';
import { appOpenAdUnitId, interstitialUnitId, isFirstLoginAdsShowed, setFirstLoginAdsShowed, shouldShowAds } from '../../helpers/ads';
import { AdEventType, AppOpenAd, InterstitialAd, TestIds, useInterstitialAd } from 'react-native-google-mobile-ads';
import BannerAds from '../../components/BannerAds';
import { appOpenFromQuitState } from '../../helpers/notification';
import FastImage from '@d11/react-native-fast-image';
import VersionInfo from 'react-native-version-info'
import AudioLockModal from '../../components/AudioLockModal';
import TrackPlayer from 'react-native-track-player';
import SubscriptionModal from '../../components/SubscriptionModal';
import FooterTab from '../../components/FooterTab';
import { _logAppOpen, logCustomEvent } from '../../helpers/analyticsHelper';
import { store } from '../../store';
import { setIsSubscribed, setSubscriptionType } from '../../features/adsSlice';
import { useSelector } from 'react-redux';
import { getAvailablePurchases } from 'react-native-iap';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';
import HomeHeader from '../../components/HomeHeader'
import Authors from './component/Authors';
import LiveCountdown from './component/LiveCountdown';

const { width, height } = Dimensions.get("screen")

const appOpenUnit = 'ca-app-pub-7993937625809320/9475062543' // appOpenAdUnitId()
const interstitialUnit = 'ca-app-pub-7993937625809320/4694748154' // interstitialUnitId()

const AppOpenAds = AppOpenAd.createForAdRequest(appOpenUnit, {
  requestNonPersonalizedAdsOnly: true,
});

const interstitial = InterstitialAd.createForAdRequest(interstitialUnit, {
  requestNonPersonalizedAdsOnly: true,
});


type PropsType = NativeStackScreenProps<any>;
const HomeScreen = (props: PropsType | any) => {

  const { t } = useTranslation()

  const { navigation } = props;
  const { user_subscribed } = useSelector((state: any) => state?.adsauth)
  const { banner, upcomingEvents, isPlayingLive } = useSelector((state: any) => state?.saturdayNight)
  const adsRef = useRef<any>(undefined)
  const [adsLoaded, setAdsLoaded] = useState(false);
  const [needShowAds, setShowAds] = useState(false);
  const [loader, setLoader] = useState(true);
  const [categoryValue, setCategoryValue] = useState([]);
  const [subCategoryValue, setSubCategoryValue] = useState([]);
  const [getHomeSubCategoryValue, setGetHomeSubCategoryValue] = useState([]);
  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);
  const [showAudioLockModal, setShowAudioLockModal] = useState(shouldShowAds())
  // console.log(upcomingEvents);

  const onHandleNavigate = (categoryId: number, categoryName: string) => {
    // if (needShowAds) {
    //   showAds()
    //   return
    // }
    navigation.navigate("SeeMoreScreen", {
      categoryId: categoryId,
      categoryName: categoryName
    });
  }

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log('App has come to the foreground!');
        _logAppOpen()
        logCustomEvent("DASHBOARD_VISIT", { time: new Date().toString() })
      }
      appState.current = nextAppState;
      setAppStateVisible(appState.current);
    });

    return () => {
      subscription.remove();
    };
  }, []);


  useEffect(() => {
    _getSubsriptionType()
  }, [])

  const _getSubsriptionType = async () => {
    let body = {
      location: 'home',
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {

      const response: any = await getBanners(frmdata);
      console.log('user subscription   ===> ', response?.data);
      let resStatus = response?.data?.status;

      if (resStatus === true) {
        const data = response?.data
        // _getAvailablePurchase()
        // dispatch(setIsSubscribed(response?.data?.subscribed))
        store.dispatch(setSubscriptionType(data?.payment_gateway_type))
        if (data?.subscribed === false && data?.payment_gateway_type !== '' && data?.payment_gateway_type === '2') {
          _getAvailablePurchase()
        }
      } else {
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
    }
  };

  const _getAvailablePurchase = async () => {
    getAvailablePurchases().then(res => {
      // console.log("getAvailablePurchases ==> ", res);

      if (res.length > 0) {

        const last = res[res.length - 1];
        const transactionId = last.transactionId;
        const productId = last.productId;
        let autoRenewing = false;
        if (last.store === 'google') {
          // Android subscription info
          autoRenewing = last.isAutoRenewing ?? false;
        }
        _getSubscriptionStatus(
          transactionId,
          autoRenewing,
          res,
          productId
        );
      } else {
        _getSubscriptionStatus("", false, res, '')
      }
    }).finally(() => {
    })
  }

  const _getSubscriptionStatus = (transaction_id?: any, autorenew?: boolean, purchase_data?: any, subscription_plan?: string) => {
    const param = {
      transaction_id: transaction_id ?? "",
      autorenew: autorenew ?? false,
      gateway_details: JSON.stringify(purchase_data),
      subscription_plan: subscription_plan
    }
    // console.log(param);

    getSubscriptionStatus(param).then((res: any) => {
      if (res?.data?.status) {
        store.dispatch(setIsSubscribed(res?.data?.subscriptionStatus))
      }
    }).finally(() => setLoader(false))
  }

  useEffect(() => {

    if (appStateVisible === "active") {
      updateLastAppUseData()
    }
  }, [appStateVisible])


  const updateLastAppUseData = async () => {
    const param = {
      app_version: VersionInfo.appVersion.toString()
    }
    // console.log(param);    
    const response: any = await updateLastAppuseDataApi(param)
  }


  useEffect(() => {

    const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      setAdsLoaded(true);
      showAds()
    });
    _load_INTERSTITIAL_ADS()
    // _load_APP_OPEN_ADS()


    return unsubscribe;
  }, [user_subscribed]);

  const showAds = async () => {
    if (shouldShowAds()) {
      setShowAds(true)

      // const showedInterstitial = await isFirstLoginAdsShowed()
      // console.log('showedInterstitial  ', showedInterstitial);

      setTimeout(() => {
        // _show_INTERSTITIAL_ADS()
      }, 5000);
    }
  }

  const _load_APP_OPEN_ADS = () => {
    try {
      AppOpenAds.load();
    } catch (error) {
      // alert("AppOpenAds loading error ===> ", error);
    }
  }

  const _load_INTERSTITIAL_ADS = () => {
    try {
      interstitial.load();
    } catch (error) {
      // alert("interstitial loading error ===> ", error);
    }
  }

  const _show_INTERSTITIAL_ADS = () => {

    setTimeout(async () => {
      try {
        await interstitial.show()
        await setFirstLoginAdsShowed()
        // setShowAds(false)
      } catch (error) {
        console.log('====================================');
        console.log(error);
        console.log('====================================');
        // alert("interstitial error ===> ", error);
      }
    }, 1000);
  }

  const _show_APP_OPEN_ADS = () => {
    setTimeout(async () => {
      try {
        await AppOpenAds.show()
        // setShowAds(false)
      } catch (error) {
        console.log("AppOpenAds error ===> ", error);
      }

    }, 5000);
  }


  const onHandleProfile = async () => {
    // if (needShowAds) {
    //   showAds()
    //   return
    // }
    navigation.navigate('ProfileScreen');
  }

  const isFocused = useIsFocused();

  useEffect(() => {
    handleHomeDetails();
    handleGetHomeData();
  }, [isFocused]);

  const handleGetHomeData = async () => {
    let body = {
      sub_category_id: '',
      page: 1,
      home: 1,
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await getHomeData(frmdata);
      // //console.log('my data home', response?.data);
      const resStatus = response?.data?.status;

      if (resStatus === true) {
        // setCategoryValue(response?.data?.details);
        setGetHomeSubCategoryValue(response?.data?.details);
        // console.log('home------->', JSON.stringify(response?.data?.details));
        setSubCategoryValue(response?.data?.details);

        setLoader(false);
        // ToastAndroid.show(
        //   response?.data?.message,
        //   ToastAndroid.SHORT,
        // );
      } else {
        setLoader(false);
        // //console.log(response.data.message);
        // toastMessageFunction(response.data.message);
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  };

  const handleHomeDetails = useCallback(async () => {
    let body = {
      page: 1,
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await homeApi(frmdata);
      // //console.log('my data home', response?.data);
      const resStatus = response?.data?.status;
      // //console.log('home api', response?.data);

      if (resStatus === true) {
        setCategoryValue(response?.data?.details);
        // //console.log(response?.data?.details[0]?.sub_category);
        // setLoader(false);
        // ToastAndroid.show(
        //   response?.data?.message,
        //   ToastAndroid.SHORT,
        // );
      } else {
        setLoader(false);
        // //console.log(response.data.message);
        // toastMessageFunction(response.data.message);
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  }, [categoryValue]);

  const storyDetails = (storyId: number) => {
    // if (needShowAds) {
    //   showAds()
    //   return
    // }
    logCustomEvent("STORY_CLICK", { storyId: storyId + "" })
    navigation.navigate("StoryDetails", {
      storyId: storyId,
      fromScreen: "home"
    })
  }

  const onHandleSubCategory = useCallback((value: any, name: string) => {
    // //console.log('onHandleSubCategory', getHomeSubCategoryValue);
    if (name === 'For You') {
      // //console.log('onHandleSubCategory', getHomeSubCategoryValue);
      setSubCategoryValue(getHomeSubCategoryValue);
    }
    else {
      setSubCategoryValue(value && value);

    }
  }, [getHomeSubCategoryValue]);

  const onPressBannerSeries = (series_id: number) => {
    // if (needShowAds) {
    //   showAds()
    //   return
    // }
    logCustomEvent("STORY_CLICK_FROM_BANNER", { storyId: series_id + "" })
    navigation.navigate("StoryDetails", {
      storyId: series_id,
      autoStartPlay: true,
      fromScreen: "home"
    })
  }

  const redirectoSaturdayNight = () => {
    if (isPlayingLive) {
      navigation.navigate("SaturdayNightLive")
    } else {
      navigation.navigate("SaturdayNight")
    }
  }

  return (
    <View style={styles.mainContainer} >
      {/* <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}> */}
      {loader &&
        <LoaderComponent />
      }
      <HomeHeader showDrawer showGlobe />
      {/* <View>
        <Header categoryEvent={true} onBackPress={onHandleProfile} categoryDetails={categoryValue} />
      </View> */}
      <View style={{ marginTop: 10 }}>
        {categoryValue &&
          <Category categoryDetails={categoryValue && categoryValue} subCategoryArray={onHandleSubCategory} />
        }
      </View>
      <BannerAds add_id={"ca-app-pub-7993937625809320/8111248986"} />

      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 80, paddingTop: 20 }} >
        <Slider
          onPressPlay={(series_id) => onPressBannerSeries(series_id)}
        />
        <TouchableOpacity style={{ marginTop: 25 }} onPress={redirectoSaturdayNight}>

          <LiveCountdown
            startDateTime={upcomingEvents?.saturday_night_date ? upcomingEvents?.saturday_night_date : '2026-01-01T22:00:00'}
            duration={upcomingEvents?.total_duration ? upcomingEvents?.total_duration : "00:20:14"}
          // startDateTime={'2026-01-17T22:31:00'}
          // duration={"00:1:00"}
          />
          {
            banner &&
            <FastImage source={{ uri: banner }} style={{ width: "100%", height: 160 }} resizeMode='stretch' />
          }
        </TouchableOpacity>
        <Authors />
        {subCategoryValue.map((item, index) => {
          return (
            <View key={index} style={{ marginTop: 17 }}>
              <View style={{ alignItems: 'center', marginHorizontal: 20, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700', }}>{item?.name}</Text>
                {item?.see_more === true &&
                  <TouchableOpacity onPress={() => onHandleNavigate(item.id, item.name)}>
                    <Text style={{ color: '#FF0000', fontSize: 12, fontWeight: '500' }}>{t("home_see_more")}</Text>
                  </TouchableOpacity>
                }
              </View>
              <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', marginHorizontal: 15 }}>

                  {item?.series.map((story: any, indexVal: number) => {
                    return (
                      <TouchableOpacity onPress={() => storyDetails(story.id)} key={indexVal} style={{ marginHorizontal: 5, }}>
                        <View>
                          {
                            story.image2 &&
                            <FastImage
                              source={{ uri: story.image2, priority: FastImage.priority.high }}
                              style={{ width: 122, height: 121, borderRadius: 8 }}
                            />
                            // <Image
                            //   source={{ uri: story.image2 }}
                            //   style={{ width: 122, height: 121, borderRadius: 8 }}
                            // />
                          }
                        </View>
                        <View style={{ marginTop: 13, width: 122 }}>
                          <Text style={{ color: '#fff', fontSize: 12 }} numberOfLines={1} >{story.name}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 10, }}>
                          <View style={{
                            paddingHorizontal: 9, paddingVertical: 4, borderWidth: 1,
                            borderColor: '#3C3C3C', borderRadius: 30, backgroundColor: '#191919'
                          }}>
                            <Text style={{ color: '#706F6F', fontSize: 10 }}>{story.playes} Play{story?.playes > 1 ? 's' : ''}</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    )
                  }
                  )}
                </View>
              </ ScrollView>
            </View>
          )
        })}
      </ScrollView>
      <UpdateModal />
      {
        shouldShowAds() &&
        <SubscriptionModal />
      }
      <FooterTab />
      {/* {
          showAudioLockModal &&
          <AudioLockModal
            showClose={true}
            audioPlay={false}
            onClose={() => setShowAudioLockModal(false)}
            onPressSubScribe={async () => {
              // await TrackPlayer.stop()
              // await TrackPlayer.reset()
              setShowAudioLockModal(false)
              navigation.navigate('Plan');
            }}
          />
        } */}
      {/* </ImageBackground> */}
    </View>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#000'
  },
  image: {
    flex: 1,
    backgroundColor: '#000'
  },
  categoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 17,
    alignItems: 'center',
    justifyContent: 'center'
  },
  categoryStyle: { marginRight: 5, paddingHorizontal: 13, borderRadius: 30, alignItems: 'center' },
  activeCategory: { backgroundColor: '#FF0000' },
  deactiveCategory: { backgroundColor: '#FF0000' },

  text: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold'
  }

});

export default React.memo(HomeScreen);