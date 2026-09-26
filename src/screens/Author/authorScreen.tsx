import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import BackGroundImage from "../../../assets/images/background-image.png";
import profileBackground from "../../../assets/images/author-background.png";
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Header from '../../components/Header';
import { HomeStackParamList } from '../../components/Navigation/tabNavigation';
import { getAuthorData, getFavouriteSeries } from '../../Util';
import { useDispatch, useSelector } from 'react-redux';
import LoaderComponent from '../../components/Loader/loaderComponent';
import FooterTab from '../../components/FooterTab';
import { logCustomEvent } from '../../helpers/analyticsHelper';
import { useTranslation } from 'react-i18next';
import HomeHeader from '../../components/HomeHeader';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;
const AuthorScreen: FC<{
  navigation: NativeStackScreenProps<HomeStackParamList>;
  route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }) => {
  // const route = useRoute();
  const { token, user } = useSelector((state: any) => state.userauth);
  const { authorId } = route.params;
  // //console.log('authorId---------------------------->', authorId)
  const [authorDetails, setAuthorDetails] = useState([]);
  const [libraryDetails, setLibraryDetails] = useState([]);

  const [loader, setLoader] = useState(true);

  const {t} = useTranslation()
  const dispatch = useDispatch();

  const isFocused = useIsFocused();

  useEffect(() => {
    getAuthorFunction();
  }, [isFocused]);

  const getAuthorFunction = async () => {
    let body = {
      authorId: authorId,
      page: 1
    };

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }

    try {
      const response: any = await getAuthorData(frmdata);

      const resStatus = response?.data?.status;

      if (resStatus === true) {
        // setCategoryValue(response?.data?.details);
        // //console.log('author', response?.data);
        setAuthorDetails(response?.data);
        setLibraryDetails(response?.data?.stories);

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

  const storyDetails = (storyId: number) => {
    // //console.log(storyId);
    logCustomEvent("STORY_CLICK", { storyId: storyId + "" })
    navigation.push("StoryDetails", {
      storyId: storyId
    })
  }

  const onHandleProfile = () => {
    // //console.log('onHandleProfile');
    navigation.navigate('SettingScreen');
  }

  // //console.log('----------->', authorDetails?.image);
  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {loader &&
          <LoaderComponent />
        }
        <HomeHeader showBack />
        {/* <View>
          <Header categoryEvent={false} backEvent={true} setting={false} onBackPress={() => navigation.goBack()} />
        </View> */}
        <View>

          <ScrollView style={{marginTop: 15}} contentContainerStyle={{ paddingBottom: 180 }}>
            <View >
              <Image source={profileBackground} style={styles.wrapperImage} />
            </View>


            <View style={{ flexDirection: 'row', marginLeft: 15, marginTop: -15 }}>
              <View>
                <Image
                  source={{ uri: authorDetails?.image }}
                  style={{ width: 70, height: 70, borderRadius: 50 }}
                />
              </View>
              <View style={{flex: 1}}>
                <View style={{ paddingLeft: 10, paddingTop: 22, flex: 1, }}>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500', }} adjustsFontSizeToFit numberOfLines={1}>
                    {authorDetails?.name}
                  </Text>
                </View>
                <View style={{ paddingLeft: 10, paddingTop: 2 }}>
                  <Text style={{ color: '#FF0000', fontSize: 12, fontWeight: '500' }}>{t('author_page_author')}</Text>
                </View>

                <View style={{ flexDirection: 'row', marginTop: 12, alignItems: 'center' }}>
                  <View style={{ alignItems: 'center' }}>
                    <View style={{ borderColor: '#3C3C3C', marginLeft: 5, backgroundColor: '#FF0000', paddingHorizontal: 22, paddingVertical: 8, borderRadius: 30, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{authorDetails?.followed ? 'Followed' : 'Follow' }</Text>
                    </View>
                  </View>

                  <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingLeft: 13, paddingRight: 17, alignItems: 'center', paddingVertical: 1 }}>
                    <Text style={{ color: '#FFF' }}>{authorDetails?.plays}  </Text>
                    <Text style={{ color: '#706F6F' }}>Play{authorDetails?.plays > 1 ? 's' : ''}</Text>
                  </View>
                  <View style={{ paddingHorizontal: 7, paddingLeft: 17, alignItems: 'center', paddingVertical: 1 }}>
                    <Text style={{ color: '#FFF' }}>{authorDetails?.followers}</Text>
                    <Text style={{ color: '#706F6F' }}>Follower{authorDetails?.followers > 1 ? 's' : ''}</Text>
                  </View>
                </View>

              </View>

            </View>

            <View style={{ marginTop: 22 }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600', marginLeft: 22 }}>{t("author_page_story")}</Text>
            </View>
            {libraryDetails && libraryDetails.map((story: any, index: number) => {
              // //console.log(story);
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
  },

});

export default React.memo(AuthorScreen);