import { View, Text, StyleSheet, Image, TextInput, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid, Keyboard, FlatList } from 'react-native'
import React, { FC, useEffect, useState } from 'react';
import BackGroundImage from "../../../assets/images/background-image.png";
import SearchBck from "../../../assets/icons/searchBck.svg";
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Header from '../../components/Header/header';
import { HomeStackParamList } from '../../components/Navigation/tabNavigation';
import { fetchSearchSeries, getAllCategoriesData } from '../../Util';
import LoaderComponent from '../../components/Loader/loaderComponent';
import UpdateModal from '../../components/UpdateModal';
import { interstitialUnitId, shouldShowAds } from '../../helpers/ads';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import FooterTab from '../../components/FooterTab';
import FastImage from '@d11/react-native-fast-image';
import { logCustomEvent } from '../../helpers/analyticsHelper';
import { useTranslation } from 'react-i18next';
import HomeHeader from '../../components/HomeHeader';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const interstitialUnit = interstitialUnitId()
const interstitial = InterstitialAd.createForAdRequest(interstitialUnit, {
  requestNonPersonalizedAdsOnly: true,
});

type PropsType = NativeStackScreenProps<HomeStackParamList, 'SeeMoreScreen'>;
const SearchScreen = (props: PropsType) => {

  const { t } = useTranslation()
  // const { navigation } = props;
  const navigation = useNavigation<any>()
  const paramsSearchtext = useRoute<any>()?.params?.searchtext

  const [searchlValue, setSearchlValue] = useState('');
  const [isFocused, setIsFocused] = useState('searchlValue');
  const [searchlValueData, setSearchlValueData] = useState([]);
  const [categories, setCategories] = useState([])
  const [loader, setLoader] = useState(false);

  useEffect(() => {
    if (paramsSearchtext !== "" && paramsSearchtext !== undefined) {
      setSearchlValue(paramsSearchtext)
      handleSearchData(paramsSearchtext)
    }
  }, [paramsSearchtext])

  useFocusEffect(() => {
    const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      // showAds()
    });
    // _load_INTERSTITIAL_ADS()

    return unsubscribe;
  });

  useEffect(() => {
    _getCategories()
  }, [])

  const _load_INTERSTITIAL_ADS = () => {
    try {
      interstitial.load();
    } catch (error) {
      // alert("interstitial loading error ===> ", error);
    }
  }

  const showAds = async () => {
    if (shouldShowAds()) {
      setTimeout(() => {
        _show_INTERSTITIAL_ADS()
      }, 1000);
    }
  }

  const _show_INTERSTITIAL_ADS = () => {

    setTimeout(async () => {
      try {
        await interstitial.show()
        // setShowAds(false)
      } catch (error) {
        // alert("interstitial error ===> ", error);
      }
    }, 1000);
  }

  const _getCategories = () => {
    setLoader(true)
    getAllCategoriesData().then((res: any) => {
      const data = res?.data?.details ?? []
      setCategories(data)
    }).catch(err => {

    }).finally(() => {
      setLoader(false)
    })
  }

  const handleSearchData = async (search = null) => {
    Keyboard.dismiss()
    setLoader(true);
    let body = {
      search_text: search ?? searchlValue,
      page: 1,
    };
    console.log(body);

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }

    logCustomEvent("SEARCH_FOR", {
      searchValue: searchlValue + ""
    })

    try {
      const response: any = await fetchSearchSeries(frmdata);
      const resStatus = response?.data?.status ?? false;
      console.log('search', response?.data);

      if (resStatus === true) {
        setSearchlValueData(response?.data?.series);
        setLoader(false);
      } else {
        setLoader(false);
        setSearchlValueData([]);
        ToastAndroid.show(response?.data?.message ?? "Something went wrong", ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      console.log(error);
    }
    finally {
      setLoader(false);
    }
  };

  const storyDetails = (storyId: number) => {
    //console.log(storyId);
    logCustomEvent("STORY_CLICK", { storyId: storyId + "" })
    navigation.navigate("StoryDetails", {
      storyId: storyId,
      fromScreen: "search"
    })
  }
  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {loader &&
          <LoaderComponent />
        }
        {/* <View>
          <Header rightParam={false} />
        </View> */}
        <HomeHeader showSearch={false} showBack />


        {/* <Image source={SearchBackground} style={styles.wrapperImage} /> */}

        <View style={{ marginHorizontal: 22, marginTop: 14, marginBottom: 14 }}>
          <View style={isFocused === 'searchlValue' || searchlValue !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
            <View style={{
              backgroundColor: '#1A1A1A', justifyContent: 'space-between', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
            }}>

              <View style={{ width: '80%', paddingLeft: 10 }}>
                <TextInput
                  style={styles.input}
                  onChangeText={(text) => setSearchlValue(text)}
                  value={searchlValue}
                  // onFocus={() => handleFocus('searchlValue')}
                  // onBlur={() => handleBlur('searchlValue')}
                  placeholderTextColor="#3C3C3C"
                  placeholder={t('search_field1')}
                  keyboardType="default"
                />
              </View>
              <TouchableOpacity onPress={() => handleSearchData()} style={{ marginRight: 19, flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="search" color={"#FF0000"} style={{ fontSize: 24, marginLeft: 5 }} />

              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 180, }}>

          {searchlValueData && searchlValueData?.map((story: any, index: number) => {
            //console.log(story);
            return (
              <TouchableOpacity onPress={() => storyDetails(story.id)} key={index} style={{ marginHorizontal: 20, flexDirection: 'row', paddingVertical: 11, borderBottomColor: '#262626', borderBottomWidth: 2 }}>
                <View style={{}}>
                  <Image
                    source={{ uri: story.image2 }}
                    style={{ width: 122, height: 121, borderRadius: 8 }}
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
                    <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingRight: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>{story?.playes} Play{story?.playes > 1 ? 's' : ''}</Text></View>
                    <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingHorizontal: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>{story.duration}</Text></View>

                    <View style={{ paddingHorizontal: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>{story.days_ago}</Text></View>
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

          <View>
            <FlatList
              data={categories}
              keyExtractor={(item, index) => index+""}
              numColumns={2}
              columnWrapperStyle={{
                justifyContent: 'space-between'
              }}
              renderItem={({item, index}: any) => 
                <TouchableOpacity key={index + "_"} style={styles.categorybtn} onPress={() => {
                  navigation.navigate("SeeMoreScreen", {
                    categoryId: item?.id,
                    categoryName: item?.name
                  });
                }} >
                  <View style={styles.catImage}>
                  <FastImage
                    source={{ uri: item.image, priority: FastImage.priority.high }}
                    style={{ width: '60%', height: "60%" }}
                    resizeMode='contain'
                  />
                  </View>
                  <Text style={{ color: '#fff', fontSize: 12, marginTop: 5, textAlign: 'center' }}>{item?.name}</Text>
                </TouchableOpacity>
              }
              ItemSeparatorComponent={() => <View style={{marginTop: 25}} /> }
              contentContainerStyle={{
                paddingHorizontal: 55
              }}
              style={{
                marginTop: 15
              }}
            />

            {/* <View style={{ flexDirection: 'row', flexWrap: 'wrap', }}>
              {
                categories && categories.map((item: any, index: number) =>
                  <TouchableOpacity key={index + "_"} style={styles.categorybtn} onPress={() => {

                    navigation.navigate("SeeMoreScreen", {
                      categoryId: item?.id,
                      categoryName: item?.name
                    });
                  }} >
                    <FastImage
                      source={{ uri: item.image, priority: FastImage.priority.high }}
                      style={{ flex: 1, borderRadius: 8 }}
                      resizeMode='contain'
                    />
                    <Text style={{ color: '#fff', fontSize: 12, marginTop: 5, marginLeft: 5 }}>{item?.name}</Text>
                  </TouchableOpacity>
                )
              }
            </View> */}
          </View>
          {/* <View style={{ justifyContent: 'center', alignItems: 'center', flex: 1, }}>
            {searchlValueData.length === 0 &&
              <View>
                <Image source={require("../../../assets/icons/searchBck.png")} style={{ width: 150, height: 150, alignSelf: 'center' }} />
                <Text style={{ color: '#fff', alignSelf: 'center', fontSize: 16, fontWeight: '600' }}>Find something</Text>
              </View>
            }
          </View> */}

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
  },
  categorybtn:{
    maxWidth: 105
  },
  catImage:{
    width: (screenWidth - 90)/3,
    height: (screenWidth - 90)/3,
    borderRadius: 35,
    backgroundColor: "#191919",
    justifyContent: 'center',
    alignItems: 'center'
  },
  input: {
    width: '100%',
    color: '#fff',
    fontSize: 14,
    height: 53
  },
  borderActiveColor: {
    paddingBottom: 2.5, borderTopWidth: 0.6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#FF0000', backgroundColor: '#FF0000', borderRadius: 30,
  },
  borderctiveColor: {
    paddingBottom: 2.5, borderTopWidth: 0.6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#57575745', backgroundColor: '#57575745', borderRadius: 30,
  },

});

export default React.memo(SearchScreen);