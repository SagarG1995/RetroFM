import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, FlatList, TouchableWithoutFeedback, AppState, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid, BackHandler, Alert, Linking } from 'react-native'
import React, { FC, useCallback, useEffect, useRef, useState } from 'react'
import Slider from '@react-native-community/slider';
import BackGroundImage from "../../../assets/images/background-image.png";
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Header from '../../components/Header';
import Ionicons from 'react-native-vector-icons/Ionicons'
import Category from '../../components/Category';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { logout } from '../../features/userSlice';
import { fetchLikeDislikeSeries, getBanners, getHomeData, getSeriesDetails, homeApi, updateLastAppuseDataApi, updatePlayCountApi } from '../../Util';
import TrackPlayer, { Capability, usePlaybackState, useProgress, State, Event, useTrackPlayerEvents, AppKilledPlaybackBehavior } from 'react-native-track-player';
import LoaderComponent from '../../components/Loader/loaderComponent';
// import { State } from 'react-native-gesture-handler';
import Share from 'react-native-share';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;
import ReactNativeBlobUtil from 'react-native-blob-util'
import VersionInfo from 'react-native-version-info'

import { AdEventType, InterstitialAd, RewardedAd, RewardedAdEventType, useRewardedAd } from 'react-native-google-mobile-ads';
import { interstitialUnitId, fewardedAdsUnitId, shouldShowAds, lrewardedAdsUnitId } from '../../helpers/ads';
import BannerAds from '../../components/BannerAds';
import { useFocusEffect } from '@react-navigation/native';
import AudioLockModal from '../../components/AudioLockModal';
import FastImage from '@d11/react-native-fast-image';
import FooterTab from '../../components/FooterTab';
import TrailerAudio from '../../components/TrailerAudio';


const FrewardedAdsId = fewardedAdsUnitId()
const Frewarded = RewardedAd.createForAdRequest(FrewardedAdsId, {
  requestNonPersonalizedAdsOnly: true,
});

const LrewardedAdsId = lrewardedAdsUnitId()
const Lrewarded = RewardedAd.createForAdRequest(LrewardedAdsId, {
  requestNonPersonalizedAdsOnly: true,
});


const interstitialUnit = interstitialUnitId()
const interstitial = InterstitialAd.createForAdRequest(interstitialUnit, {
  requestNonPersonalizedAdsOnly: true,
});


