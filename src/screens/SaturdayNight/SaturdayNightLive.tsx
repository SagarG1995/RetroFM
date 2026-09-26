import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ToastAndroid,
  Keyboard,
  Platform,
} from 'react-native';
import React, {
  ComponentType,
  useEffect,
  useRef,
  useState,
} from 'react';
import HomeHeader from '../../components/HomeHeader';
import { useDispatch, useSelector } from 'react-redux';
import FastImage from '@d11/react-native-fast-image';
import AuthorCard from './component/AuthorCard';
import TrackPlayer, {
  State,
  usePlaybackState,
  useProgress,
} from 'react-native-track-player';
import Slider from '@react-native-community/slider';
import { formatTime, timeToSeconds } from '../../helpers/storyPageHelper';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { IconProps } from 'react-native-vector-icons/Icon';
import AdsPopup from './component/AdsPopup';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import KeepAwake from 'react-native-keep-awake';
import { shouldShowAds } from '../../helpers/ads';
import CommentSection from './component/CommentSection';
import { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { logCustomEvent } from '../../helpers/analyticsHelper';
import { makeCommentInEpisode } from '../../Util';
import { addDoc, collection, getFirestore, serverTimestamp } from '@react-native-firebase/firestore';
import { getApp } from '@react-native-firebase/app';
import LiveCountdown from '../Home/component/LiveCountdown';
import { KeyboardAvoidingView, KeyboardProvider } from 'react-native-keyboard-controller';


export const AntDesign = AntDesignIcon as unknown as ComponentType<IconProps>;
export const Feather = FeatherIcon as unknown as ComponentType<IconProps>;

type PauseReason = 'USER' | 'AD' | null;
type AudioMode = 'LIVE' | 'AD' | 'PAUSED_BY_USER';

const SaturdayNightLive = () => {

  const { t } = useTranslation()
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const playback = usePlaybackState();
  const playerState = playback.state;
  const progress = useProgress();
  const userauth = useSelector((state: any) => state?.userauth)
  const app = getApp();
  const db = getFirestore(app, 'retrofm-saturday-night-comments-live');

  const pauseReason = useRef<PauseReason>(null);
  const currentAdRef = useRef<any>(null);

  const { upcomingEvents } = useSelector(
    (state: any) => state?.saturdayNight
  );
  console.log(upcomingEvents);
  
  const [showAd, setShowAd] = useState(false)
  const [commentValue, setCommentValue] = useState('')

  const AD_KEY = `WATCHED_ADS_`;

  useEffect(() => {
  const clearWatchedAds = async () => {
    await AsyncStorage.removeItem(AD_KEY);
  };

  clearWatchedAds();
}, []);

  const adsTimeline = upcomingEvents.ad_details.map((ad: any) => ({
    id: ad.ad_id,
    time: timeToSeconds(ad.ad_time),
    duration: timeToSeconds(ad.ad_duration),
    audio: ad.ad_audio,
  }));

  const getWatchedAds = async () => {
    const data = await AsyncStorage.getItem(AD_KEY);
    return data ? JSON.parse(data) : [];
  };

  const markAdWatched = async (adId: string) => {
    const watched = await getWatchedAds();
    if (!watched.includes(adId)) {
      await AsyncStorage.setItem(AD_KEY, JSON.stringify([...watched, adId]));
    }
  };

  const getLiveOffsetSeconds = (liveStartISO: string) => {
    const liveStart = new Date(liveStartISO).getTime();
    const now = Date.now();
    return Math.max(0, Math.floor((now - liveStart) / 1000));
  };

  const startLiveAudio = async () => {
    const offset = getLiveOffsetSeconds(upcomingEvents.saturday_night_date);

    await TrackPlayer.reset();
    await TrackPlayer.add({
      id: 'LIVE_AUDIO',
      url: upcomingEvents.audio_url,
      title: upcomingEvents.name,
      duration: timeToSeconds(upcomingEvents.total_duration),
    });

    await TrackPlayer.seekTo(offset);
    await TrackPlayer.play();
  };

  const playAd = async (ad: any) => {
    currentAdRef.current = ad;
    pauseReason.current = 'AD';

    await TrackPlayer.pause();

    await TrackPlayer.reset();
    await TrackPlayer.add({
      id: `AD_${ad.id}`,
      url: ad.audio,
      title: 'Advertisement',
    });
    setShowAd(true)
    await TrackPlayer.play();
  };

  useEffect(() => {
    const isPlaying = playerState === State.Playing;
    const isPaused = playerState === State.Paused;

    if (isPlaying && !isPaused) {
      // KeepAwake.activate();
      activateKeepAwake()
    } else {
      // KeepAwake.deactivate();
      deactivateKeepAwake()
    }

    return () => {
      // KeepAwake.deactivate();
      deactivateKeepAwake()
    };
  }, [playerState]);

  useEffect(() => {
    const interval = setInterval(async () => {
      const offset = getLiveOffsetSeconds(upcomingEvents.saturday_night_date);
      const watchedAds = await getWatchedAds();
      console.log('watchedAds ',watchedAds);
      console.log('adsTimeline',adsTimeline);

      const adToPlay = adsTimeline.find(
        (ad: any) =>
          offset >= ad.time &&
          // offset < ad.time + ad.duration &&
          !watchedAds.includes(ad.id + '')
      );
      console.log('adToPlay ',adToPlay);

      console.log('currentAdRef ',currentAdRef);


      if (adToPlay && !currentAdRef.current) {
        playAd(adToPlay);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    startLiveAudio()

    return () => {
      TrackPlayer.stop()
      TrackPlayer.reset()
    }
  }, [])

  useEffect(() => {
    if (playerState === State.Ended && pauseReason.current === 'AD') {
      markAdWatched(currentAdRef.current.id + '');
      currentAdRef.current = null;
      pauseReason.current = null;
      setShowAd(false)
      startLiveAudio(); // 🔥 recalculates offset
    }
  }, [playerState]);


  const onPlayPausePress = async () => {
    if (playerState === State.Playing) {
      pauseReason.current = 'USER';
      await TrackPlayer.pause();
    } else {
      pauseReason.current = null;
      startLiveAudio(); // NOT resume
    }
  };

  const sendCommentToFirestore = async () => {
    if (!commentValue.trim()) return;
    Keyboard.dismiss()
    try {
      await addDoc(
        collection(db, 'live-comments', upcomingEvents?.id, 'Comments'),
        {
          comment: commentValue,
          story_id: upcomingEvents?.id,
          name: userauth?.user?.name,
          profile_image: userauth?.user?.image_thumb,
          timestamp: serverTimestamp(),
        }
      ).catch(err => console.log(err));

      setCommentValue('');
      console.log('Comment added 🔥');
      sendCommentToDB()
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const sendCommentToDB = async () => {

    let body = {
      seriesId: "",
      episodeId: upcomingEvents?.id,
      comment: commentValue
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await makeCommentInEpisode(frmdata);
      const resStatus = response?.data?.status;
      if (resStatus === true) {
        logCustomEvent("ADD_COMMENT_LIVE_EPISODE", {
          story_id: upcomingEvents?.id,
          user_phone: userauth?.user?.phone
        })
        ToastAndroid.show(
          response?.data?.message,
          ToastAndroid.SHORT,
        );
        setCommentValue('');
      }
    } catch (error) {
    }
  }

  /* -------------------- UI -------------------- */
  return (
    <KeyboardProvider>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      // behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      behavior='padding'
      // keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80}
    >
      <View style={styles.container}>
        <HomeHeader showBack showSearch={false} />
        <View style={styles.content}>
          <View style={styles.row}>
            <View style={styles.bannerContainer}>
              <FastImage
                source={{ uri: upcomingEvents?.image1 }}
                style={styles.bannerImage}
                resizeMode="cover"
              />
            </View>
            <View>
              <Text style={styles.storyname}>
                {upcomingEvents?.name ?? 'No Story Name'}
              </Text>
              <LiveCountdown
                startDateTime={upcomingEvents?.saturday_night_date ? upcomingEvents?.saturday_night_date : '2026-01-01T22:00:00'}
                duration={upcomingEvents?.total_duration ? upcomingEvents?.total_duration : "00:20:14"}
                containerStyle={{ bottom: 30, backgroundColor: "transparent", left: '50%', transform: [{ translateX: '-50%' }] }}
              />
            </View>
          </View>
          <View style={{ marginTop: 5 }}>
            <Slider
              minimumValue={0}
              maximumValue={progress.duration || 1}
              value={progress.position}
              disabled
              onSlidingComplete={(value) => TrackPlayer.seekTo(value)}
              minimumTrackTintColor="#FF0000"
              maximumTrackTintColor="#d6cccc"
              style={{ marginTop: 15 }}
            />
            <View style={styles.playerRow}>
              <Text style={styles.progress}>
                {formatTime(progress.position.toFixed(0))}
              </Text>

              <TouchableOpacity
                style={styles.playButton}
                onPress={onPlayPausePress}
              >
                {playerState === State.Playing ? (
                  <AntDesign name="pause" size={25} color="#000" />
                ) : (
                  <Feather name="play" size={25} color="#000" />
                )}
              </TouchableOpacity>

              <Text style={styles.progress}>
                {formatTime(progress.duration?.toFixed(0) || '0')}
              </Text>
            </View>
          </View>

          {/* <View style={{ flex: 1, marginTop: 20 }}> */}
          <CommentSection isLive heading={t('live_comments')} storyid={upcomingEvents?.id} />
          {/* </View> */}

          <View style={[styles.inputContainer, { marginBottom: insets.bottom }]}>
            <TextInput
              multiline
              scrollEnabled
              style={styles.input}
              placeholder={t('type_here')}
              placeholderTextColor={'#d0c3c3'}
              value={commentValue}
              onChangeText={setCommentValue}
              // textAlignVertical='top'
            />
            <TouchableOpacity style={styles.commentButton} onPress={sendCommentToFirestore}>
              <Text style={styles.commentButtonLabel}>{t('send')}</Text>
            </TouchableOpacity>
          </View>
        </View>


        <AdsPopup
          visible={showAd}
          // visible={true}
          currentAd={currentAdRef}
        // visible={true}
        />
      </View>
    </KeyboardAvoidingView>
    </KeyboardProvider>
  );
};

export default SaturdayNightLive;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  bannerContainer: {
    width: 100,
    height: 100,
    borderRadius: 100 / 2,
    borderColor: '#6c6b6b',
    borderWidth: 3,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    // borderRadius: 10,
    // backgroundColor: '#333',
  },
  storyname: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 13
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginTop: 10,
  },
  progress: {
    fontSize: 12,
    color: '#fff',
  },
  playButton: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderTopColor: '#f3e9e9',
    borderTopWidth: 1
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 60,
    borderWidth: 1,
    borderColor: '#c4c2c2',
    paddingTop: 0,
    paddingBottom: 0,
    borderRadius: 20,
    paddingLeft: 10
  },
  commentButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    // backgroundColor: 'red'
  },
  commentButtonLabel: {
    fontSize: 12,
    color: "#000"
  },
});
