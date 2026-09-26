import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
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
import { setIsPlayingAudioOrTrailer } from '../../features/audioSlice';
import Slider from '@react-native-community/slider';
import { formatTime, timeToSeconds } from '../../helpers/storyPageHelper';
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { IconProps } from 'react-native-vector-icons/Icon';
import AdsPopup from './component/AdsPopup';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import KeepAwake from 'react-native-keep-awake';
import { shouldShowAds } from '../../helpers/ads';
import CommentModal from './component/CommentSection';
import { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake';


export const AntDesign = AntDesignIcon as unknown as ComponentType<IconProps>;
export const Feather = FeatherIcon as unknown as ComponentType<IconProps>;

type PauseReason = 'USER' | 'AD' | null;
type AudioMode = 'LIVE' | 'AD' | 'PAUSED_BY_USER';

const SaturdayNightLive = () => {
  const dispatch = useDispatch();
  const playback = usePlaybackState();
  const playerState = playback.state;
  const progress = useProgress();

  const pauseReason = useRef<PauseReason>(null);
  const currentAdRef = useRef<any>(null);

  const { upcomingEvents } = useSelector(
    (state: any) => state?.saturdayNight
  );

  const [showAd, setShowAd] = useState(false)
  const [openCommentModal, setOpenCommentModal] = useState(false)

  const AD_KEY = `WATCHED_ADS_`;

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
    // console.log(upcomingEvents);

    const interval = setInterval(async () => {
      const offset = getLiveOffsetSeconds(upcomingEvents.saturday_night_date);
      const watchedAds = await getWatchedAds();
      // console.log('watchedAds ',watchedAds);
      // console.log('adsTimeline',adsTimeline);

      const adToPlay = adsTimeline.find(
        (ad: any) =>
          offset >= ad.time &&
          // offset < ad.time + ad.duration &&
          !watchedAds.includes(ad.id)
      );
      // console.log('adToPlay ',adToPlay);

      // console.log('currentAdRef ',currentAdRef);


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
      markAdWatched(currentAdRef.current.id);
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

  /* -------------------- UI -------------------- */
  return (
    <View style={styles.container}>
      <HomeHeader showBack showSearch={false} />

      <ScrollView contentContainerStyle={styles.scrollview}>
        <FastImage
          source={{ uri: upcomingEvents?.image1 }}
          style={styles.audioImage}
          resizeMode="stretch"
        />

        {/* LIVE INDICATOR (NO SEEK) */}
        <Slider
          minimumValue={0}
          maximumValue={progress.position}
          value={progress.position}
          disabled
          // thumbTintColor="transparent"
          minimumTrackTintColor="#FF0000"
          maximumTrackTintColor="#5eff00"
          style={{ marginTop: 15 }}
        />

        <View style={styles.timerRow}>
          <Text style={styles.progress}>
            {formatTime(progress.position.toFixed(0))}
          </Text>

          <TouchableOpacity
            style={styles.playButton}
            onPress={onPlayPausePress}
            disabled={showAd}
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

        <Text style={styles.storyname}>
          {upcomingEvents?.name ?? 'No Story Name'}
        </Text>
        <TouchableOpacity style={styles.commentButton} onPress={() => setOpenCommentModal(true)}>
          <Text style={styles.commentButtonLabel}>Comments</Text>
        </TouchableOpacity>


        {/* <Text style={styles.description}>
          {upcomingEvents?.description}
        </Text> */}

        {/* <AuthorCard /> */}
      </ScrollView>
      {
        openCommentModal &&
        <CommentModal storyid={upcomingEvents?.id} onClose={() => setOpenCommentModal(false)} />
      }

      <AdsPopup visible={showAd} />
    </View>
  );
};

export default SaturdayNightLive;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollview: {
    flexGrow: 1,
    paddingBottom: 40,
    paddingHorizontal: 15,
  },
  audioImage: {
    width: '100%',
    height: 300,
    borderRadius: 10,
    backgroundColor: '#333',
  },
  timerRow: {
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
  storyname: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 35,
  },
  description: {
    fontSize: 12,
    color: '#fff',
    marginTop: 10,
  },
  commentButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderColor: '#615f5f',
    borderWidth: 1,
    alignSelf: 'flex-start',
    marginTop: 20,
    borderRadius: 10
  },
  commentButtonLabel: {
    color: "#fff",
    fontSize: 12
  }
});