const StoryDetails: FC<{
  navigation: NativeStackScreenProps<any>;
  route: NativeStackScreenProps<any>;
}> = ({ navigation, route }: any) => {

  const adsData = useSelector((state: any) => state.adsauth)
  const userData = useSelector((state: any) => state.userauth)


  const dispatch = useDispatch();
  const playbackState = usePlaybackState();
  const progress = useProgress();
  const ref = useRef();
  const { storyId, autoStartPlay, episodeId, fromScreen } = route.params;

  const [storyDetails, setStoryDetails] = useState<any>([]);
  const [storyLike, setStoryLike] = useState<boolean>(false);
  const [subCategoryValue, setSubCategoryValue] = useState([]);
  const [getHomeSubCategoryValue, setGetHomeSubCategoryValue] = useState([]);
  const [playStory, setPlayStory] = useState(false);
  const [currentSong, setCurrentSong] = useState(0);
  const [episodeIdDetails, setEpisodeIdDetails] = useState(0);
  const [allEpisodes, setAllEpisodes] = useState([]);
  const [oldStoreId, setOldStoreId] = useState('0');
  const [loader, setLoader] = useState(true);
  const [rewardedLoaded, setrewardedLoaded] = useState(false);
  const [showAudioLockModal, setShowAudioLockModal] = useState(false)
  const [lockEpisode, setLockEpisode] = useState<any>([])
  const [trailerAudio, setTrailerAudio] = useState<any>(null)
  const [playTrailer, setPlayTrailer] = useState(false)

  const [episodeCommt, setEpisodeCommt] = useState("")


  useEffect(() => {
    const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {

    });
    _load_INTERSTITIAL_ADS()

    return unsubscribe;
  }, [])

  useEffect(() => {
    const FunsubscribeLoaded = Frewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setrewardedLoaded(true)

    })
    const LunsubscribeLoaded = Lrewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setrewardedLoaded(true)
    })

    return () => {
      FunsubscribeLoaded();
      LunsubscribeLoaded();
    }
  }, [])

  useEffect(() => {
    if (playbackState?.state === State.Playing || playbackState?.state === State.Ready || playbackState?.state === State.Loading || playbackState?.state === State.Buffering) {
        setPlayTrailer(false)
    } else {
        if (playbackState?.state === State?.None || playbackState?.state === State.Stopped) {
            setPlayTrailer(true)
        }
    }
  }, [playbackState])

  useEffect(() => {
    if(trailerAudio && playTrailer){
      console.log("trailerAudio  ==> ",trailerAudio);
      
      _playTrailer()
    }
  },[trailerAudio]) 

  const _playTrailer = async() => {
    await TrackPlayer.reset()
    await TrackPlayer.add([trailerAudio])
    await TrackPlayer.skip(0)
    await TrackPlayer.play()
  }

  const showFirstRewardedAds = async () => {
    if (shouldShowAds()) {
      Frewarded.load();
      setTimeout(() => {
        try {
          Frewarded.show()
        } catch (error) {
          console.log('rewarded error => ', error);
        }
      }, 3000);
    }
  }

  const showLastRewardedAds = async () => {
    if (shouldShowAds()) {
      Lrewarded.load();
      setTimeout(() => {
        try {
          Lrewarded.show()
        } catch (error) {
          console.log('rewarded error => ', error);
        }
      }, 3000);
    }
  }


  // useEffect(() => {
  //   if (playStory)
  //     TrackPlayer.play();
  // }, [isClosed])


  // useEffect(() => {
  //   if (error !== undefined && error !== null) {
  //     alert('ads error ====> ', error);
  //   }
  // }, [error])

  const _load_INTERSTITIAL_ADS = () => {
    try {
      if (shouldShowAds()) {
        interstitial.load();
      }
    } catch (error) {
    }
  }

  const showInterstitialAds = async () => {
    if (shouldShowAds()) {
      setTimeout(async () => {
        try {
          await interstitial.show()
        } catch (error) {
        }
      }, 1000);
    }
  }

  // const _show_REWARDED_ADS = () => {

  //   setTimeout(async () => {
  //     try {
  //       // while (!isLoaded) await load();
  //       show()
  //     } catch (error) {
  //       console.log('rewarded show error ===> ', error);

  //     }
  //   }, 1500);
  // }

  // const _loadRewaredAds = async () => {
  //   try {
  //     load()
  //   } catch (error) {
  //     console.log('rewarded ads load err ===> ', error);      
  //   }
  // }

  useTrackPlayerEvents([Event.PlaybackTrackChanged], async (event) => {

    console.log("PlaybackTrackChanged =======> ", event);
    updateLastAppUseData()

    if (lockEpisode.includes(event.nextTrack)) {
      await TrackPlayer.stop()
      if (shouldShowAds()) {
        setShowAudioLockModal(true)
      }
    }
    if (event.nextTrack >= 1) {
      if (shouldShowAds()) {
        await TrackPlayer.stop()
      }
      // await TrackPlayer.play()
      // if (shouldShowAds()) {
      //   await TrackPlayer.pause()
      //   setTimeout(() => {
      //     showFirstRewardedAds()
      //   }, 500);
      // }
    }
  })


  const handleStoryDetails = async (storyId: number) => {
    //console.log('storyId', storyId)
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
        // console.log('episodes', JSON.stringify(response?.data));
        let lockEpisode: any = []
        let finalArray = response?.data?.details?.episodes.map((songDetails: any, index: number) => {
          if (songDetails?.audio_url === "") {
            lockEpisode.push(index)
          }
          return {
            url: songDetails?.episode_status ? songDetails.audio_url : userData?.payment_audio_file,
            title: songDetails.name,
            artwork: songDetails?.episode_status ? songDetails.play_image : userData?.payment_audio_image,
            artist: songDetails.author_name ? songDetails.author_name : '',
            duration: songDetails?.episode_status ? timeToSeconds(songDetails.duration) : userData?.payment_audio_file_time ?? timeToSeconds(songDetails.duration),
            episode_status: songDetails?.episode_status
          };
        }).filter((item: any) => item !== null);

        setLockEpisode(lockEpisode)
        setAllEpisodes(finalArray);

        setTrailerAudio({
          url: response?.data?.details?.trailer_audio,
          title: response?.data?.details?.name + ' story trailer',
          artist: 'retrofm',
          duration: timeToSeconds(response?.data?.details?.trailer_audio_duration ?? '00:01:00')
        })

        await setupPlayer(finalArray);
        const oldStoreId: any = await AsyncStorage.getItem('@story_id') ? await AsyncStorage.getItem('@story_id') : '0';
        setOldStoreId(oldStoreId);

        // console.log("oldStoreId ===> ", oldStoreId)
        // console.log("storyId ===> ", storyId)
        // console.log("autoStartPlay ===> ", autoStartPlay)
        // console.log("episodeId ===> ", episodeId)

        if (autoStartPlay && (episodeId === undefined || episodeId === null)) {
          autoPlayFromFirst(finalArray, response?.data?.details)
        }
        if (autoStartPlay && episodeId) {
          autoPlayEpisode(finalArray, response?.data?.details)
        }
        if ((oldStoreId == storyId) && !autoStartPlay && (episodeId === undefined || episodeId === null)) {
          setPlayStory(true);
        }

        setLoader(false);

      } else {
        setLoader(false);

        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
      // showInterstitialAds()
    } catch (error) {
      setLoader(false);
      // showInterstitialAds()adb
      //console.log(error);
    }
  };

  useEffect(() => {

    setTimeout(() => {
      handleStoryDetails(storyId);
    }, 1500);
  }, [storyId]);

  // const handleAppStateChange = (nextAppState: any) => {
  //   if (AppState.currentState === 'active' && nextAppState.match(/inactive|background/)) {
  //     // App has gone into the background or is being killed
  //     TrackPlayer.pause(); // Pause the audio playback when app goes to background
  //   }
  // };

  const backPressed = () => {
    // Alert.alert(
    //   'Exit App',
    //   'Do you want to exit?',
    //   [
    //     {text: 'No', onPress: () => //console.log('Cancel Pressed'), style: 'cancel'},
    //     {text: 'Yes', onPress: () => BackHandler.exitApp()},
    //   ],
    //   { cancelable: false });
    //   return true;
    BackHandler.exitApp();
    return true;
  }

  // useEffect(() => {
  //   // AppState.addEventListener('change', handleAppStateChange);
  //   // AppState.currentState
  //   // BackHandler.addEventListener("hardwareBackPress",backPressed);
  //   // BackHandler.removeEventListener('hardwareBackPress', backPressed())
  //   return () => {
  //     AppState.removeEventListener('hardwareBackPress', backPressed)
  //   //   // AppState.currentState.match(/inactive|background/);
  //   };
  // }, []);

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
      const resStatus = response?.data?.status;

      if (resStatus === true) {
        setStoryLike(!storyLike);
        ToastAndroid.show(
          response?.data?.message,
          ToastAndroid.SHORT,
        );
      } else {
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      //console.log(error);
    }
  };

  function timeToSeconds(time: any) {
    const [hours, minutes, seconds] = time.split(':').map(Number);
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    return totalSeconds;
  }

  const updatePlayCount = async (indexVal: number) => {
    // //console.log('indexVal-->', indexVal);

    // //console.log('obj', storyDetails?.episodes[indexVal].id);
    const storyIdValue = storyDetails?.episodes[indexVal].id;

    let body = {
      episodeId: storyIdValue,
      seriesId: storyId
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    // //console.log('frmdata-------->', frmdata);
    try {
      const response: any = await updatePlayCountApi(frmdata);
      // const resStatus = response?.data?.status;
      // //console.log('response', response.data);

    } catch (error) {
      //console.log(error);
    }
  }

  const previousStoryPlayNavigation = async () => {
    const indexVal = currentSong - 1;
    //console.log('previousStoryPlayNavigation', indexVal);
    await TrackPlayer.skipToPrevious();
    setCurrentSong(indexVal);

    const storyIdValue = storyDetails?.episodes[indexVal].id;

    let body = {
      episodeId: storyIdValue,
      seriesId: storyId
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    // //console.log('frmdata-------->', frmdata);
    try {
      const response: any = await updatePlayCountApi(frmdata);
      // const resStatus = response?.data?.status;
      // //console.log('response', response.data);

    } catch (error) {
      //console.log(error);
    }

    setTimeout(async () => {
      // ref.current.scrollToIndex({
      //   animated: true,
      //   index: indexVal
      // });
      // await TrackPlayer.skip(indexVal);


      if (playbackState.state === State.Paused || playbackState.state === State.Ready) {
        await TrackPlayer.play();
        //console.log('play');
      }
    }, 500)

  }

  const nextStoryPlayNavigation = async () => {
    const indexVal = currentSong + 1;
    //console.log('storyPlayNavigation', indexVal);
    await TrackPlayer.skipToNext();
    setCurrentSong(indexVal);
    // await updatePlayCount(indexVal);

    const storyIdValue = storyDetails?.episodes[indexVal].id;

    let body = {
      episodeId: storyIdValue,
      seriesId: storyId
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    //console.log('frmdata-------->', frmdata);
    try {
      const response: any = await updatePlayCountApi(frmdata);
      // const resStatus = response?.data?.status;
      // //console.log('response', response.data);

    } catch (error) {
      //console.log(error);
    }


    setTimeout(async () => {
      // ref.current.scrollToIndex({
      //   animated: true,
      //   index: indexVal
      // });
      // await TrackPlayer.skip(indexVal);

      if (playbackState.state === State.Paused || playbackState.state === State.Ready) {
        await TrackPlayer.play();
        //console.log('play');
      }
    }, 500)

  }

  const autoPlayEpisode = async (allEpisodes: any, storyDetails: any) => {

    // console.log(currentSong);
    // console.log(allEpisodes);

    // console.log(storyDetails);

    const filter_epi = storyDetails.episodes.filter((item) => item.id === episodeId)
    // console.log("filter_epi ==> ",filter_epi);

    if (filter_epi.length > 0) {
      setLoader(true);

      const episode_index = storyDetails.episodes.findIndex((item) => item.id === episodeId)

      const storyID = episodeId

      await TrackPlayer.reset();
      await TrackPlayer.add(allEpisodes);

      await updatePlayCountFunction(storyID);

      // showing play icon
      await AsyncStorage.setItem('@story_id', storyId);
      setOldStoreId(storyId.toString());
      // setTimeout(async () => {
      //console.log('dfgh');
      setCurrentSong(episode_index);
      setPlayStory(true);

      await TrackPlayer.skip(episode_index);

      setTimeout(async () => {
        await TrackPlayer.play();
        setLoader(false);
      }, 500);
    }


  }

  const autoPlayFromFirst = async (allEpisodes: any, storyDetails: any) => {
    setLoader(true);
    const storyID = storyDetails?.episodes[0]?.id

    await TrackPlayer.reset();
    await TrackPlayer.add(allEpisodes);

    await updatePlayCountFunction(storyID);

    // showing play icon
    await AsyncStorage.setItem('@story_id', storyId);
    setOldStoreId(storyId.toString());
    // setTimeout(async () => {
    //console.log('dfgh');
    setCurrentSong(0);
    setPlayStory(true);

    await TrackPlayer.skip(0);

    setTimeout(async () => {
      await TrackPlayer.play();
      setLoader(false);
    }, 500);

    // }, 1000);

  }

  const updateLastAppUseData = async () => {
    const param = {
      app_version: VersionInfo.appVersion.toString()
    }
    // console.log(param);    
    const response: any = await updateLastAppuseDataApi(param)
    console.log("on story change app use api call OK ");

  }

  const playNavigationButton = async (indexVal: number, storyIdValue: string) => {
    // console.log('storyPlayNavigationButton', indexVal, storyIdValue);

    await TrackPlayer.reset();
    await TrackPlayer.add(allEpisodes);
    updateLastAppUseData()
    await updatePlayCountFunction(storyIdValue);
    // showing play icon
    await AsyncStorage.setItem('@story_id', storyId);
    setOldStoreId(storyId.toString());



    setTimeout(async () => {
      //console.log('dfgh');
      setCurrentSong(indexVal);
      setPlayStory(true);

      // ref.current.scrollToIndex({
      //   animated: true,
      //   index: indexVal
      // });
      await TrackPlayer.skip(indexVal);
      // if(playbackState === State.Paused || playbackState === State.Ready){
      setTimeout(async () => {

        await TrackPlayer.play();
        // _loadRewaredAds()
        //console.log('play');
      }, 500);


      // }
    }, 1000);

  }

  const setupPlayer = async (finalArray: any) => {
    // const oldTrack:any = await TrackPlayer.getCurrentTrack();
    try {
      // await TrackPlayer.setupPlayer();
      const oldTrack: any = await TrackPlayer.getCurrentTrack();
      await TrackPlayer.updateOptions({
        stoppingAppPausesPlayback: true,
        // Media controls capabilities
        android: {
          appKilledPlaybackBehavior:
            AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
          stopForegroundGracePeriod: 2
        },
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious
        ],
        notificationCapabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.Stop
        ],
        // Capabilities that will show up when the notification is in the compact form on Android
        compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext, Capability.SkipToPrevious],

        // Icons for the notification on Android (if you don't like the default ones)
        // playIcon: require('./play-icon.png'),
        // pauseIcon: require('./pause-icon.png'),
        // stopIcon: require('./stop-icon.png'),
        // previousIcon: require('./previous-icon.png'),
        // nextIcon: require('./next-icon.png'),
        // icon: require('./notification-icon.png')
      });

      // await TrackPlayer.reset();
      //  //console.log('oldTrack_try', oldTrack);
      //  await TrackPlayer.reset();
      //   await TrackPlayer.remove(oldTrack);
      //   //console.log('setup', finalArray);
      // setTimeout(async() => {
      // await TrackPlayer.add(finalArray);
      // }, 500);
    }
    catch (e) {
      console.debug(e);

      // const oldTrack:any = await TrackPlayer.getCurrentTrack();
      // //console.log('oldTrack_catch', oldTrack);
      // await TrackPlayer.remove(oldTrack);
      // await TrackPlayer.reset();
      // // setTimeout(async() => {
      // await TrackPlayer.add(finalArray);
      // // }, 500);

    }
  }

  const togglePlayback = async (playbackState: any) => {
    // //console.log('playbackState', playbackState);
    if (playbackState.state === State.Paused || playbackState.state === State.Ready) {
      await TrackPlayer.play();
    }
    else {
      await TrackPlayer.pause();
      await AsyncStorage.removeItem('@story_id');
      setOldStoreId('0');

    }
  }

  const formatTime = (seconds: any) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    const formattedHours = hours.toString().padStart(2, '0');
    const formattedMinutes = minutes.toString().padStart(2, '0');
    const formattedSeconds = remainingSeconds.toString().padStart(2, '0');

    return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
  }

  const trackPlayCheck = async () => {
    //console.log('trackPlayCheck->TrackPlayer');
    const trackId = await TrackPlayer.getCurrentTrack();
    // if (playbackState === State.Playing && trackId !== currentSong) {
    //   ref.current.scrollToIndex({
    //     animated: true,
    //     index: trackId
    //   });
    //   setCurrentSong(trackId || currentSong);
    // }

    if (trackId !== currentSong) {
      //console.log('trackId', trackId);
      setCurrentSong(trackId || 0);
    }
    // //console.log('gfcdxfg');
  }

  trackPlayCheck();

  const updatePlayCountFunction = async (storyIdValue: string) => {
    let body = {
      episodeId: storyIdValue,
      seriesId: storyId
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    // //console.log('frmdata', frmdata);
    try {
      const response: any = await updatePlayCountApi(frmdata);
      // const resStatus = response?.data?.status;
      // //console.log('response', response.data);
      // if (resStatus === true) {
      //   ToastAndroid.show(
      //     response?.data?.message,
      //     ToastAndroid.SHORT,
      //   );
      // } else {
      //   ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      // }
    } catch (error) {
      //console.log(error);
    }
  };

  const authorPage = (id: number) => {
    // //console.log('storeDetails------->', id);
    navigation.navigate('AuthorScreen', { authorId: id });
  }
  const reviewPage = () => {
    // //console.log(currentSong);
    // //console.log('reviewPage==>',storyDetails?.episodes[currentSong].id);
    const episodeId = storyDetails?.episodes[currentSong].id;
    // //console.log(typeof(episodeId));
    if ((playbackState.state === State.Playing || playbackState.state === State.Paused || playbackState.state === State.Ready || playbackState.state === State.Loading || playbackState.state === State.Buffering) && playStory) {

      navigation.navigate('ReviewScreen', { storyId: null, episodeId: episodeId });
    } else {
      navigation.navigate('ReviewScreen', { storyId: storyId, episodeId: null });
    }
  }

  // return (
  //   <View style={{ flex: 1, backgroundColor: 'pink' }}>

  //     <TouchableOpacity onPress={_loadAds}>
  //       <Text>press</Text>
  //     </TouchableOpacity>

  //   </View>
  // )

  const base64 = async () => {

    return new Promise((resolve, reject) => {
      ReactNativeBlobUtil.fetch('GET', storyDetails?.image2)
        .then((res) => {
          let status = res.info().status;

          if (status == 200) {
            let base64Str = res.base64()
            resolve({
              status: true,
              base64: base64Str
            })
          }
          else {
            reject({
              status: false,
              message: "Cannot get image resource"
            })
          }
        })
        // Something went wrong:
        .catch((errorMessage, statusCode) => {
          // error handling
          reject({
            status: false,
            message: "Something went wrong " + errorMessage + "\n" + statusCode
          })
        })
    })
  }

  const onShare = async () => {
    console.log(storyDetails);
    // return 
    //"data:image/jpeg;base64," + res.base64
    const deeplinkurl = "https://www.retrofm.in/open-in-app/" + storyId
    base64().then((res: any) => {
      if (res.status) {
        Share.open({
          title: "Check out our new episode" + storyDetails?.name,
          message: storyDetails?.description + "\n" + deeplinkurl,
          url: "data:image/jpeg;base64," + res.base64,
          // urls: [   "data:image/jpeg;base64," + res.base64 ],
          // filename:  "data:image/jpeg;base64," + res.base64,
          type: "image/jpeg",
          saveToFiles: true
        })
          .then((res) => {
            console.log(res);
          })
          .catch((err) => {
            err && console.log(err);
          });
      }
    }).catch(err => {
      Alert.alert(err.message)
    })
    // const url = "app://retrofm/tab/StoryDetails/"+storyId    
  }

  const _onToogleTrailer = async () => {
    if (playTrailer) {
      await TrackPlayer.pause()
      setPlayTrailer(false)
    } else {
      await TrackPlayer.play()
      setPlayTrailer(true)
    }
  }

  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {loader &&
          <LoaderComponent />
        }
        <View>
          <Header categoryEvent={true} backEvent={true} onBackPress={() => {
            if (!navigation.canGoBack()) {
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              })
            } else {
              navigation.goBack()
            }
          }} />
        </View>

        <ScrollView nestedScrollEnabled contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}>
          {(playbackState.state === State.Playing || playbackState.state === State.Paused || playbackState.state === State.Ready || playbackState.state === State.Loading || playbackState.state === State.Buffering) && playStory ?

            <View style={{ width: screenWidth, height: screenHeight / 2.3, justifyContent: 'center', alignItems: 'center' }}>
              {
                allEpisodes[currentSong]?.artwork &&
                <Image source={{ uri: allEpisodes[currentSong]?.artwork }} style={styles.playImage} resizeMode='contain' />
              }
              <Text style={{ color: '#fff', paddingTop: 5 }}>{allEpisodes[currentSong]?.title}</Text>

            </View>
            :
            storyDetails?.image1 &&
            <View>
              <FastImage source={{ uri: storyDetails?.image1, priority: FastImage.priority.high }} style={styles.wrapperImage} resizeMode={FastImage.resizeMode.contain} />
              <TouchableOpacity style={styles.trailercontainer} onPress={_onToogleTrailer} activeOpacity={0.9}>
                <Text style={styles.trailertext}>{playTrailer ? "Playing Trailer" : "Play Trailer"}</Text>
                <View style={styles.trailerbtn}>
                  {
                    playTrailer ?
                      <Ionicons name='pause' size={15} color={'#fff'} />
                      :
                      <Ionicons name='play' size={15} color={'#fff'} />
                  }
                </View>
              </TouchableOpacity>
            </View>
            //   }
            // </View>

          }

          <Text style={{ color: '#fff', fontSize: 30 }}> {JSON.stringify(playbackState.state)}</Text>

          {
            ((playbackState.state === State.Playing || playbackState.state === State.Paused || playbackState.state === State.Ready || playbackState.state === State.Loading || playbackState.state === State.Buffering) && playStory) &&
            <View>
              <View style={{ marginHorizontal: 20, marginTop: 15 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View>
                    <Text style={{ color: '#fff' }}>
                      {formatTime(progress.position.toFixed(0))}
                    </Text>
                  </View>

                  {/* <View>
                    <Text style={{ color: '#fff' }}>
                      Episode 1
                    </Text>
                  </View> */}

                  <View>
                    <Text style={{ color: '#fff' }}>
                      {formatTime(progress.duration.toFixed(0))}
                    </Text>
                  </View>

                </View>
                <Slider
                  maximumValue={progress.duration}
                  minimumValue={0}
                  thumbStyle={{ width: 15, height: 15 }}
                  value={progress.position}
                  thumbTintColor={'#FF0000'}
                  minimumTrackTintColor={'#FF0000'}
                  maximumTrackTintColor={'#2E2E2E'}
                  animateTransitions={true}
                  animationConfig={{
                    // useNativeDriver: true,
                  }}
                  onValueChange={async value => {
                    await TrackPlayer.seekTo(value);
                  }}
                />
              </View>
              <View style={{ paddingTop: 2, marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', }}>
                  <TouchableOpacity onPress={() => currentSong > 0 ? previousStoryPlayNavigation() : ''}
                    style={{ paddingRight: 34 }}>
                    {/* <SkipBack /> */}
                    <Image source={require("../../../assets/icons/skip-back.png")} style={{ width: 25, height: 25 }} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      await TrackPlayer.seekTo(progress.position - 10);
                    }
                    }
                  >
                    {/* <RotateL /> */}
                    <Image source={require("../../../assets/icons/rotateL.png")} style={{ width: 25, height: 25 }} />
                  </TouchableOpacity>
                  <View style={{ marginHorizontal: 15 }}>
                    <TouchableOpacity
                      onPress={async () => {
                        // await TrackPlayer.skip(1);
                        togglePlayback(playbackState);
                      }}
                      style={{ backgroundColor: '#FF0000', alignItems: 'center', justifyContent: 'center', height: 50, width: 48, borderRadius: 50 }}>
                      {playbackState.state === State.Paused || playbackState.state === State.Ready ?
                        <Feather color='#000' name="play" style={{ fontSize: 25, padding: 13 }} />
                        :
                        <AntDesign color='#000' name="pause" style={{ fontSize: 28, paddingLeft: 10, paddingRight: 13 }} />

                      }
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={async () => {
                      await TrackPlayer.seekTo(progress.position + 10);
                    }
                    }
                  >
                    {/* <RotateR /> */}
                    <Image source={require("../../../assets/icons/rotateR.png")} style={{ width: 25, height: 25 }} resizeMode='contain' />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => allEpisodes.length - 1 > currentSong ? nextStoryPlayNavigation() : ''}
                    style={{ paddingLeft: 34 }}>
                    {/* <SkipForward /> */}
                    <Image source={require("../../../assets/icons/skip-forward.png")} style={{ width: 25, height: 25 }} />
                  </TouchableOpacity>
                </View>
              </View>
              {/* <BannerAds /> */}
            </View>
          }

          <View style={{ marginHorizontal: 22 }}>
            <View style={{ paddingVertical: 19 }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500' }}>{storyDetails?.name}</Text>
            </View>

            <ScrollView horizontal scrollEnabled contentContainerStyle={{ flexGrow: 1, paddingRight: 10, paddingVertical: 10, }}>
              <View style={styles.button}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.average_rating}</Text>
                <FontAwesome name="star" color={"#fff"} style={{ fontSize: 12, marginLeft: 5 }} />
              </View>
              <View style={styles.button}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.playes}</Text>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '500' }}> Play{storyDetails?.playes > 1 ? 's' : ''}</Text>
              </View>
              <TouchableOpacity style={styles.button} onPress={() => handleStoreLike(storyId)}>
                {storyLike ?
                  <FontAwesome name="heart" color={"#ff0000"} style={{ fontSize: 16 }} />
                  :
                  <FontAwesome name="heart-o" color={"#ff0000"} style={{ fontSize: 16 }} />
                }
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500', marginLeft: 10 }}>Like</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={() => reviewPage()}>
                {
                  (playbackState.state === State.Playing || playbackState.state === State.Paused || playbackState.state === State.Ready || playbackState.state === State.Loading || playbackState.state === State.Buffering) && playStory ?
                    +episodeCommt > 0 ?
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{episodeCommt} Comments</Text>
                      :
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: '400' }}> {+episodeCommt === 0 && "No"} Comment</Text>
                    :
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '400' }}> {+storyDetails?.total_review > 0 ? storyDetails?.total_review + " Comments" : "No Comments"}</Text>
                }
              </TouchableOpacity>

              <TouchableOpacity style={styles.button} onPress={onShare}>
                <FontAwesome name="share" color={"white"} style={{ fontSize: 16 }} />
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '400' }}>  Share</Text>
              </TouchableOpacity>
              <View style={styles.button}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.content_type}</Text>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '400' }}> Rated</Text>
              </View>
            </ScrollView>

            <View style={{ paddingVertical: 13 }}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '400' }}>
                {storyDetails?.description}
              </Text>

            </View>

            {/* <View style={{ marginLeft: -22 }}>
              <BannerAds />
            </View> */}

            <TouchableOpacity
              // onPress={() => rewarded.load()}
              onPress={() => authorPage(storyDetails?.author_id)}
              style={{ flexDirection: 'row', alignItems: 'center', marginTop: 15 }}>
              <View>
                {
                  storyDetails?.author_image &&
                  <Image
                    source={{ uri: storyDetails?.author_image }}
                    style={{ width: 40, height: 40, borderRadius: 30 }}
                  />
                }
              </View>
              <View style={{ paddingLeft: 10 }}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{storyDetails?.author_name}</Text>
                <Text style={{ color: '#706F6F', fontSize: 10, fontWeight: '400' }}>{storyDetails?.author_followers} Follower{storyDetails?.author_followers > 1 ? 's' : ''}</Text>
              </View>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', marginVertical: 22 }}>
              <View style={{ borderColor: '#3C3C3C', marginRight: 7, backgroundColor: '#FF0000', paddingHorizontal: 13, paddingVertical: 6, borderRadius: 30 }}>
                <Text style={{ color: '#fff' }}>Episodes ({storyDetails?.total_episode})</Text>
              </View>
              {
                /*
                (playbackState.state === State.Playing || playbackState.state === State.Paused || playbackState.state === State.Ready || playbackState.state === State.Loading || playbackState.state === State.Buffering) && playStory &&
                // currentSong !== undefined ?
                // storyDetails?.episodes[currentSong ? currentSong : 0].id.toString() !== '0' &&
                <TouchableOpacity onPress={() => reviewPage()} style={{ borderColor: '#ff0000', borderWidth: 1, marginRight: 5, backgroundColor: '#ff0000', paddingHorizontal: 13, paddingVertical: 6, borderRadius: 30 }}>
                  <Text style={{ color: '#fff' }}>Comments ({storyDetails?.total_review})</Text>
                </TouchableOpacity>
              */}
            </View>

            {storyDetails?.episodes && storyDetails?.episodes.map((singleStore: any, index: number) => {
              // //console.log('singleStore', singleStore?.episode_status);
              return (
                <View style={{ width: '100%' }} key={index}>
                  <TouchableOpacity disabled={(singleStore?.episode_status === true) ? false : true} onPress={() => {
                    setEpisodeCommt(singleStore?.total_review)
                    singleStore?.episode_status ? playNavigationButton(index, singleStore?.id)
                      :
                      ''
                  }} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, borderBottomColor: '#262626', borderBottomWidth: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {
                        singleStore?.image &&
                        <Image
                          source={{ uri: singleStore?.image }}
                          style={{ width: 79, height: 79, borderRadius: 8 }}
                          blurRadius={singleStore?.episode_status === false ? 15 : 0}
                        />
                      }

                      {
                        (singleStore?.episode_status === false) &&
                        <View style={{ position: 'absolute', top: '32%', left: '10%', }}>
                          <FontAwesome name="lock" color={"#fff"} style={{ fontSize: 26 }} />

                        </View>
                      }

                      <View style={{ marginLeft: 17, width: '60%', }}>
                        <View><Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{singleStore?.name}</Text></View>
                        <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>
                          <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingRight: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F', fontSize: 10, }}>{singleStore?.playes} Play{singleStore?.playes > 1 ? 's' : ''}</Text></View>
                          <View style={{ borderRightWidth: 2, borderRightColor: '#FF0000', paddingHorizontal: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F', fontSize: 10, }}>{singleStore?.duration}</Text></View>

                          <View style={{ paddingHorizontal: 7, alignItems: 'center', paddingVertical: 1 }}><Text style={{ color: '#706F6F', fontSize: 10, }}>{singleStore?.days_ago}</Text></View>
                        </View>
                      </View>
                    </View>



                    <View style={{ justifyContent: 'flex-end' }}>
                      {
                        singleStore?.episode_status === true && oldStoreId == storyId && playbackState.state === 'playing' && currentSong === index ?
                          <AntDesign name="pausecircle" color={"#fff"} style={{ fontSize: 26 }} />
                          : (singleStore?.episode_status === false) ?
                            <FontAwesome name="lock" color={"#fff"} style={{ fontSize: 26 }} />
                            :
                            <AntDesign name="play" color={"#fff"} style={{ fontSize: 26 }} />
                      }
                      {/* <Text style={{color: '#fff'}}>
                        {
                          JSON.stringify(adsData?.user_subscribed) +
                          JSON.stringify(singleStore?.episode_status)
                        }
                      </Text> */}
                    </View>
                  </TouchableOpacity>
                </View>
              )

            })}

          </View>
        </ScrollView>
        <FooterTab
          fromScreen={fromScreen}
        />
        {
          showAudioLockModal &&
          <AudioLockModal
            playAudio
            // showClose
            // onClose={() => setShowAudioLockModal(false)}
            onPressSubScribe={async () => {
              await TrackPlayer.stop()
              await TrackPlayer.reset()
              setShowAudioLockModal(false)
              navigation.navigate('PlanScreen');
            }}
          />
        }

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
  },
  wrapperImage: {
    width: "100%",// screenWidth,
    height: 350,
  },
  playImage: {
    width: '100%',
    height: '90%',
    borderRadius: 10
  },
  button: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignItems: 'center',
    backgroundColor: "#191919",
    borderRadius: 50,
    borderWidth: 1,
    borderColor: '#3C3C3C',
    marginRight: 8
  },
  trailercontainer: {
    position: 'absolute',    
    bottom: 50,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 5,
    paddingVertical: 5,
    paddingLeft: 20,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    borderRadius: 50
  },
  trailertext: {
    color: '#fff',
    fontSize: 12,
    marginRight: 15,
  },
  trailerbtn: {
    width: 40,
    height: 40,
    borderRadius: 40 / 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'red',
  }
});

export default React.memo(StoryDetails);