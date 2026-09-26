import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid } from 'react-native'
import React, { FC, useEffect, useState } from 'react';
import BackGroundImage from "../../../assets/images/background-image.png";
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useRoute } from '@react-navigation/native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import Header from '../../components/Header';
import Slider from '../../components/Slider';
import { HomeStackParamList } from '../../components/Navigation/tabNavigation';
import { getHomeData, homeApi } from '../../Util';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { logCustomEvent } from '../../helpers/analyticsHelper';
import HomeHeader from '../../components/HomeHeader';

const SeeMoreScreen: FC<{
  navigation: NativeStackScreenProps<HomeStackParamList>;
  route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }: any) => {
  // const route = useRoute();
  const { categoryId, categoryName } = route.params;
  const [categorDetails, setCategorDetails] = useState([]);
  const [loader, setLoader] = useState(true);
  
  useEffect(() => {
    if (categoryId) {
      handleGetHomeData(categoryId);
    }

  }, [categoryId]);

  const handleGetHomeData = async (categoryId: number) => {
    let body = {
      sub_category_id: categoryId,
      page: 1,
      home: 2
    };
    console.log(body);
    
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await getHomeData(frmdata);
      // console.log('see more data ==>', response?.data?.details[0]?.name);
      const resStatus = response?.data?.status ?? false;

      if (resStatus === true) {
        // setCategoryValue(response?.data?.details);
        setCategorDetails(response?.data?.details??[]);
        logCustomEvent("CATEGORY_CLICK", {
          categoryId: categoryId,
          categoryName: response?.data?.details[0]?.name
        })
        // setSubCategoryValue(response?.data?.details);
        setLoader(false);
      } else {
        setLoader(false);
        // //console.log(response.data.message);
        // toastMessageFunction(response.data.message);
        ToastAndroid.show(response?.data?.message ?? "something went wrong", ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      console.log(error);
    } finally{
      setLoader(false);
    }
  };

  const storyDetails = (storyId: number) => {
    //console.log(storyId);
    logCustomEvent("STORY_CLICK", { storyId: storyId + "" })
    navigation.navigate("StoryDetails",{
      storyId: storyId
    })
  }

  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {loader &&
          <LoaderComponent />
        }
        <HomeHeader showBack />
        {/* <View>
          <Header categoryEvent={false} backEvent={true} onBackPress={() => navigation.goBack()} />
        </View> */}
        <View>

          <ScrollView contentContainerStyle={{ paddingBottom: 180 }}>
            <View style={{ alignItems: 'center', marginHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700', }}>{categorDetails[0]?.name}</Text>
            </View>

            {categorDetails && categorDetails[0]?.series.map((story: any, index: number) => {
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



          </ScrollView>

        </View>


      </ImageBackground>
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
  }

});

export default React.memo(SeeMoreScreen);