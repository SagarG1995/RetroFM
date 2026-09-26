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

export const AntDesign = AntDesignIcon as unknown as ComponentType<IconProps>;
export const Feather = FeatherIcon as unknown as ComponentType<IconProps>;

type PauseReason = 'USER' | 'AD' | null;

const SaturdayNightLive = () => {
  const dispatch = useDispatch();
  const playback = usePlaybackState();
  const playerState = playback.state;
  const progress = useProgress();

  const { upcomingEvents } = useSelector(
    (state: any) => state?.saturdayNight
  );
  // console.log(upcomingEvents);
  
  const [showAd, setShowAd] = useState(false);

  const adTriggeredRef = useRef(false);
  const pausedPositionRef = useRef(0);
  const pauseReasonRef = useRef<PauseReason>(null);

  const playbackStartRef = useRef<number>(0);

  const adTimeInSeconds = upcomingEvents?.ad_time
    // ? timeToSeconds(upcomingEvents.ad_time)
    ? timeToSeconds("00:00:10")
    : null;

  const adDurationInSeconds = upcomingEvents?.ad_duration
    // ? timeToSeconds(upcomingEvents.ad_duration)
    ? timeToSeconds("00:00:5")
    : 0;


  const getLiveElapsedSeconds = () => {
    // console.log(upcomingEvents);
    if (!upcomingEvents?.saturday_night_date) return 0;
    
    const liveStart = new Date(upcomingEvents.saturday_night_date).getTime();
    const now = Date.now();

    return Math.max(0, Math.floor((now - liveStart) / 1000));
  };

  /* -------------------- INIT LIVE AUDIO -------------------- */
  useEffect(() => {
    setupLiveAudio();

    return () => {
      // TrackPlayer.stop();
      // TrackPlayer.reset();
    };
  }, []);

  const setupLiveAudio = async () => {
    try {

      const queue = await TrackPlayer.getQueue();
      console.log('in queue ',queue.length);
      
      // ✅ Live already playing → do nothing
      if (queue.length > 0) {
        // return;
      }

      await TrackPlayer.reset();

      const elapsedSeconds = getLiveElapsedSeconds();
      console.log('elapsedSeconds ',elapsedSeconds);
      
      await TrackPlayer.add({
        id: 'live-audio',
        url: upcomingEvents?.audio_url,
        title: upcomingEvents?.name,
        artist: 'Live Event',
      });

      playbackStartRef.current =
        Date.now() - elapsedSeconds * 1000;

      // 🔥 Seek user to current live position
      if (elapsedSeconds > 0) {
        await TrackPlayer.seekTo(elapsedSeconds);
      }

      await TrackPlayer.play();

      dispatch(setIsPlayingAudioOrTrailer('LIVE_AUDIO'));
    } catch (e) {
      console.log('Live audio error', e);
    }
  };

  /* -------------------- PLAY / PAUSE -------------------- */
  const onPlayPausePress = async () => {
    if (showAd) return;

    // USER PAUSE
    if (playerState === State.Playing) {
      pauseReasonRef.current = 'USER';
      await TrackPlayer.pause();
      return;
    }

    // USER RESUME → JUMP TO LIVE
    if (pauseReasonRef.current === 'USER') {
      const elapsed =
        Math.floor(
          (Date.now() - (playbackStartRef.current ?? Date.now())) /
          1000
        );

      await TrackPlayer.seekTo(elapsed);
      await TrackPlayer.play();

      pauseReasonRef.current = null;
    }
  };

  /* -------------------- AD TRIGGER -------------------- */
  useEffect(() => {
    if (
      adTimeInSeconds == null ||
      adTriggeredRef.current ||
      showAd ||
      upcomingEvents?.show_ad === false
    ) {
      return;
    }

    if (progress.position.toFixed(0) >= adTimeInSeconds) {
      triggerAd();
    }
  }, [progress.position, adTimeInSeconds.adTriggeredRef, showAd]);

  const triggerAd = async () => {
    adTriggeredRef.current = true;

    pauseReasonRef.current = 'AD';
    pausedPositionRef.current = progress.position;

    await TrackPlayer.pause();
    await TrackPlayer.reset();
    setShowAd(true);

    await TrackPlayer.add({
      id: 'ad',
      url: upcomingEvents.ad_audio,
      title: 'Advertisement',
    });

    await TrackPlayer.play();

    setTimeout(() => {
      closeAdAndResume();
    }, adDurationInSeconds * 1000);
  };

  const closeAdAndResume = async () => {
    setShowAd(false);

    await TrackPlayer.reset();

    if (pauseReasonRef.current === 'AD') {
      await TrackPlayer.add({
        id: 'live',
        url: upcomingEvents.audio_url,
        title: upcomingEvents.name,
        isLiveStream: true,
      });
      await TrackPlayer.seekTo(pausedPositionRef.current);
      await TrackPlayer.play();
    }

    pauseReasonRef.current = null;
  };

  /* -------------------- STREAM END -------------------- */
  useEffect(() => {
    if (
      progress.duration > 0 &&
      progress.position >= progress.duration &&
      pauseReasonRef.current === 'USER'

    ) {
      TrackPlayer.stop();
      Alert.alert('Stream Ended', 'This live stream has ended.');
    }
  }, [progress.position]);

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
          thumbTintColor="transparent"
          minimumTrackTintColor="#FF0000"
          maximumTrackTintColor="#444"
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

        <Text style={styles.description}>
          {upcomingEvents?.description}
        </Text>

        <AuthorCard />
      </ScrollView>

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
});
