import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    BackHandler,
} from 'react-native';
import React, { memo, useEffect, useState, useCallback, useRef } from 'react';
import TrackPlayer, {
    Event,
    State,
    usePlaybackState,
    useProgress,
    useTrackPlayerEvents,
} from 'react-native-track-player';
import FastImage from '@d11/react-native-fast-image';
import { screenWidth } from '../../constant';
import { useDispatch, useSelector } from 'react-redux';
import Slider from '@react-native-community/slider';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {
    formatTime,
    getTrackPlayerProgressTime,
} from '../../helpers/storyPageHelper';
import { store } from '../../store';
import {
    setCurrentAudioData,
    setIsPlayingAudioOrTrailer,
} from '../../features/audioSlice';
import TrailerAudio from '../TrailerAudio';
import AudioLockModal from '../AudioLockModal';
import { useNavigation } from '@react-navigation/native';
import { shouldShowAds } from '../../helpers/ads';
import { updateLastAppuseDataApi, updatePlayCountApi } from '../../Util';
import VersionInfo from 'react-native-version-info';
// import KeepAwake from 'react-native-keep-awake';
import KeepAwake, { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake';
import PlayerPageBannerAd from '../BannerAds/PlayerPageBannerAd';
import { useRewardedAds } from './useRewardedAdsHook';

const StoryPlayerSection = ({ storyData = null }: any) => {

    const dispatch = useDispatch()
    const navigation = useNavigation<any>();
    const playbackState: any = usePlaybackState();
    const progress = useProgress();
    const lastEpisodeRef = useRef(null);
    const { episodes, currentAudioData, isPlayingAudioOrTrailer } = useSelector(
        (state: any) => state?.audioStore,
    );

    const [showAudioLockModal, setShowAudioLockModal] = useState(false);
    const [showTrailer, setShowTrailer] = useState(false);
    const [lastDuration, setLastDuration] = useState(0);
    const [lockedUiState, setLockedUiState] = useState<"playing" | "paused" | null>(null);


    const { showFastAd, showLastAd, fastLoaded, lastLoaded, isShowingAd } =
        useRewardedAds();


    useEffect(() => {
        const listner = BackHandler.addEventListener('hardwareBackPress', () => {
            dispatch(setIsPlayingAudioOrTrailer(null))
            return false;
        })

        return () => listner.remove()
    }, [])

    // Persist last duration
    useEffect(() => {
        if (isPlayingAudioOrTrailer === 'audio' && progress.position > 0) {
            setLastDuration(progress.position);
        }
    }, [progress.position]);

    useEffect(() => {
        if (isShowingAd) {
            // freeze UI while ad is showing
            return;
        }

        // debounce logic after ad closes
        let timeout: NodeJS.Timeout | null = null;
        if (lockedUiState) {
            timeout = setTimeout(() => setLockedUiState(null), 500); // unlock after 0.5s
        }

        return () => {
            if (timeout) clearTimeout(timeout);
        };
    }, [isShowingAd, lockedUiState]);

    // compute what the UI should show
    const isPlayingUi = lockedUiState
        ? lockedUiState === "playing"
        : playbackState.state === State.Playing;

    // Wake lock for audio playback
    useEffect(() => {
        const isPlaying = playbackState.state === State.Playing;
        const isPaused = playbackState.state === State.Paused;

        if (isPlaying && !isPaused && shouldShowAds()) {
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
    }, [playbackState]);

    // Open trailer logic
    useEffect(() => {
        if (!storyData) return;

        if (
            currentAudioData?.currentSongData?.story_id === storyData?.id &&
            (playbackState.state === State.Paused ||
                playbackState.state === State.Stopped)
        ) {
            if (['audio', 'trailer'].includes(isPlayingAudioOrTrailer)) {
                setShowTrailer(false);
            } else {
                store.dispatch(setIsPlayingAudioOrTrailer('audio'));
                TrackPlayer.add([currentAudioData?.currentSongData]).then(() => {
                    if (lastDuration) {
                        TrackPlayer.seekTo(lastDuration);
                    }
                });
            }
        } else {
            setShowTrailer(true);
        }
    }, [storyData, currentAudioData, isPlayingAudioOrTrailer, playbackState]);

    // Ads check at milestones
    useEffect(() => {
        if (!shouldShowAds() || isPlayingAudioOrTrailer !== 'audio' || isShowingAd) return;
        showAdsCallback()
    }, [progress, playbackState, isPlayingAudioOrTrailer, showFastAd, showLastAd, isShowingAd]);

    const showAdsCallback = useCallback(async () => {
        const playingTime = getTrackPlayerProgressTime(progress.position.toFixed(0));
        const lastTime = getTrackPlayerProgressTime(
            +progress.duration.toFixed(0) - 10,
        );

        const isPlaying = playbackState.state === State.Playing;

        if (isPlaying) {
            console.log('playingTime ', playingTime);

            if (+playingTime === 10) {
                console.log(1);
                await TrackPlayer.pause();
                showFastAd();
            }
            if (playingTime === lastTime) {
                await TrackPlayer.pause();
                showLastAd();
            }
        }
    }, [progress, playbackState, isPlayingAudioOrTrailer, showFastAd, showLastAd, isShowingAd]);

    // Track change event
    useTrackPlayerEvents([Event.PlaybackActiveTrackChanged], async (event: any) => {
        if (event.type === Event.PlaybackActiveTrackChanged && event.track) {
            updateLastAppUseData();
            console.log('Track changed: ', event.track);
            console.log(lastEpisodeRef.current, event.track.episode_id);

            if (event.track && lastEpisodeRef.current !== event.track.episode_id && isPlayingAudioOrTrailer !== 'trailer') {
                lastEpisodeRef.current = event.track.episode_id;
                console.log(1);
                
                updatePlayCount(event.track.episode_id);
            }

            if (
                event.track?.episode_status === false &&
                shouldShowAds() &&
                event?.index > 0
            ) {
                await TrackPlayer.stop();
                setShowAudioLockModal(true);
            } else if (event?.track?.episode_status) {
                store.dispatch(
                    setCurrentAudioData({
                        currentSongIndex: currentAudioData?.currentSongIndex,
                        currentSongData: event?.track,
                        currentStoryId: event?.track?.story_id,
                    }),
                );
            }
        }
    });

    const updateLastAppUseData = async () => {
        const param = { app_version: VersionInfo.appVersion.toString() };
        await updateLastAppuseDataApi(param).catch(() => { });
    };

    const updatePlayCount = async (episodeId: string) => {
        if (!episodeId) return;
        let body = {
            episodeId: episodeId,
            seriesId: storyData?.id,
        };

        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
            frmdata.append(key, value);
        }
        try {
            console.log(body);

            await updatePlayCountApi(frmdata);
        } catch { }
    };

    // Handlers
    const togglePlay = async () => {
        if (isShowingAd) return;

        if ([State.Paused, State.Ready].includes(playbackState.state)) {
            await TrackPlayer.play();
            store.dispatch(setIsPlayingAudioOrTrailer('audio'));
            setLockedUiState("playing");
        } else {
            await TrackPlayer.pause();
            setLockedUiState("paused");
        }
    };
    // console.log(currentAudioData);

    const controllerAction = useCallback(
        async (action: 'skip-back' | 'skip-forward' | 'next' | 'back') => {
            if (isShowingAd) return;

            switch (action) {
                case 'skip-back':
                    return TrackPlayer.seekTo(progress.position - 10);
                case 'skip-forward':
                    return TrackPlayer.seekTo(progress.position + 10);
                case 'next':
                    if (currentAudioData?.currentSongIndex < episodes.length - 1) {
                        const nextIndex = currentAudioData.currentSongIndex + 1;

                        if (
                            shouldShowAds() &&
                            !episodes[nextIndex]?.episode_status
                        ) {
                            setShowAudioLockModal(true);
                            return;
                        }
                        await TrackPlayer.reset();
                        await TrackPlayer.add([episodes[nextIndex]]);
                        store.dispatch(
                            setCurrentAudioData({
                                currentSongIndex: nextIndex,
                                currentSongData: episodes[nextIndex],
                                currentStoryId: storyData?.id,
                            }),
                        );
                        await TrackPlayer.play();
                    }
                    break;
                case 'back':
                    if (currentAudioData?.currentSongIndex > 0) {
                        const prevIndex = currentAudioData.currentSongIndex - 1;
                        await TrackPlayer.reset();
                        await TrackPlayer.add([episodes[prevIndex]]);
                        store.dispatch(
                            setCurrentAudioData({
                                currentSongIndex: prevIndex,
                                currentSongData: episodes[prevIndex],
                                currentStoryId: storyData?.id,
                            }),
                        );
                        await TrackPlayer.play();
                    }
                    break;
            }
        },
        [progress.position, currentAudioData, episodes, storyData, isShowingAd],
    );

    if (!storyData) return null;

    const showAudioPlayer =
        isPlayingAudioOrTrailer === 'audio' &&
        currentAudioData?.currentSongData?.story_id === storyData?.id;

    const isPlaying = playbackState.state === State.Playing;

    return (
        <View style={styles.container}>
            {showAudioPlayer ? (
                <View>
                    <FastImage
                        source={{ uri: currentAudioData?.currentSongData?.artwork }}
                        style={styles.bigBanner}
                        resizeMode="stretch"
                    />
                    <PlayerPageBannerAd />
                    <Text style={styles.storyname}>
                        {currentAudioData?.currentSongData?.title}
                    </Text>

                    {/* Timers */}
                    <View style={styles.timerContainer}>
                        <Text style={styles.timer}>
                            {formatTime(progress.position.toFixed(0))}
                        </Text>
                        <Text style={styles.timer}>
                            {formatTime(progress.duration.toFixed(0))}
                        </Text>
                    </View>

                    {/* Slider */}
                    <Slider
                        maximumValue={progress.duration}
                        minimumValue={0}
                        value={progress.position}
                        thumbTintColor="#FF0000"
                        minimumTrackTintColor="#FF0000"
                        maximumTrackTintColor="#fff"
                        onSlidingComplete={val => TrackPlayer.seekTo(val)}
                        style={{ marginTop: 15 }}
                    />

                    {/* Controls */}
                    <View style={styles.controller}>
                        <TouchableOpacity onPress={() => controllerAction('back')}>
                            <Image
                                source={require('../../../assets/icons/skip-back.png')}
                                style={{ width: 25, height: 25 }}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => controllerAction('skip-back')}>
                            <Image
                                source={require('../../../assets/icons/rotateL.png')}
                                style={{ width: 30, height: 30 }}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.playButton} onPress={togglePlay}>
                            {isPlayingUi ? (
                                <AntDesign color="#000" name="pause" size={25} />
                            ) : (
                                <Feather color="#000" name="play" size={20} />
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => controllerAction('skip-forward')}>
                            <Image
                                source={require('../../../assets/icons/rotateR.png')}
                                style={{ width: 30, height: 30 }}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => controllerAction('next')}>
                            <Image
                                source={require('../../../assets/icons/skip-forward.png')}
                                style={{ width: 25, height: 25 }}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <>
                    <FastImage
                        source={{ uri: storyData?.image1 }}
                        style={styles.bigBanner}
                        resizeMode="stretch"
                    />
                    {showTrailer && (
                        <TrailerAudio isPlaying={isPlaying} storyData={storyData} />
                    )}
                </>
            )}

            {/* Lock Modal */}
            {showAudioLockModal && (
                <AudioLockModal
                    playAudio
                    showClose
                    onClose={async () => {
                        await TrackPlayer.stop();
                        await TrackPlayer.reset();
                        setShowAudioLockModal(false);
                    }}
                    onPressSubScribe={async () => {
                        await TrackPlayer.stop();
                        await TrackPlayer.reset();
                        setShowAudioLockModal(false);
                        navigation.navigate('PaymentMethod');
                    }}
                />
            )}
        </View>
    );
};

export default memo(StoryPlayerSection);

const styles = StyleSheet.create({
    container: {},
    bigBanner: {
        width: screenWidth,
        height: 300,
    },
    storyname: {
        fontSize: 12,
        color: '#fff',
        textAlign: 'center',
        marginTop: 25,
    },
    timerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 15,
        marginTop: 15,
    },
    timer: { fontSize: 12, color: '#fff' },
    controller: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 45,
        marginTop: 10,
    },
    playButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#ff0000',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
