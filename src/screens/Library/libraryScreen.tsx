import { View, Text, StyleSheet, Image, TouchableOpacity, ImageBackground, ScrollView, Dimensions } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import BackGroundImage from "../../../assets/images/background-image.png";
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Header from '../../components/Header';
import { HomeStackParamList } from '../../components/Navigation/tabNavigation';
import { getFavouriteSeries } from '../../Util';
import LoaderComponent from '../../components/Loader/loaderComponent';
import UpdateModal from '../../components/UpdateModal';
import BannerAds from '../../components/BannerAds';
import { interstitialUnitId, shouldShowAds } from '../../helpers/ads';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
import FooterTab from '../../components/FooterTab';
import { logCustomEvent } from '../../helpers/analyticsHelper';
import { useTranslation } from 'react-i18next';
import HomeHeader from '../../components/HomeHeader';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;


const interstitialUnit = interstitialUnitId()
const interstitial = InterstitialAd.createForAdRequest(interstitialUnit, {
  requestNonPersonalizedAdsOnly: true,
});

const LibraryScreen: FC<{
  navigation: NativeStackScreenProps<HomeStackParamList>;
  route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }: any) => {

  const { t } = useTranslation()

  const [libraryDetails, setLibraryDetails] = useState<any>(null);
  const [loader, setLoader] = useState(true);
  const isFocused = useIsFocused();

  useFocusEffect(() => {

    const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      showAds()
    });
    _load_INTERSTITIAL_ADS()

    return unsubscribe;
  });

  const _load_INTERSTITIAL_ADS = () => {
    try {
      interstitial.load();
    } catch (error) {
      // alert("interstitial loading error ===> ", error);
    }
  }

  const showAds = async () => {
    if (shouldShowAds()) {
      setTimeout(async () => {
        try {
          await interstitial.show()
          // setShowAds(false)
        } catch (error) {
          // alert("interstitial error ===> ", error);
        }
      }, 1000);
    }
  }

  useEffect(() => {
    getDataFavouriteSeries();

  }, [isFocused]);


  const getDataFavouriteSeries = async () => {
    let body = {
      page: 1
    };

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }

    try {
      const response: any = await getFavouriteSeries(frmdata);

      const resStatus = response?.data?.status;

      if (resStatus === true) {
        // setCategoryValue(response?.data?.details);
        //console.log('Library', response?.data);
        setLibraryDetails(response?.data?.details);
        // setSubCategoryValue(response?.data?.details);
        setLoader(false);
        // ToastAndroid.show(
        //   response?.data?.message,
        //   ToastAndroid.SHORT,
        // );
      } else {
        setLoader(false);
        // //console.log(response.data.message);
        // toastMessageFunction(response.data.message);
        setLibraryDetails([]);
        // ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  };

  const storyDetails = (storyId: number) => {
    //console.log(storyId);
    logCustomEvent("STORY_CLICK", { storyId: storyId + "" })
    navigation.navigate("StoryDetails", {
      storyId: storyId,
      fromScreen: "library"
    })
  }

  const onHandleProfile = () => {
    //console.log('onHandleProfile');
    navigation.navigate('SettingScreen');
  }
  // //console.log('libraryDetails', libraryDetails.length);
  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {loader &&
          <LoaderComponent />
        }
        <HomeHeader showBack />
        {/* <View>
          <Header rightParam={false} />
        </View> */}


        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}>

          <View style={{ marginTop: 12, marginBottom: 15 }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 22 }}>{t("library_heading")}</Text>
          </View>
          <BannerAds add_id='ca-app-pub-7993937625809320/2171353135' />
          {libraryDetails &&
           libraryDetails.map((story: any, index: number) => {
            //console.log(story);
            return (
              <TouchableOpacity onPress={() => storyDetails(story.id)} key={index} style={{ marginHorizontal: 20, flexDirection: 'row', paddingVertical: 11, borderBottomColor: '#262626', borderBottomWidth: 2 }}>
                <View style={{}}>
                  <Image
                    source={{ uri: story?.image2 }}
                    style={{ width: 120, height: 120, borderRadius: 8 }}
                  />
                </View>
                <View style={{ marginLeft: 17, width: '60%', }}>
                  <View><Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{story?.name}</Text></View>
                  <View style={{ marginTop: 7, flexDirection: 'row', }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#1B8600', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 30 }}>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{story?.average_rating}</Text>
                      <FontAwesome name="star" color={"#FFC700"} style={{ fontSize: 12, marginLeft: 5 }} />
                    </View>
                  </View>
                  <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingRight: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>{story?.playes} Plays</Text></View>

                    <View style={{ paddingHorizontal: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>{story?.total_episode} Episode</Text></View>
                  </View>
                  <View style={{ width: '100%', marginTop: 8 }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '400' }}>{story?.description?.length < 133
                      ? `${story?.description}`
                      : `${story?.description?.substring(0, 130)}...`}</Text>
                  </View>
                </View>
              </TouchableOpacity>


            )
          }
          )}

          {
            libraryDetails &&
            libraryDetails.length === 0 && (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center',}}>
                <Text style={{ color: '#fff' }}>No data found!</Text>
              </View>
            )
          }

        </ScrollView>
      </ImageBackground>

      <UpdateModal />
      <FooterTab />
    </View>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  image: {
    flex: 1,
  }
});

export default React.memo(LibraryScreen);