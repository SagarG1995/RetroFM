import { View, StyleSheet, Image, Dimensions, ToastAndroid, TouchableOpacity, Text, FlatList, Animated, Platform } from 'react-native'
import React, { FC, useEffect, useRef, useState } from 'react'
// import { SliderBox } from "react-native-image-slider-box";
import AntDesign from 'react-native-vector-icons/AntDesign'
import { getBanners } from '../../Util';
import { useDispatch, useSelector } from 'react-redux';
import { setAppVersion, setPaymentAudioData } from '../../features/userSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Carousel from 'react-native-reanimated-carousel';
// import Carousel from 'react-native-snap-carousel';
import { setAdsUnitID, setIsSubscribed, setSubscriptionType } from '../../features/adsSlice';
import FastImage from '@d11/react-native-fast-image';
import { setBanner, setSaturdayNightPaymentAudioData, setUpcomingEvents } from '../../features/saturdayNightSlice';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const Slider: FC<{
  onPressPlay: (data: any) => void
}> = ({ onPressPlay }) => {

  const { ads_unitID } = useSelector((state: any) => state?.adsauth)
  const [bannerImage, setBannerImage] = useState([]);
  const carouselRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0)

  const dispatch = useDispatch();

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
        setBannerImage(formattedBanners);


        // ----------------------- set app ads data -----------------------
        // const appAds = response?.data?.appads;
        // if (appAds) {
        //   dispatch(setAdsUnitID({
        //     app_open:{
        //       app_open_ad_unit: appAds?.app_open_ad
        //     },
        //     home_page: {
        //       banner_ad_unit: appAds?.banner_ad_home_page || 'ca-app-pub-7993937625809320/7609959297',
        //       interstial_ad_unit: appAds?.interstial_ad_home_page || 'ca-app-pub-7993937625809320/6837360727',
        //     },
        //     library_page: {
        //       banner_ad_unit: appAds?.banner_ad_library_page || 'ca-app-pub-7993937625809320/7609959297',
        //     },
        //     story_details_page: {
        //       banner_ad_unit: appAds?.banner_ad_story_details_page || 'ca-app-pub-7993937625809320/7609959297',
        //       banner_player_ad_unit: appAds?.banner_ad_player_page || 'ca-app-pub-7993937625809320/7609959297',
        //       rewarded_first: appAds?.rewarded_ad_player_1st || 'ca-app-pub-7993937625809320/8425774561',
        //       rewarded_second: appAds?.rewarded_ad_player_2nd || 'ca-app-pub-7993937625809320/8425774561',
        //     },
        //   }))
        // }

        // ------------  set satureday night data -------------
        const saturdayNight = response?.data?.saturday_night;

        dispatch(setSaturdayNightPaymentAudioData({
          payment_audio_file: saturdayNight?.payment_audio_file || "",
          payment_audio_file_time: saturdayNight?.payment_audio_file_time || "2:15:0",
          payment_audio_image: saturdayNight?.payment_audio_image || ""
        }))
        dispatch(setBanner(saturdayNight?.saturday_night_banner || null));
        dispatch(
          setUpcomingEvents(
            saturdayNight?.upcomming
              ? {
                ...saturdayNight.upcomming,
                saturday_night_date: saturdayNight.saturday_night_date,
                // saturday_night_date: "2026-01-11T15:53:00"
              }
              : null
          )
        );
        // ________________ Set App Version ___________________
        dispatch(setAppVersion({
          app_version: Platform.OS === "android" ? response?.data?.android_version : response?.data?.ios_version,
          update_title: response?.data?.update_title,
          update_description: response?.data?.update_description,
          update_btn_title: response?.data?.update_button_text
        }))
        // console.log('response?.data?.payment_audio_file ',response?.data?.payment_audio_file);

        dispatch(setPaymentAudioData({
          payment_audio_file: response?.data?.payment_audio_file,
          payment_audio_image: response?.data?.home_page_promotional_banner ?? "",
          payment_audio_file_time: response?.data?.payment_audio_file_time ?? "2:15:0"
        }))
        dispatch(setIsSubscribed(response?.data?.subscribed))
        dispatch(setSubscriptionType(response?.data?.payment_gateway_type))

        await AsyncStorage.setItem("updated_app_version", Platform.OS === "android" ? response?.data?.android_version : response?.data?.ios_version)

        let ad_units = { ...ads_unitID }
        if (response?.data?.player_ad_unites) {
          ad_units = {
            ...ad_units,
            rewardedAds: {
              f_ads_unit: response?.data?.player_ad_unites?.first ?? ads_unitID?.rewardedAds?.f_ads_unit,
              l_ads_unit: response?.data?.player_ad_unites?.last ?? ads_unitID?.rewardedAds?.l_ads_unit
            }
          }

          dispatch(setAdsUnitID(ad_units))
        }


      } else {
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
    }
  };


  useEffect(() => {
    handelBannerImage();
  }, []);

  const onSnapToItem = (index: number) => {
    setCurrentIndex(index)
  }

  // console.log(bannerImage);

  const renderBannerItem = ({ item, index }: any) => {
    // console.log("renderBannerItem" ,item);

    return (
      <TouchableOpacity style={styles.bannerImageContainer}
        // onPress={() => onPressPlay(item.series_id)}
        onPress={() => {
          if (item.series_id > 0) {
            onPressPlay(item.series_id)
          }
        }}
      >
        {/* <Image
          source={{ uri: item.banner_image }}
          style={styles.image}
          resizeMode="cover"
        /> */}
        <FastImage
          source={{ uri: item.banner_image, priority: FastImage.priority.high }}
          style={styles.image}
          resizeMode="stretch"
        />
        {
          item.series_id > 0 &&
          <View style={styles.playBtn}>
            <AntDesign name="play" color={"#fff"} size={55} />
          </View>
        }

      </TouchableOpacity>
    )
  }

  if (bannerImage.length == 0) {
    return null
  }

  return (
    <View style={[styles.container]}>
      <Carousel
        loop
        width={screenWidth}
        height={300}
        autoPlay={true}
        data={bannerImage}
        scrollAnimationDuration={1000}
        onSnapToItem={onSnapToItem}
        renderItem={renderBannerItem}
      />
      {
        (bannerImage.length == 1) ?
          <></>
          :
          <View style={[styles.paginationContainer]}>
            {
              bannerImage.map((_, i) => {
                return (
                  <Animated.View
                    key={i}
                    style={[styles.dots, (currentIndex == i) && { backgroundColor: "#ff0000" }]}
                  />

                );
              })
            }
          </View>
      }
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: 300,
    // backgroundColor: '#fff'
  },
  bannerImageContainer: {
    width: screenWidth,
    height: 300,
    // margin: 10,
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: '100%',
  },
  paginationContainer: {
    position: 'absolute',
    flexDirection: 'row',
    bottom: 13,
    alignSelf: 'center',
    justifyContent: 'center',
  },
  dots: {
    height: 12,
    width: 12,
    backgroundColor: "#90A4AE",
    marginHorizontal: 10,
    borderRadius: 20,
  },
  playBtn: {
    position: 'absolute',
    bottom: '40%',
    left: '45%',
    alignItems: 'center',
    justifyContent: 'center'
  }
});

export default React.memo(Slider);