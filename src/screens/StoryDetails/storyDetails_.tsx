import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, FlatList, TouchableWithoutFeedback, AppState, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid, BackHandler, Alert } from 'react-native'
import React, { FC, useCallback, useEffect, useRef, useState } from 'react'
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from "../../components/Navigation/tabNavigation";
import LoaderComponent from '../../components/Loader/loaderComponent';
import Header from '../../components/Header/header';
import TrackPlayer, { Capability, State, usePlaybackState, useProgress } from 'react-native-track-player';
import { getSeriesDetails, updatePlayCountApi } from '../../Util';
import { formatTime, timeToSeconds } from '../../helpers/storyPageHelper';
import BannerAds from '../../components/BannerAds';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;
// import Slider from "react-native-slider";
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import AntDesign from 'react-native-vector-icons/AntDesign'
import Feather from 'react-native-vector-icons/Feather'
import AsyncStorage from '@react-native-async-storage/async-storage';

import SkipBack from "../../../assets/icons/skip-back.svg";
import RotateL from "../../../assets/icons/rotateL.svg";
import RotateR from "../../../assets/icons/rotateR.svg";
import SkipForward from "../../../assets/icons/skip-forward.svg";
import FastImage from '@d11/react-native-fast-image';


const StoryDetails: FC<{
  navigation: NativeStackScreenProps<HomeStackParamList, 'SeeMoreScreen'>;
  route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }) => {

  const playbackState = usePlaybackState();
  const progress = useProgress();

  const { storyId, autoStartPlay, episodeId } = route?.params;

  const [loader, setLoader] = useState(true);
  const [allEpisodes, setAllEpisodes] = useState([]);
  const [currentSong, setCurrentSong] = useState(0);
  const [storyDetails, setStoryDetails] = useState([]);
  const [playStory, setPlayStory] = useState(false);
  const [storyLike, setStoryLike] = useState<boolean>(false);
  const [oldStoreId, setOldStoreId] = useState('0');

  useEffect(() => {
    handleStoryDetails(storyId)
  }, [])

  useEffect(() => {
    setupPlayer()
  },[])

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
        // console.log('episodes', response?.data);

        let allEpisods = response?.data?.details?.episodes.map((songDetails: any, index: number) => {
          if (songDetails.audio_url !== '') {
            return {
              url: songDetails.audio_url,
              title: songDetails.name,
              artwork: songDetails.play_image,
              artist: songDetails.author_name ? songDetails.author_name : '',
              duration: timeToSeconds(songDetails.duration),
            };
          }
          return null;
        }).filter((item: any) => item !== null);
        setAllEpisodes(allEpisods);

        // await setupPlayer();
        const oldStoreId: any = await AsyncStorage.getItem('@story_id') ? await AsyncStorage.getItem('@story_id') : '0';
        setOldStoreId(oldStoreId);

        // console.log("oldStoreId ===> ", oldStoreId)
        // console.log("storyId ===> ", storyId)
        // console.log("autoStartPlay ===> ", autoStartPlay)
        // console.log("episodeId ===> ", episodeId)

        if (autoStartPlay && (episodeId === undefined || episodeId === null)) {
          autoPlayFromFirst(allEpisods, response?.data?.details)
        }
        if (autoStartPlay && episodeId) {
          autoPlayEpisode(allEpisods, response?.data?.details)
        }
        if ((oldStoreId == storyId) && !autoStartPlay && (episodeId === undefined || episodeId === null)) {
          setPlayStory(true);
        }

        setLoader(false);

      } else {
        setLoader(false);
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  const setupPlayer = async () => {
    // const oldTrack:any = await TrackPlayer.getCurrentTrack();
    try {     
      await TrackPlayer.setupPlayer();
      // const oldTrack: any = await TrackPlayer.getCurrentTrack();
      await TrackPlayer.updateOptions({
        // Media controls capabilities
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious
        ],
        stoppingAppPausesPlayback: true,
        // notificationCapabilities: [
        //   Capability.Play,
        //   Capability.Pause,
        //   Capability.Stop
        // ],
        // Capabilities that will show up when the notification is in the compact form on Android
        compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext, Capability.SkipToPrevious],
      });

    }
    catch (e) {
      console.debug("Track player setup error :- ", e);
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
    setCurrentSong(0);
    setPlayStory(true);

    await TrackPlayer.skip(0);
    setTimeout(async () => {
      await TrackPlayer.play();
      setLoader(false);
    }, 500);
  }

  const updatePlayCountFunction = async (storyIdValue: string) => {
    let body = {
      episodeId: storyIdValue,
      seriesId: storyId
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }

    try {
      const response: any = await updatePlayCountApi(frmdata);
    } catch (error) {
    }
  };

  const autoPlayEpisode = async (allEpisodes: any, storyDetails: any) => {

    const filter_epi = storyDetails.episodes.filter((item: any) => item.id === episodeId)
    if (filter_epi.length > 0) {
      setLoader(true);

      const episode_index = storyDetails.episodes.findIndex((item) => item.id === episodeId)
      const storyID = episodeId

      await TrackPlayer.reset();
      await TrackPlayer.add(allEpisodes);

      await updatePlayCountFunction(storyID);

      await AsyncStorage.setItem('@story_id', storyId);
      setOldStoreId(storyId.toString());

      setCurrentSong(episode_index);
      setPlayStory(true);

      await TrackPlayer.skip(episode_index);
      setTimeout(async () => {
        await TrackPlayer.play();
        setLoader(false);
      }, 500);
    }
  }

  const playNavigationButton = async (indexVal: number, storyIdValue: string) => {
    
    await TrackPlayer.reset();
    // console.log(allEpisodes);
    
    await TrackPlayer.add(allEpisodes);
  
    await updatePlayCountFunction(storyIdValue);
    // showing play icon
    await AsyncStorage.setItem('@story_id', storyId);
    setOldStoreId(storyId.toString());

    // setTimeout(async () => {
      //console.log('dfgh');
      setCurrentSong(indexVal);
      setPlayStory(true);

      // ref.current.scrollToIndex({
      //   animated: true,
      //   index: indexVal
      // });
      await TrackPlayer.skip(indexVal);      
      setTimeout(async () => {
        await TrackPlayer.play();
      }, 500);
    // }, 1000);
  }

  const togglePlayback = async (playbackState: any) => {
    // //console.log('playbackState', playbackState);
    if (playbackState === State.Paused || playbackState === State.Ready) {
      await TrackPlayer.play();
    }
    else {
      await TrackPlayer.pause();
      await AsyncStorage.removeItem('@story_id');
      setOldStoreId('0');

    }
  }

  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={require("../../../assets/images/background-image.png")} resizeMode="cover" style={styles.image}>

        {
          loader &&
          <LoaderComponent />
        }
        <Header categoryEvent={true} backEvent={true} onBackPress={() => navigation.goBack()} />

        <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>

          {
            (playbackState === State.Playing || playbackState === State.Paused || playbackState === State.Ready || playbackState === State.Connecting || playbackState === State.Buffering) && playStory ?

              <View style={{ width: screenWidth, height: screenHeight / 2.3, justifyContent: 'center', alignItems: 'center' }}>
                {
                  allEpisodes[currentSong]?.artwork &&
                  <FastImage source={{ uri: allEpisodes[currentSong]?.artwork }} style={styles.playImage} />
                }
                <Text style={{ color: '#fff', paddingTop: 5 }}>{allEpisodes[currentSong]?.title}</Text>

              </View>
              :
              <View >
                {
                  storyDetails?.image1 &&
                  <FastImage source={{ uri: storyDetails?.image1 }} style={styles.wrapperImage} />
                }
              </View>
          }
          {
          (playbackState === State.Playing || playbackState === State.Paused || playbackState === State.Ready || playbackState === State.Connecting || playbackState === State.Buffering) && playStory &&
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
                  onValueChange={async value => {
                    await TrackPlayer.seekTo(value);
                  }}
                />
              </View>
              <View style={{ paddingTop: 2, marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', }}>
                  <TouchableOpacity onPress={() => currentSong > 0 ? previousStoryPlayNavigation() : ''}
                    style={{ paddingRight: 34 }}>
                    <SkipBack />

                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      await TrackPlayer.seekTo(progress.position - 10);
                    }
                    }
                  ><RotateL /></TouchableOpacity>
                  <View style={{ marginHorizontal: 15 }}>
                    <TouchableOpacity
                      onPress={async () => {
                        // await TrackPlayer.skip(1);
                        togglePlayback(playbackState);
                      }}
                      style={{ backgroundColor: '#FF0000', alignItems: 'center', justifyContent: 'center', height: 50, width: 48, borderRadius: 50 }}>
                      {playbackState === State.Paused || playbackState === State.Ready ?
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
                  ><RotateR /></TouchableOpacity>
                  <TouchableOpacity onPress={() => allEpisodes.length - 1 > currentSong ? nextStoryPlayNavigation() : ''}
                    style={{ paddingLeft: 34 }}>
                    <SkipForward />

                  </TouchableOpacity>
                </View>
              </View>
              <BannerAds />
            </View>
          }

          <View style={{ marginHorizontal: 22 }}>
            <View style={{ paddingVertical: 19 }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '500' }}>{storyDetails?.name}</Text>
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
                        <FontAwesome name="heart" color={"red"} style={{ fontSize: 16 }} />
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

            <View style={{}}>
              <BannerAds />
            </View>

            <TouchableOpacity
              // onPress={() => rewarded.load()}
              // onPress={() => authorPage(storyDetails?.author_id)}
              style={{ flexDirection: 'row', alignItems: 'center', marginTop: 15 }}>
              <View>
                {
                  storyDetails?.author_image &&
                  <FastImage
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
              {(playbackState === State.Playing || playbackState === State.Paused || playbackState === State.Ready || playbackState === State.Connecting || playbackState === State.Buffering) && playStory &&
                <TouchableOpacity onPress={() => reviewPage()} style={{ borderColor: '#ff0000', borderWidth: 1, marginRight: 5, backgroundColor: '#ff0000', paddingHorizontal: 13, paddingVertical: 6, borderRadius: 30 }}>
                  <Text style={{ color: '#fff' }}>Comments ({storyDetails?.total_review})</Text>
                </TouchableOpacity>
              }
            </View>

            {
              storyDetails?.episodes && storyDetails?.episodes.map((singleStore: any, index: number) => {
                return (
                  <View style={{ width: '100%' }} key={index}>
                    <TouchableOpacity disabled={singleStore?.episode_status === true ? false : true} onPress={() => singleStore?.episode_status ? playNavigationButton(index, singleStore?.id) : {}} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, borderBottomColor: '#262626', borderBottomWidth: 2 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {
                          singleStore?.image &&
                          <FastImage
                            source={{ uri: singleStore?.image }}
                            style={{ width: 79, height: 79, borderRadius: 8 }}
                            blurRadius={singleStore?.episode_status === false ? 15 : 0}
                          />
                        }

                        {singleStore?.episode_status === false &&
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
                          singleStore?.episode_status === true && oldStoreId == storyId && playbackState === 'playing' && currentSong === index ?
                            <AntDesign name="pausecircle" color={"#fff"} style={{ fontSize: 26 }} />
                            : singleStore?.episode_status === false ?
                              <FontAwesome name="lock" color={"#fff"} style={{ fontSize: 26 }} />

                              :
                              <AntDesign name="play" color={"#fff"} style={{ fontSize: 26 }} />
                        }
                      </View>

                    </TouchableOpacity>
                  </View>
                )

              })}

          </View>

        </ScrollView>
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
    width: screenWidth,
    height: 295,
    resizeMode: 'cover',
  },
  playImage: {
    width: '95%',
    height: '90%',
    resizeMode: 'cover',
    borderRadius: 10
  },

});

export default React.memo(StoryDetails);