import { View, Text, StyleSheet, Image, StatusBar, KeyboardAvoidingView, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid, Platform } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
// import Send from "../../../assets/icons/send.svg";
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useRoute } from '@react-navigation/native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import Header from '../../components/Header';
import Slider from '../../components/Slider';
import { dislikeComment, fetchComment, getHomeData, homeApi, likeComment, makeCommentInEpisode } from '../../Util';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { useSelector } from 'react-redux';
import FooterTab from '../../components/FooterTab';
import { log } from '@react-native-firebase/crashlytics';
import HomeHeader from '../../components/HomeHeader';
import { logCustomEvent } from '../../helpers/analyticsHelper';

const ReviewScreen: FC<{
  navigation: NativeStackScreenProps<any>;
  route: NativeStackScreenProps<any>;
}> = ({ navigation, route }: any) => {

  const userauth = useSelector((state: any) => state?.userauth)

  // const route = useRoute();
  const { storyId, episodeId } = route.params;
  const { user } = useSelector((state: any) => state.userauth);
  const [categorDetails, setCategorDetails] = useState([]);
  const [loader, setLoader] = useState(true);
  const [isFocused, setIsFocused] = useState('commentValue');
  const [commentValue, setCommentValue] = useState('');
  //console.log(user);
  useEffect(() => {
    if (episodeId || storyId) {
      handleGetHomeData();
    }

  }, [episodeId, storyId]);

  const handleGetHomeData = async () => {
    let param;
    if (episodeId) {
      param = {
        episodeId: episodeId
      }
    } else {
      param = {
        seriesId: storyId
      }
    }
    console.log(param);

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(param)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await fetchComment(frmdata);
      //console.log('commit', response?.data);
      const resStatus = response?.data?.status;

      if (resStatus === true) {
        // setCategoryValue(response?.data?.details);
        setCategorDetails(response?.data?.details);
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
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  };

  const commentLike = async (id: number) => {
    //console.log(id);
    setLoader(true)
    let body = {
      commentId: id
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await likeComment(frmdata);
      //console.log('commit', response?.data);
      const resStatus = response?.data?.status;

      if (resStatus === true) {

        await handleGetHomeData();
        setLoader(false);
      } else {
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  }

  const commentDislike = async (id: number) => {
    //console.log(id);
    setLoader(true)
    let body = {
      commentId: id
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await dislikeComment(frmdata);
      //console.log('commit', response?.data);
      const resStatus = response?.data?.status;

      if (resStatus === true) {

        await handleGetHomeData();
        setLoader(false);
      } else {
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  }

  const sendComment = async () => {
    // //console.log(commentValue);
    // //console.log(storyId);
    // //console.log(episodeId);
    // //console.log(id);
    Keyboard.dismiss()

    if (commentValue === '') {
      ToastAndroid.show(
        'Please add your comment',
        ToastAndroid.SHORT,
      );
      setLoader(false);
      return;
    }
    setLoader(true);
    let body = {
      seriesId: storyId ?? "",
      episodeId: episodeId,
      comment: commentValue
    };
    console.log(body);

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await makeCommentInEpisode(frmdata);
      // console.log('commit', response?.data);
      const resStatus = response?.data?.status;

      if (resStatus === true) {
        logCustomEvent("ADD_COMMENT", {
          episodeId: episodeId,
          story_id: storyId,
          user_phone: userauth?.user?.phone
        })
        ToastAndroid.show(
          response?.data?.message,
          ToastAndroid.SHORT,
        );
        await handleGetHomeData();
        setCommentValue('');
        setLoader(false);
      } else {

        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  }

  return (

    <View style={styles.mainContainer}>
      <View style={styles.image}>
        {loader &&
          <LoaderComponent />
        }
        {/* <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : null || undefined}
    > */}
        <HomeHeader showBack />
        {/* <View>
          <Header categoryEvent={false} backEvent={true} onBackPress={() => navigation.goBack()} />
        </View> */}

        <ScrollView style={{ marginTop: 15 }} contentContainerStyle={{ paddingBottom: 180 }}>
          <View style={{ alignItems: 'center', marginHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700', }}>Reviews</Text>
          </View>




          {categorDetails && categorDetails?.map((story: any, index: number) => {
            //console.log('comment-->', story);
            return (
              <View key={index} style={{ marginHorizontal: 20, flexDirection: 'row', paddingVertical: 11, borderBottomColor: '#262626', borderBottomWidth: 2 }}>
                <View style={{}}>
                  <Image
                    source={{ uri: story.profile_image }}
                    style={{ width: 60, height: 60, borderRadius: 80 }}
                  />
                </View>
                <View style={{ marginLeft: 17, width: '60%', }}>
                  <View><Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{story?.name}</Text></View>
                  <View style={{ flexDirection: 'row', }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, paddingTop: 4, paddingBottom: 10, borderRadius: 30 }}>
                      <Text style={{ color: '#706F6F', fontSize: 12, fontWeight: '500' }}>{story?.date}</Text>
                    </View>
                  </View>
                  <View style={{ width: '100%' }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '400' }}>{story?.comment ? story?.comment : ''}</Text>
                  </View>
                  <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <TouchableOpacity onPress={() => commentLike(story?.id)}>
                        {story?.like === true ?
                          <AntDesign name="like1" color={"#FF0000"} style={{ fontSize: 18 }} />
                          :
                          <AntDesign name="like2" color={"#fff"} style={{ fontSize: 18 }} />
                        }
                      </TouchableOpacity>
                      <Text style={{ color: '#fff', marginLeft: 7, fontSize: 10 }}>{story?.total_like ? story?.total_like : 0}</Text>
                    </View>
                    <View style={{ marginLeft: 16, flexDirection: 'row', alignItems: 'center' }}>
                      <TouchableOpacity onPress={() => commentDislike(story?.id)}>
                        {story?.dislike === true ?
                          <AntDesign name="dislike1" color={"#FF0000"} style={{ fontSize: 18 }} />
                          :
                          <AntDesign name="dislike2" color={"#fff"} style={{ fontSize: 18 }} />

                        }
                      </TouchableOpacity>
                      <Text style={{ color: '#fff', marginLeft: 7, fontSize: 10 }}>{story?.total_dislike ? story?.total_dislike : 0}</Text>
                    </View>
                  </View>
                </View>
              </View>
            )
          }
          )}
        </ScrollView>
        {
          episodeId &&
          <View style={{ position: 'absolute', bottom: 0, width: '100%' }}>
            <View style={{ backgroundColor: '#323232', width: '100%', paddingHorizontal: 22, paddingVertical: 12 }}>
              <View style={isFocused === 'commentValue' || commentValue !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
                <View style={{
                  backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
                }}>
                  <View style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>

                    <TextInput
                      style={styles.input}
                      placeholderTextColor="#3C3C3C"
                      onChangeText={(text) => setCommentValue(text)}
                      value={commentValue}
                      multiline={true}
                      placeholder="Add comment"
                      keyboardType="default"
                    />
                    <TouchableOpacity onPress={() => sendComment()} style={{ position: 'absolute', right: 10 }}>
                      {/* <Send width={40} height={40} /> */}
                      <Image source={require("../../../assets/icons/send.png")} style={{ width: 40, height: 40 }} />
                    </TouchableOpacity>
                  </View>

                </View>
              </View>
            </View>
          </View>
        }
        {/* </KeyboardAvoidingView> */}
      </View>
      <FooterTab />
    </View>
  )
}

ReviewScreen.navigationOptions = {
  tabBarVisible: false, // This will hide the bottom tab bar on this screen
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#000",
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
  input: {
    width: '100%',
    color: '#fff',
    fontSize: 16,
    height: 53,
    paddingRight: 50
  },
  borderActiveColor: {
    paddingBottom: 2.5, borderTopWidth: 0.6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#FF0000', backgroundColor: '#FF0000', borderRadius: 30,
  },
  borderctiveColor: {
    paddingBottom: 2.5, borderTopWidth: 0.6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#57575745', backgroundColor: '#57575745', borderRadius: 30,
  },

});

export default React.memo(ReviewScreen);