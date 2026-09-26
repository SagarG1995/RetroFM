import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid } from 'react-native'
import React, { FC, useCallback, useEffect, useState } from 'react'
import BackGroundImage from "../../../assets/images/background-image.png";
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AntDesign from 'react-native-vector-icons/AntDesign';


import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from "../../components/Navigation/tabNavigation";
import Header from '../../components/Header';
import Slider from '../../components/Slider';
import Category from '../../components/Category';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { logout } from '../../features/userSlice';
import { fetchLikeDislikeSeries, getBanners, getHomeData, getSeriesDetails, homeApi } from '../../Util';
import FooterTab from '../../components/FooterTab';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const StoryPlay: FC<{
  navigation: NativeStackScreenProps<HomeStackParamList, 'SeeMoreScreen'>;
  route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }) => {
  const dispatch = useDispatch();
  // const { storyId } = route.params;
  const [storyDetails, setStoryDetails] = useState([]);
  const [storyLike, setStoryLike] = useState<boolean>(false);
  const [subCategoryValue, setSubCategoryValue] = useState([]);
  const [getHomeSubCategoryValue, setGetHomeSubCategoryValue] = useState([]);

  // useEffect(() => {
  //   handleStoryDetails(storyId);
  // }, [storyId]);

  const handleStoreLike = async (storyId: number) => {
    let body = {
      seriesId: storyId,
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await fetchLikeDislikeSeries(frmdata);
      // //console.log('my data home', response?.data);
      const resStatus = response?.data?.status;
      //console.log('like', response?.data);

      if (resStatus === true) {
        setStoryLike(!storyLike);
        // setLoader(false);
        ToastAndroid.show(
          response?.data?.message,
          ToastAndroid.SHORT,
        );
      } else {
        // setLoader(false);
        // //console.log(response.data.message);
        // toastMessageFunction(response.data.message);
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      // setLoader(false);
      //console.log(error);
    }
  };

  const handleStoryDetails = async (storyId: number) => {
    let body = {
      seriesId: storyId,
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await getSeriesDetails(frmdata);
      const resStatus = response?.data?.status;

      if (resStatus === true) {
        setStoryDetails(response?.data?.details);
        setStoryLike(response?.data?.details?.favourite);
        
        //console.log('storeDetails', response?.data?.details);
     
        // setLoader(false);
      } else {
        // setLoader(false);
        // //console.log(response.data.message);
        // toastMessageFunction(response.data.message);
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      // setLoader(false);
      //console.log(error);
    }
  };

  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        <View>
          <Header categoryEvent={true} backEvent={true} onBackPress={() => navigation.goBack()} />
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
          <View >
            <Image source={{ uri: storyDetails?.image1 }} style={styles.wrapperImage} />
          </View>
          <View style={{ marginHorizontal: 22 }}>
            <View style={{ paddingVertical: 19 }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500' }}>{storyDetails?.name +'  dfgfhgjh'}</Text>

            </View>
            <View style={{ flexDirection: 'row', paddingVertical: 8, borderTopWidth: 1, borderBottomWidth: 1, borderBottomColor: '#706F6F', borderTopColor: '#706F6F' }}>

              <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 8 }}>
                <View style={{ paddingHorizontal: 15, borderRightColor: '#706F6F', borderRightWidth: 1 }}>
                  <View style={{ flexDirection: 'row', }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#1B8600', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 30 }}>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.average_rating}</Text>
                      <FontAwesome name="star" color={"#FFC700"} style={{ fontSize: 12, marginLeft: 5 }} />
                    </View>

                  </View>
                  <View>
                    <Text style={{ color: '#706F6F', fontSize: 10, fontWeight: '400' }}>{storyDetails?.total_review} Review{storyDetails?.total_review > 1 ? 's' : ''}</Text>
                  </View>
                </View>

                <View style={{ paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', borderRightColor: '#706F6F', borderRightWidth: 1 }}>
                  <View style={{ flexDirection: 'row', }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 30 }}>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.playes}</Text>
                    </View>

                  </View>
                  <View>
                    <Text style={{ color: '#706F6F', fontSize: 10, fontWeight: '400' }}>Play{storyDetails?.playes > 1 ? 's' : ''}</Text>
                  </View>
                </View>

                <View style={{ paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', borderRightColor: '#706F6F', borderRightWidth: 1 }}>
                  <View style={{ flexDirection: 'row', }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 30 }}>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.content_type}</Text>
                    </View>

                  </View>
                  <View>
                    <Text style={{ color: '#706F6F', fontSize: 10, fontWeight: '400' }}>Rated</Text>
                  </View>
                </View>

                <View style={{ paddingLeft: 22, justifyContent: 'center', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => handleStoreLike(storyId)} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 30 }}>
                     {storyLike ? 
                      <FontAwesome  name="heart" color={"red"} style={{ fontSize: 16 }} />
                     :
                     <FontAwesome name="heart-o" color={"red"} style={{ fontSize: 16 }} />
                     
                     }
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500', marginLeft: 10 }}>Like</Text>
                    </TouchableOpacity>


                  </View>

                </View>
              </View>

            </View>

            <View style={{ paddingVertical: 13 }}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '400' }}>
                {storyDetails?.description}
              </Text>

            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View>
                <Image
                  source={{ uri: storyDetails?.author_image }}
                  style={{ width: 40, height: 40, borderRadius: 30 }}
                />
              </View>
              <View style={{ paddingLeft: 10 }}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.author_name}</Text>
                <Text style={{ color: '#706F6F', fontSize: 10, fontWeight: '400' }}>{storyDetails?.author_followers} Follower{storyDetails?.author_followers > 1 ? 's' : ''}</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', marginVertical: 22 }}>
              <TouchableOpacity style={{ borderColor: '#3C3C3C', marginRight: 5, backgroundColor: '#FF0000', paddingHorizontal: 13, paddingVertical: 6, borderRadius: 30 }}>
                <Text style={{ color: '#fff' }}>Episodes ({storyDetails?.total_episode})</Text>
              </TouchableOpacity>
            </View>

            {storyDetails?.episodes && storyDetails?.episodes.map((singleStore: any, index: number) => {
              //console.log('singleStore', singleStore);
              return (
                <View style={{ width: '100%' }}>
                  <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, borderBottomColor: '#262626', borderBottomWidth: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Image
                        source={{ uri : singleStore?.image }}
                        style={{ width: 79, height: 79, borderRadius: 8 }}
                      />
                      <View style={{ marginLeft: 17, width: '60%', }}>
                        <View><Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{singleStore?.name}</Text></View>
                        <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>
                          <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingRight: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>{singleStore?.playes} Play{singleStore?.playes > 1? 's' : ''}</Text></View>
                          <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingHorizontal: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>{singleStore?.duration}</Text></View>

                          <View style={{ paddingHorizontal: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F' }}>yesterday</Text></View>
                        </View>
                      </View>
                    </View>


                    <TouchableOpacity style={{ justifyContent: 'flex-end' }}>
                      <AntDesign name="play" color={"#fff"} style={{ fontSize: 26 }} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </View>
              )

            })}








          </View>
        </ScrollView>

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
    height: 295,
    resizeMode: 'cover',
  },

});

export default React.memo(StoryPlay);