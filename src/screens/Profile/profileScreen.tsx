import { View, Text, StyleSheet, Image, Alert, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import BackGroundImage from "../../../assets/images/background-image.png";
import profileBackground from "../../../assets/images/profile-background.png";
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Header from '../../components/Header';
import { HomeStackParamList } from '../../components/Navigation/tabNavigation';
import { getFavouriteSeries, updateProfile } from '../../Util';
import { useDispatch, useSelector } from 'react-redux';
import LoaderComponent from '../../components/Loader/loaderComponent';
import ImagePicker from 'react-native-image-crop-picker';
import { setUser } from '../../features/userSlice';
import AntDesign from 'react-native-vector-icons/AntDesign'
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

const ProfileScreen: FC<{
  navigation: NativeStackScreenProps<HomeStackParamList>;
  route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }: any) => {

  const {t} = useTranslation()
  // const route = useRoute();
  const { token, user } = useSelector((state: any) => state.userauth);
  // const { categoryId, categoryName } = route.params;  
  const [libraryDetails, setLibraryDetails] = useState([]);
  const [loader, setLoader] = useState(true);
  const [image, setImage] = useState(null);

  const dispatch = useDispatch();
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
    }
  }

  const showAds = async () => {
    if(shouldShowAds()){
      setTimeout(async () => {
        try {
          await interstitial.show()
        } catch (error) {       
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
        // ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  };

  const openImagePicker = () => {

    navigation.navigate("UpdateProfile")

    return

    Alert.alert("Select options", "Please select a upload options.",[
      {
        text: 'Open Gallery',
        onPress: () => openGallery(),
      },
      {
        text: 'Open Camera',
        onPress: () => openCamera(),
      },
    ])

   
  }

  const openGallery = () => {
    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: false
    }).then((imageObj: any) => {
      console.log("imageObj ", imageObj);
      setImage(imageObj)
    }, err => {
      console.log(err);
    })
  }

  const openCamera = () => {
    ImagePicker.openCamera({
      width: 300,
      height: 400,
      cropping: false
    }).then((imageObj: any) => {
      console.log("imageObj ", imageObj);
      setImage(imageObj)
    }, err => {
      console.log(err);
    })
  }

  useEffect(() => {
    updateProfilePhoto()
  }, [image])
  
  const updateProfilePhoto = async () => {
    
    console.log("updateProfilePhoto ==>", image);
    

    if (image == null) {
      console.log((1))
      // ToastAndroid.show("Please select an image", ToastAndroid.SHORT);
      return
    }

    const file_name = user.name.replace(" ", "")

    const frmdata = new FormData();

    frmdata.append('profile_image', {
      uri: image.path,
      type: 'image/jpg',
      name: file_name + '.jpg',
    });

    // console.log(JSON.stringify(frmdata));

    try {
      const response: any = await updateProfile(frmdata);

      const resStatus = response?.data?.status;
      if (resStatus) {
        dispatch(setUser(response?.data?.details))
        ToastAndroid.show("Image Uploaded.", ToastAndroid.SHORT);
      }
      // console.log('====================================');
      // console.log(response);
      // console.log('====================================');

    } catch (error) {

      console.log(error);
    }
  };

  const storyDetails = (storyId: number) => {
    //console.log(storyId);
    logCustomEvent("STORY_CLICK", { storyId: storyId + "" })
    navigation.navigate("StoryDetails", {
      storyId: storyId
    })
  }

  const onHandleProfile = () => {
    //console.log('onHandleProfile');
    navigation.navigate('SettingScreen');
  }
  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {loader &&
          <LoaderComponent />
        }
        <HomeHeader showSearch={false} showBack showSetting />
        {/* <View>
          <Header categoryEvent={false} backEvent={true} setting={true} onSettingPress={onHandleProfile} onBackPress={() => navigation.goBack()} />
        </View> */}
        <View>

          <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 180 }}>
            <View >
              <Image source={profileBackground} style={styles.wrapperImage} />
            </View>


            <View style={{ flexDirection: 'row', marginLeft: 15, marginTop: -15 }}>
              <View>
                <Image
                  source={{ uri: user.image }}
                  style={{ width: 80, height: 80, borderRadius: 50 }}
                />
                <TouchableOpacity style={{position: 'absolute', right: -12, top: 5, backgroundColor: '#fff', padding: 5, borderRadius: 20, zIndex: 9999}} onPress={openImagePicker}>
                  <AntDesign name="edit" size={20} color={"#000"}  />
                </TouchableOpacity>
              </View>

              {/* <View style={{backgroundColor:'red',}}> */}
                <View style={{ marginLeft: 20, paddingTop: 22}}>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500' }}>{user.name}</Text>
                </View>
                {/* <View style={{ flexDirection: 'row', marginTop: 15 }}>
                  <TouchableOpacity style={{ borderColor: '#3C3C3C', marginLeft: 5, backgroundColor: '#FF0000', paddingHorizontal: 13, paddingVertical: 6, borderRadius: 30 }}>
                    <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>Edit Profile</Text>
                  </TouchableOpacity>
                </View> */}

              {/* </View> */}

            </View>

            <View style={{ marginTop: 22, marginBottom: 15, }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 22 }}>{t("profile_page_heading")}</Text>
            </View>
            <BannerAds />
            {libraryDetails && libraryDetails.map((story: any, index: number) => {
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
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '400' }}>{story?.description.length < 133
                        ? `${story?.description}`
                        : `${story?.description.substring(0, 130)}...`}</Text>
                    </View>
                  </View>
                </TouchableOpacity>


              )
            }
            )}



          </ScrollView>
          

        </View>


      </ImageBackground>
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
  },
  wrapperImage: {
    width: screenWidth,
    height: 125,
    resizeMode: 'cover',
    overflow:'hidden'
  },

});

export default React.memo(ProfileScreen);