import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import TrackPlayer, { Event, State, usePlaybackState, useProgress, useTrackPlayerEvents } from 'react-native-track-player';
import FastImage from '@d11/react-native-fast-image';
import { screenWidth } from '../../constant';
import { useSelector } from 'react-redux';
import Slider from '@react-native-community/slider';
import Feather from 'react-native-vector-icons/Feather'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { formatTime, getTrackPlayerProgressTime } from '../../helpers/storyPageHelper';
import { store } from '../../store';
import { clearCurrentSongData, setCurrentAudioData, setIsPlayingAudioOrTrailer } from '../../features/audioSlice';
import TrailerAudio from '../TrailerAudio';
import AudioLockModal from '../AudioLockModal';
import { useNavigation } from '@react-navigation/native';
import { fewardedAdsUnitId, lrewardedAdsUnitId, shouldShowAds } from '../../helpers/ads';
import { updateLastAppuseDataApi, updatePlayCountApi } from '../../Util';
import VersionInfo from 'react-native-version-info'
import AsyncStorage from '@react-native-async-storage/async-storage';
// import KeepAwake from 'react-native-keep-awake';
import { AdEventType, RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
import { setIsAdsShowing } from '../../features/adsSlice';
import PlayerPageBannerAd from '../BannerAds/PlayerPageBannerAd';


const FrewardedAdsId = TestIds.REWARDED // fewardedAdsUnitId()
const Frewarded = RewardedAd.createForAdRequest(FrewardedAdsId, {
    requestNonPersonalizedAdsOnly: true,
});

const LrewardedAdsId = TestIds.REWARDED // lrewardedAdsUnitId()
const Lrewarded = RewardedAd.createForAdRequest(LrewardedAdsId, {
    requestNonPersonalizedAdsOnly: true,
});

const StoryPlayerSection = ({
    storyData = null
}: any) => {

    const navigation = useNavigation<any>()
    const playbackState = usePlaybackState();
    const progress = useProgress()

    const { episodes, currentAudioData, isPlayingAudioOrTrailer } = useSelector((state: any) => state?.audioStore)
    const [showAudioLockModal, setShowAudioLockModal] = useState(false)

    const [isPlaying, setIsPlaying] = useState(false)
    const [isPaused, setIsPaused] = useState(false)
    const [currentSongDetails, setCurrentSongDetails] = useState<any>(null)
    const [showTrailer, setShowTrailer] = useState(false)
    const [lastDuration, setLastDuration] = useState(0)
    const [fRewardedLoaded, setFrewardedLoaded] = useState(false);
    const [lRewardedLoaded, setLrewardedLoaded] = useState(false);


    useEffect(() => {
        try {
            Frewarded.load()
        } catch (error) {
            console.log('fast ads loading error ', error);
            setFrewardedLoaded(false);
        }
        try {
            Lrewarded.load()
        } catch (error) {
            console.log('last ads loading error ', error);
            setLrewardedLoaded(false)
        }

        const FunsubscribeLoaded = Frewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
            setFrewardedLoaded(true);
        })

        const LunsubscribeLoaded = Lrewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
            setLrewardedLoaded(true)
        })

        // const FunsubscribeNotEarned = Frewarded.addAdEventListener(
        //     AdEventType.CLOSED,
        //     data => {
        //         console.log('User not earned reward of fast ad', data);
        //         // store.dispatch(setIsAdsShowing(false))
        //     },
        // );

        // const LunsubscribeNotEarned = Lrewarded.addAdEventListener(
        //     AdEventType.CLOSED,
        //     data => {
        //         console.log('User not earned reward of last ad', data);
        //         // store.dispatch(setIsAdsShowing(false))
        //     },
        // );

        const FunsubscribeEarned = Frewarded.addAdEventListener(
            RewardedAdEventType.EARNED_REWARD,
            reward => {
                console.log('User earned reward of ', reward);
                // store.dispatch(setIsAdsShowing(false))
            },
        );

        const LunsubscribeEarned = Lrewarded.addAdEventListener(
            RewardedAdEventType.EARNED_REWARD,
            reward => {
                console.log('User earned reward of ', reward);
                // store.dispatch(setIsAdsShowing(false))
            },
        );
        return () => {
            FunsubscribeLoaded();
            LunsubscribeLoaded();
            FunsubscribeEarned()
            LunsubscribeEarned()
            // FunsubscribeNotEarned()
            // LunsubscribeNotEarned()
        }
    }, [])



    useEffect(() => {

        if (playbackState?.state === State.Playing) {
            setIsPlaying(true)
            setIsPaused(false)
            // console.log('..2..');
        } else {
            if (playbackState?.state === State?.None || playbackState?.state === State.Stopped) {
                setIsPlaying(false)
                setIsPaused(true)
            }
            if (playbackState.state === State.Ended) {
                setIsPaused(true)
            }
            if (playbackState?.state === State.Paused) {
                setIsPaused(true)
                setIsPlaying(true)
            }
        }
    }, [playbackState])

    useEffect(() => {
        if (isPlaying && isPaused === false && shouldShowAds() === true) {
            KeepAwake.activate();
        } else {
            KeepAwake.deactivate()
        }
    }, [isPlaying, isPaused]);

    useEffect(() => {
        _setplayerDuration()
        // _getduration()
    }, [progress.position])

    const _setplayerDuration = async () => {
        try {
            if (isPlayingAudioOrTrailer === 'audio' && progress.position !== 0) {
                // await AsyncStorage.setItem("lastduration", progress.position + "")
                setLastDuration(+progress.position)
            }
        } catch (error) {
            console.log(error);
        }
    }

    const _getduration = async () => {
        const lastduration = await AsyncStorage.getItem("lastduration")
        if (lastduration) {
            setLastDuration(+lastduration)
        }
    }

    useEffect(() => {
        setCurrentSongDetails(currentAudioData)
    }, [currentAudioData])

    useEffect(() => {
        if (storyData) {
            setTimeout(() => {
                _openTrailer()
            }, 100);
        }
    }, [storyData])

    const _openTrailer = async () => {    

        if (currentSongDetails?.currentSongData?.story_id === storyData?.id && (playbackState?.state === State.Paused || playbackState?.state === State.Stopped)) {
            if (isPlayingAudioOrTrailer === "trailer") {
                setShowTrailer(false)
                setIsPlaying(true)
            } else if (isPlayingAudioOrTrailer === "audio") {
                setShowTrailer(false)
                setIsPlaying(true)
            } else {
                store.dispatch(setIsPlayingAudioOrTrailer('audio'))
                await TrackPlayer.add([currentSongDetails?.currentSongData])
                setIsPlaying(true)
                if (lastDuration) {
                    // await TrackPlayer.seekTo(+lastDuration)
                }
                setTimeout(() => {
                    setIsPaused(true)
                    // console.log('..1..');
                }, 500);
            }

        } else {
            // console.log(2);
            setShowTrailer(true)
        }
    }

    const _onTooglePlaying = async () => {
        if (playbackState.state === State.Paused || playbackState.state === State.Ready) {
            await TrackPlayer.play()
            store.dispatch(setIsPlayingAudioOrTrailer('audio'))
        } else {
            await TrackPlayer.pause()
            // store.dispatch(setIsPlayingAudioOrTrailer(null))
        }
    }

    const _controllerAction = async (action: any) => {
        if (action === "skip-back") {
            await TrackPlayer.seekTo(progress.position - 10);
        }
        if (action === 'skip-forward') {
            await TrackPlayer.seekTo(progress.position + 10);
        }
        if (action === 'next') {
            if (+episodes.length - 1 > +currentAudioData?.currentSongIndex) {
                if (shouldShowAds()) {

                    if (episodes[+currentSongDetails?.currentSongIndex + 1]?.episode_status === false) {
                        // setShowTrailer(false)
                        setShowAudioLockModal(true)
                        return
                    }
                    await TrackPlayer.reset()
                    await TrackPlayer.add([episodes[+currentSongDetails?.currentSongIndex + 1]])
                    store.dispatch(setCurrentAudioData({
                        currentSongIndex: +currentSongDetails?.currentSongIndex + 1,
                        currentSongData: episodes[+currentSongDetails?.currentSongIndex + 1],
                        currentStoryId: storyData?.id,
                    }))
                    await TrackPlayer.play()
                    store.dispatch(setIsPlayingAudioOrTrailer('audio'))
                } else {
                    await TrackPlayer.skipToNext()
                    await TrackPlayer.play()
                    store.dispatch(setIsPlayingAudioOrTrailer('audio'))
                }
            }
        }
        if (action === 'back') {
            if (+currentAudioData?.currentSongIndex > 0) {
                if (shouldShowAds()) {
                    await TrackPlayer.reset()
                    await TrackPlayer.add([episodes[+currentSongDetails?.currentSongIndex - 1]])
                    store.dispatch(setCurrentAudioData({
                        currentSongIndex: +currentSongDetails?.currentSongIndex - 1,
                        currentSongData: episodes[+currentSongDetails?.currentSongIndex - 1],
                        currentStoryId: storyData?.id,
                    }))
                    await TrackPlayer.play()
                    store.dispatch(setIsPlayingAudioOrTrailer('audio'))
                } else {
                    await TrackPlayer.skipToPrevious()
                    await TrackPlayer.play()
                    store.dispatch(setIsPlayingAudioOrTrailer('audio'))
                }
            }
        }
    }

    useEffect(() => {
        const checkProgress = async () => {
            if (shouldShowAds() === false) {
                return
            }
            const playingtime = getTrackPlayerProgressTime(progress.position.toFixed(0))
            const lastplayingtime = getTrackPlayerProgressTime(+progress.duration.toFixed(0) - 10)
            // console.log("playingtime  lastplayingtime ", playingtime, lastplayingtime);

            console.log('====================================');
            console.log('fRewardedLoaded ', fRewardedLoaded);
            console.log('lRewardedLoaded ', lRewardedLoaded);

            console.log('====================================');

            if (playbackState.state === 'playing' && isPlayingAudioOrTrailer === "audio") {
                if (+playingtime === 10 && fRewardedLoaded) {
                    // console.log('fRewardedLoaded =>  ',fRewardedLoaded);

                    if (fRewardedLoaded) {
                        await TrackPlayer.pause();
                        setIsPaused(true)
                        _loadFastRewrdedAd()
                    }
                }
                if (+playingtime === +lastplayingtime && lRewardedLoaded) {
                    await TrackPlayer.pause();
                    setIsPaused(true)
                    _loadLastRewrdedAd()
                }
            }
        };
        checkProgress()
    }, [progress, playbackState])


    const _loadFastRewrdedAd = async () => {
        if (fRewardedLoaded) {
            // await TrackPlayer.seekTo(progress?.duration + 0.4)
            Frewarded.show()
            store.dispatch(setIsAdsShowing(true))
        } else {
            await TrackPlayer.play()
            console.log('could not loaded fast rewarded ad.');
        }
    }

    const _loadLastRewrdedAd = async () => {
        if (lRewardedLoaded) {
            // await TrackPlayer.seekTo(progress?.duration + 0.4)
            Lrewarded.show()
            store.dispatch(setIsAdsShowing(true))
        } else {
            await TrackPlayer.play()
            console.log('could not loaded last rewarded ad.');
        }
    }

    useTrackPlayerEvents([Event.PlaybackActiveTrackChanged], async (event: any) => {
        if (event.type === Event.PlaybackError) {
            console.warn('An error occured while playing the current track.');
        }
        if (event.type === Event.PlaybackActiveTrackChanged) {
            updateLastAppUseData()
            updatePlayCount()
            // console.log(event);


            if (event.track?.episode_status === false && shouldShowAds() && event?.index > 0) {
                await TrackPlayer.stop()
                await TrackPlayer.reset()
                setShowTrailer(false)
                setShowAudioLockModal(true)
            }

            if (event?.track && event?.track?.episode_status === true && event?.track?.is_trailer === false) {
                // console.log('here ===> ');

                if (shouldShowAds() === false) {
                    store.dispatch(setCurrentAudioData({
                        currentSongIndex: event?.index,
                        currentSongData: event?.track,
                        currentStoryId: event?.track?.story_id,
                    }))
                }
            }

            // if (event?.lastTrack && event?.lastIndex >= 0) {
            //     if (shouldShowAds()) {
            //         await TrackPlayer.pause()
            //         setIsPaused(true)
            //     }
            // }

        }
    })

    const updatePlayCount = async () => {

        let body = {
            episodeId: currentAudioData?.currentSongData?.episode_id,
            seriesId: storyData?.id,
        };

        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
            frmdata.append(key, value);
        }
        try {
            const response: any = await updatePlayCountApi(frmdata);
            console.log('response', response.data);

        } catch (error) {
            //console.log(error);
        }
    }

    const updateLastAppUseData = async () => {
        const param = {
            app_version: VersionInfo.appVersion.toString()
        }
        await updateLastAppuseDataApi(param).catch(err => {
            // console.log("updateLastAppuseDataApi error ===> ", err);
        })
    }

    if (storyData === null || storyData === undefined) {
        return null
    }

    return (
        <View style={styles.container} >
            {/* <Text style={{ color: "#fff" }}>{`${isPaused}`}</Text> */}
            {
                (isPlaying && currentSongDetails?.currentSongData?.story_id === storyData?.id && isPlayingAudioOrTrailer === "audio") ?
                    <View>
                        < FastImage source={{ uri: currentSongDetails?.currentSongData?.artwork }
                        } style={styles.bigBanner} resizeMode='stretch' />
                        <PlayerPageBannerAd />
                        <Text style={styles.storyname}>{currentSongDetails?.currentSongData?.title}</Text>
                        < View style={styles.timerContainer} >
                            <Text style={styles.timer}> {formatTime(progress.position.toFixed(0))} </Text>
                            < Text style={styles.timer} > {formatTime(progress.duration.toFixed(0))} </Text>
                        </View>
                        <Slider
                            maximumValue={progress.duration}
                            minimumValue={0}
                            value={progress.position}
                            thumbTintColor={'#FF0000'}
                            minimumTrackTintColor={'#FF0000'}
                            maximumTrackTintColor={'#fff'}
                            style={{
                                marginTop: 15,
                            }}
                            onValueChange={async value => {
                                await TrackPlayer.seekTo(value);
                            }}
                        />
                        < View style={styles.controller} >
                            <TouchableOpacity onPress={() => _controllerAction('back')}>
                                <Image source={require("../../../assets/icons/skip-back.png")} style={{ width: 25, height: 25 }} />
                            </TouchableOpacity>
                            < TouchableOpacity onPress={() => _controllerAction('skip-back')}>
                                <Image source={require("../../../assets/icons/rotateL.png")} style={{ width: 30, height: 30 }} resizeMode='contain' />
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.playButton} onPress={_onTooglePlaying}>
                                {
                                    (!isPaused) ?
                                        <AntDesign color='#000' name="pause" size={25} />
                                        :
                                        <Feather color='#000' name="play" size={20} style={{ paddingLeft: 5 }} />
                                }
                            </TouchableOpacity>

                            < TouchableOpacity onPress={() => _controllerAction('skip-forward')} >
                                <Image source={require("../../../assets/icons/rotateR.png")} style={{ width: 30, height: 30 }} resizeMode='contain' />
                            </TouchableOpacity>
                            < TouchableOpacity onPress={() => _controllerAction('next')} >
                                <Image source={require("../../../assets/icons/skip-forward.png")} style={{ width: 25, height: 25 }} />
                            </TouchableOpacity>
                        </View>
                    </View>
                    :
                    <>
                        <FastImage source={{ uri: storyData?.image1, priority: FastImage.priority.high }} style={styles.bigBanner} resizeMode='stretch' />
                        {
                            (showTrailer) &&
                            <TrailerAudio isPlaying={isPaused ? false : isPlaying} storyData={storyData} />
                        }
                    </>
            }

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
                        navigation.navigate('PaymentMethod');
                    }}
                />
            }
        </View>
    )
}

export default memo(StoryPlayerSection)

const styles = StyleSheet.create({
    container: {

    },
    bigBanner: {
        width: screenWidth,
        height: 300,
    },
    storyname: {
        fontSize: 12,
        color: "#fff",
        textAlign: 'center',
        marginTop: 25
    },
    timerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginHorizontal: 15,
        marginTop: 15
    },
    timer: {
        fontSize: 12,
        color: "#fff",
    },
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
        borderRadius: 50 / 2,
        backgroundColor: "#ff0000",
        justifyContent: 'center',
        alignItems: 'center'
    }
})