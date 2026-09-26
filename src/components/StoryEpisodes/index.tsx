import { View, Text, StyleSheet, Image, Platform, Alert, ToastAndroid } from 'react-native'
import React, { memo, useEffect, useRef, useState } from 'react'
import FastImage from '@d11/react-native-fast-image'
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { TouchableOpacity } from 'react-native'
import { updatePlayCountApi } from '../../Util'
import { useSelector } from 'react-redux'
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player'
import { store } from '../../store'
import { clearCurrentSongData, setCurrentAudioData, setIsPlayingAudioOrTrailer } from '../../features/audioSlice'
import { shouldShowAds } from '../../helpers/ads'
import { setAudioDownloads, setLastPlayedDownloadedAudio } from '../../features/downloadSlice'
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6'
import Octicons from 'react-native-vector-icons/Octicons'
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions'
import ReactNativeBlobUtil from 'react-native-blob-util'
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'
import { logCustomEvent } from '../../helpers/analyticsHelper'
import AudioLockModal from '../AudioLockModal'
import { useNavigation } from '@react-navigation/native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { completeHandler, createDownloadTask, directories, setConfig } from '@kesha-antonov/react-native-background-downloader'
import { AdEventType, InterstitialAd, TestIds } from 'react-native-google-mobile-ads'

const StoryEpisodes = ({
    storyData = null
}: any) => {

    const { episodes, currentAudioData, isPlayingAudioOrTrailer } = useSelector((state: any) => state?.audioStore)
    const { downloads } = useSelector((state: any) => state?.downloadStore)

    const adsRef = useRef<any>()

    const playbackState = usePlaybackState();
    const navigation = useNavigation<any>()

    const [isPaused, setIsPaused] = useState(false)
    const [currentEpisodes, setCurrentEpisodes] = useState(episodes ?? [])
    const [currentDownloadingAudio, setCurrentDownloadingAudio] = useState<Array<any>>([])
    const [downloadedSeries, setDownloadedSeries] = useState<Array<any>>([])
    const [showAudioLockModal, setShowAudioLockModal] = useState(false)
    const [adsLoaded, setAdsLoaded] = useState(false);

    useEffect(() => {

        if (downloads.length > 0) {
            let arr = []
            const filter_by_story: Array<any> = downloads.filter((item: any) => item?.story_id === storyData?.id)
            if (filter_by_story.length > 0) {
                const episodes = filter_by_story[0].episodes
                for (let index = 0; index < episodes.length; index++) {
                    const element = episodes[index];
                    arr.push(element.episode_id)
                }
                console.log("arr ==> ", arr);

                setDownloadedSeries(arr)
            }
        }
    }, [downloads, storyData])

    useEffect(() => {

        if (playbackState?.state === State.Playing) {
            setIsPaused(false)
        } else {
            if (playbackState?.state === State?.None || playbackState?.state === State.Stopped) {
                setIsPaused(true)
            }
            if (playbackState?.state === State.Paused) {
                setIsPaused(true)
            }
            if (playbackState?.state === State.Ended) {
                setIsPaused(true)
            }
        }

    }, [playbackState])

    useEffect(() => {
        if (playbackState.state === State.Ended) {
            if (episodes[+currentAudioData?.currentSongIndex + 1]?.episode_status === false) {
                // console.log("subscription modal on");                
                setShowAudioLockModal(true)
                return
            }
        }
    }, [playbackState])

    useEffect(() => {
        setCurrentEpisodes(episodes)
    }, [episodes])

    useEffect(() => {
        console.log('adsRef.current  ', adsRef.current);

        if (adsRef?.current) {
            var unsubscribeLoaded = adsRef?.current.addAdEventListener(AdEventType.LOADED, () => {
                console.log('loaded');
            });

            var unsubscribeOpened = adsRef?.current.addAdEventListener(AdEventType.OPENED, () => {
                console.log('open');

            });

            var unsubscribeClosed = adsRef?.current.addAdEventListener(AdEventType.CLOSED, () => {
                console.log('close');

            });
        }
        // Unsubscribe from events on unmount
        return () => {
            if (adsRef?.current) {
                unsubscribeLoaded &&
                    unsubscribeLoaded();
                unsubscribeOpened &&
                    unsubscribeOpened();
                unsubscribeClosed &&
                    unsubscribeClosed();
            }
        };
    }, [adsRef.current]);

    const _showInterstitialAd = async (ad_id: string) => {
        const adUnitId = __DEV__ ? TestIds.INTERSTITIAL : ad_id;
        console.log(adUnitId);

        adsRef.current = InterstitialAd.createForAdRequest(adUnitId, {
            keywords: ['fashion', 'clothing'],
        });
    }


    const _onPressStory = async (index: number, episode: any) => {
        // console.log(index);
        // _showInterstitialAd(episode?.interstial_ad_unit_id)
        // return
        store.dispatch(setLastPlayedDownloadedAudio(null))
        await AsyncStorage.setItem("lastPlayedStoryId", storyData?.id + "")
        if (isPlayingAudioOrTrailer === 'trailer') {
            await TrackPlayer.stop()
            await TrackPlayer.reset()
        }
        // console.log('isPlayingAudioOrTrailer  ', isPlayingAudioOrTrailer, isPaused, currentAudioData?.currentSongData);

        if (currentAudioData?.currentSongData?.episode_id === episode?.id && isPaused === false && isPlayingAudioOrTrailer === 'audio') {
            await TrackPlayer.pause()
            // store.dispatch(setIsPlayingAudioOrTrailer(null))
        }
        else if (currentAudioData?.currentSongData?.episode_id === episode?.id && isPaused === true && isPlayingAudioOrTrailer === 'audio') {
            await TrackPlayer.play()
            store.dispatch(setIsPlayingAudioOrTrailer('audio'))
        } else {
            logCustomEvent("STORY_PLAYING", {
                story_id: storyData?.id,
                episode_id: episode?.id
            })
            store.dispatch(setIsPlayingAudioOrTrailer('audio'))
            store.dispatch(clearCurrentSongData())
            await TrackPlayer.stop()
            await TrackPlayer.reset()
            if (shouldShowAds()) {
                await TrackPlayer.add([currentEpisodes[index]])
                await TrackPlayer.play()
            } else {
                await TrackPlayer.add(currentEpisodes)
                await TrackPlayer.skip(index)
                await TrackPlayer.play()
            }
            // _updateLastPlayedAudio(episode?.id)
            store.dispatch(setCurrentAudioData({
                currentSongIndex: index,
                currentSongData: currentEpisodes[index],
                currentStoryId: storyData?.id,
            }))

        }
    }

    const _updateLastPlayedAudio = async (episodeId: any) => {
        let body = {
            episodeId: episodeId,
            seriesId: storyData?.id
        };
        // console.log(body);
        return
        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
            frmdata.append(key, value);
        }
        await updatePlayCountApi(frmdata);
    }

    const _download = async (data: any) => {
        // console.log(data);        
        // return
        if (data) {
            const title = `${storyData?.name}-${data?.title}-${Date.now()}`.replace(/ /g, '')

            const {
                dirs: { DownloadDir, DocumentDir },
            } = ReactNativeBlobUtil.fs;

            const aPath = Platform.select({ ios: DocumentDir, android: DownloadDir });
            const fPath = `${aPath}/${title}.mp3`;
            const taskid = 'story_episode_' + data?.episode_id + '_' + Date.now()

            let task = createDownloadTask({
                id: taskid,
                url: data?.url,
                destination: `${directories.documents}/${title}.mp3`,
                isNotificationVisible: false,
            }).begin(({ expectedBytes, headers }: any) => {
                ToastAndroid.show("Downloading...", ToastAndroid.SHORT)
                const _currentDownloadingAudio = [...currentDownloadingAudio]
                _currentDownloadingAudio.push(data?.episode_id)
                setCurrentDownloadingAudio((prev: any) => _currentDownloadingAudio)

            }).progress(({ bytesDownloaded, bytesTotal }: any) => {
                console.log(`Downloaded: ${bytesDownloaded / bytesTotal * 100}%`)
            }).done(({ bytesDownloaded, bytesTotal }: any) => {
                console.log(taskid);

                completeHandler(taskid)
                console.log('Download is done!', { bytesDownloaded, bytesTotal })
                const _currentDownloadingAudio = [...currentDownloadingAudio]
                let _filter = _currentDownloadingAudio.filter((item) => item !== data?.episode_id)
                setCurrentDownloadingAudio((prev: any) => [..._filter])
                logCustomEvent("STORY_DOWNLOAD", {
                    audio_url: data?.url,
                    episode_id: data?.episode_id,
                    story_id: storyData?.story_id
                })
                ToastAndroid.show("Download completed.", ToastAndroid.SHORT)
                _setupDownloadFile(data, 'file:///' + directories.documents + `/${title}.mp3`)

            }).error(({ error, errorCode }: any) => {
                console.log('Download canceled due to error: ', { error, errorCode })
            })

            task.start()
        }
    }

    const _setupDownloadFile = (data: any, filepath: string) => {

        let alldownloads: Array<any> = JSON.parse(JSON.stringify(downloads));
        const filter_by_story: Array<any> = alldownloads.filter((item: any) => item?.story_id === storyData?.id)
        let final_obj = null

        if (filter_by_story.length > 0) {
            const filter_by_story_index = alldownloads.findIndex((item: any) => item?.story_id === storyData?.id)

            const filter_by_episode: Array<any> = filter_by_story[0].episodes.filter((item: any) => item?.episode_id === data?.episode_id)

            if (filter_by_episode && filter_by_episode.length === 0) {
                if (Array.isArray(alldownloads[filter_by_story_index].episodes)) {
                    alldownloads[filter_by_story_index].episodes.push({ ...data, url: filepath })
                    const downloadedepisodes = alldownloads[filter_by_story_index].episodes
                    const sorted = downloadedepisodes.sort((a: any, b: any) => a.sort_index - b.sort_index);
                    // console.log('sorted  ',sorted);

                    alldownloads[filter_by_story_index].episodes = sorted
                    store.dispatch(setAudioDownloads(alldownloads))
                }
            }

        } else {
            final_obj = {
                story_id: storyData?.id,
                story_name: storyData?.name,
                image: storyData?.image2,
                episodes: [{ ...data, url: filepath }]
            }
            alldownloads.push(final_obj)
            store.dispatch(setAudioDownloads(alldownloads))
        }

    }

    const requestToPermissions = async (data: any) => {

        const androidSDKVersion = Platform.Version;
        const isAndroid13OrHigher = +androidSDKVersion >= 33;
        // console.log('androidSDKVersion  ', androidSDKVersion);
        if (isAndroid13OrHigher) {
            _download(data)
        } else {
            try {
                const granted = await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE)

                if (granted === RESULTS.GRANTED) {
                    _download(data)
                }
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
    };

    const _onPressDownload = (data: any) => {
        if (Platform.OS === 'android') {
            requestToPermissions(data)
        }
    }

    if (!storyData) {
        return null
    }
    return (
        <View style={styles.container}>
            {
                episodes?.map((item: any, index: number) => {

                    let isDownloaded = (downloadedSeries.findIndex((itm) => itm === item?.episode_id) !== -1) ? true : false
                    let isDownloading = (currentDownloadingAudio && currentDownloadingAudio.findIndex((itm: any) => itm === item?.episode_id) !== -1) ? true : false

                    return (
                        <TouchableOpacity style={styles.card} key={index + "_audio"} onPress={() => _onPressStory(index, item)} disabled={item?.episode_status === false} >
                            <View style={styles.storyimage}>
                                <Image
                                    source={{
                                        uri: item?.play_image
                                    }}
                                    resizeMode='stretch'
                                    style={{ flex: 1 }}
                                    blurRadius={item?.episode_status === false ? 15 : 0}
                                />
                                {
                                    (item?.episode_id === currentAudioData?.currentSongData?.episode_id && isPaused === false && isPlayingAudioOrTrailer === "audio") &&
                                    <View style={styles.lockContainer}>
                                        <FastImage
                                            source={require("../../../assets/audio.gif")}
                                            resizeMode='cover'
                                            style={{ width: "100%", height: "30%" }}
                                        />
                                    </View>
                                }
                                {
                                    item?.episode_status === false &&
                                    <View style={styles.lockContainer}>
                                        <FontAwesome name="lock" color={"#fff"} style={{ fontSize: 26 }} />
                                    </View>
                                }
                            </View>
                            <View style={{ marginLeft: 10 }}>
                                <Text style={styles.storyname}>{item?.name ?? item?.title}</Text>
                                <View style={styles.tags}>
                                    <Text style={styles.tagLabel}>{item?.playes} Play{item?.playes > 1 ? 's' : ''}</Text>
                                    <View style={styles.reddot} />
                                    <Text style={styles.tagLabel}>{item?.actual_duration}</Text>
                                    {/* <View style={styles.reddot} />
                                    <Text style={styles.tagLabel}>{`${item?.episode_status}`}</Text> */}
                                </View>
                            </View>
                            <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                {
                                    (shouldShowAds() === false) ?
                                        isDownloading ?
                                            <View style={{ alignItems: 'center' }}>
                                                <MaterialIcons name="downloading" color={"#fff"} style={{ fontSize: 25 }} />
                                            </View>
                                            :
                                            // (downloads?.findIndex((itm: any) => itm.id === item.id) !== -1) ?
                                            isDownloaded ?
                                                <Image source={require("../../../assets/icons/Done.png")} style={{ width: 30, height: 30 }} />
                                                :
                                                (item?.episode_status) &&
                                                <TouchableOpacity style={[styles.button]} onPress={() => _onPressDownload(item)}>
                                                    <Image source={require("../../../assets/icons/Download.png")} style={{ width: 30, height: 30 }} />
                                                    {/* <FontAwesome6 name="download" color={"#000"} style={{ fontSize: 16 }} /> */}
                                                </TouchableOpacity>
                                        :
                                        null
                                }
                                {
                                    (item?.episode_status && shouldShowAds() === true) ?
                                        (item?.episode_id === currentAudioData?.currentSongData?.episode_id && isPaused === false && isPlayingAudioOrTrailer === "audio") ?
                                            <AntDesign name="pausecircle" color={"#fff"} style={{ fontSize: 25, marginTop: 10 }} />
                                            :
                                            <AntDesign name="play" color={"#fff"} style={{ fontSize: 25, marginTop: 10 }} />
                                        :
                                        !item?.episode_status &&
                                        <FontAwesome name="lock" color={"#fff"} style={{ fontSize: 25 }} />
                                }
                                {/* {
                                    (!item?.episode_status && shouldShowAds() === true) ?
                                        (item?.episode_id === currentAudioData?.currentSongData?.episode_id && isPaused === false && isPlayingAudioOrTrailer === "audio") ?
                                            <AntDesign name="pausecircle" color={"#fff"} style={{ fontSize: 25, marginTop: 10 }} />
                                            :
                                            <AntDesign name="play" color={"#fff"} style={{ fontSize: 25, marginTop: 10 }} />
                                        :
                                        <FontAwesome name="lock" color={"#fff"} style={{ fontSize: 25 }} />
                                } */}
                            </View>
                        </TouchableOpacity>
                    )
                }
                )
            }
            {
                showAudioLockModal &&
                <AudioLockModal
                    playAudio
                    showClose
                    onClose={async() => {
                        await TrackPlayer.stop();
                        await TrackPlayer.reset();
                        setShowAudioLockModal(false);
                    }}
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

export default memo(StoryEpisodes)

const styles = StyleSheet.create({
    container: {
        marginTop: 10
    },
    lockContainer: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "rgba(0,0,0,0.7)",
    },
    card: {
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomColor: '#262626',
        borderBottomWidth: 2
    },
    storyname: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500'
    },
    storyimage: {
        width: 79,
        height: 79,
        borderRadius: 8,
        overflow: 'hidden'
    },
    tags: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8
    },
    tagLabel: {
        color: '#706F6F',
        fontSize: 10,
    },
    reddot: {
        width: 2,
        height: "100%",
        borderRadius: 10,
        marginHorizontal: 10,
        backgroundColor: "#FF0000",
    },
    button: {
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#f2f2f2",
        borderRadius: 30 / 2,
        // marginRight: 10
        // marginTop: 10
    }
})