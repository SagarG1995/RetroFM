import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import HomeHeader from '../../components/HomeHeader'
import { useSelector } from 'react-redux'
import DownloadStoryPlayer from '../../components/DownloadStoryPlayer'
import TrackPlayer, { Event, RepeatMode, State, usePlaybackState, useTrackPlayerEvents } from 'react-native-track-player'
import { store } from '../../store'
import { setIsPlayingAudioOrTrailer } from '../../features/audioSlice'
import { setAudioDownloads, setLastPlayedDownloadedAudio } from '../../features/downloadSlice'
import { useTranslation } from 'react-i18next'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { formatTime } from '../../helpers/storyPageHelper'
import { logCustomEvent } from '../../helpers/analyticsHelper'
import FastImage from '@d11/react-native-fast-image'

const DownloadDetails = () => {

    const { t } = useTranslation()
    const { story_id } = useRoute<any>()?.params
    const { isConnected } = useSelector((state: any) => state.netInfo)
    const { lastPlayedAudio, downloads } = useSelector((state: any) => state?.downloadStore)
    const { isPlayingAudioOrTrailer } = useSelector((state: any) => state?.audioStore)
    const playbackState = usePlaybackState();
    const navigation = useNavigation<any>()

    const [songDetails, setSongDetails] = useState(lastPlayedAudio ?? null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [story_details, setsSory_details] = useState<any>(null)

    useEffect(() => {
        if (story_id) {
            const filter_story = downloads.filter((item: any) => item.story_id === story_id)
            // console.log('filter_story ',filter_story);
            
            setsSory_details(filter_story[0])
        }
    }, [story_id, downloads])

    useEffect(() => {
        setSongDetails(lastPlayedAudio)
    }, [lastPlayedAudio])

    useEffect(() => {
        if (playbackState?.state === State.Playing) {
            setIsPlaying(true)
        } else {
            if (playbackState?.state === State?.None || playbackState?.state === State.Stopped) {
                setIsPlaying(false)
            }
            if (playbackState?.state === State.Paused) {
                setIsPlaying(false)
            }
        }
    }, [playbackState])

    useEffect(() => {
        if (story_id) {
            const filter_story = downloads.filter((item: any) => item.story_id === story_id)
            _setupTracks(filter_story[0])
        }
    }, [story_id])

    const _setupTracks = async (story: any) => {
        await TrackPlayer.reset()
        await TrackPlayer.stop()
        await TrackPlayer.add(story.episodes)
        await TrackPlayer.setRepeatMode(RepeatMode.Off)
    }


    const _onPressStory = async (data: any, index: number) => {
        // const mode = await TrackPlayer.getRepeatMode();
        // console.log('Current repeat mode:', mode);
        if (songDetails?.id === data?.episode_id) {
            console.log(1);
            return
        } else {
            // await TrackPlayer.reset()
            await TrackPlayer.stop()
            // await TrackPlayer.add(story_details?.episodes)
            store.dispatch(setIsPlayingAudioOrTrailer('audio'))
            // setSongDetails(data)
            store.dispatch(setLastPlayedDownloadedAudio(data))
            // await TrackPlayer.add([data])
            await TrackPlayer.skip(index);
            setTimeout(async () => {
                await TrackPlayer.play()
            }, 100);
        }
    }

    const trackPlayCheck = async () => {
        const trackId = await TrackPlayer.getCurrentTrack();
        // console.log('trackId ==> ',trackId);
    }

    // trackPlayCheck()

    useTrackPlayerEvents([Event.PlaybackActiveTrackChanged], async (event) => {
        // console.log("PlaybackActiveTrackChanged ==> ", event);

        if (event?.index && event?.index > 0) {
            store.dispatch(setLastPlayedDownloadedAudio(event?.track))
        }
        if (event?.index && event?.index > story_details?.episodes.length - 1) {
            await TrackPlayer.stop()
        }
    })

    const _deleteStory = async (data: any) => {

        if (lastPlayedAudio?.story_id === data?.story_id) {
            await TrackPlayer.stop()
            await TrackPlayer.reset()
            store.dispatch(setLastPlayedDownloadedAudio(null))
        }

        const filter_downloads = downloads.filter((item: any) => item?.story_id !== data?.story_id)
        if (filter_downloads.length === 0) {
            store.dispatch(setAudioDownloads([]))
            logCustomEvent("STORY_DOWNLOAD_DELETE", {
                story_id: data?.story_id,
                episode_name: data?.story_name
            })
            navigation.goBack()
        }
    }

    const _deleteEpisode = async (episode_data: any, index: number) => {

        if (lastPlayedAudio?.episode_id === episode_data?.episode_id) {
            await TrackPlayer.stop()
            await TrackPlayer.reset()
            store.dispatch(setLastPlayedDownloadedAudio(null))
        }

        let alldownloads: Array<any> = JSON.parse(JSON.stringify(downloads));
        const filter_by_story: Array<any> = alldownloads.filter((item: any) => item?.story_id === story_details?.story_id)

        if (filter_by_story.length > 0) {
            const filter_by_story_index = alldownloads.findIndex((item: any) => item?.story_id === story_details?.story_id)
            try {
                const filter_episodes = filter_by_story[0].episodes.filter((item: any) => item?.episode_id !== episode_data?.episode_id)
                console.log('filter_episodes ,', filter_episodes);

                if (filter_episodes.length === 0) {
                    _deleteStory(episode_data)
                    return
                } else {
                    alldownloads[filter_by_story_index].episodes = filter_episodes
                }
            } catch (error) {
                console.log(error);
            }
            logCustomEvent("STORY_DOWNLOAD_DELETED_EPISODE", {
                audio_url: episode_data?.url,
                episode_id: episode_data?.episode_id,
            })
            // console.log('alldownloads ', alldownloads);
            store.dispatch(setAudioDownloads(alldownloads))
        }

    }

    if (!story_details) {
        return null
    }

    return (
        <View style={styles.container}>
            <HomeHeader showBack showSearch={isConnected} />
            <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 10, paddingBottom: 30 }}>
                {
                    (isPlayingAudioOrTrailer !== 'trailer' && isPlayingAudioOrTrailer !== null && lastPlayedAudio?.story_id === story_details?.story_id) &&
                    (songDetails || lastPlayedAudio) &&
                    <DownloadStoryPlayer
                        songdetails={songDetails}
                    />
                }
                {
                    downloads.length > 0 &&
                    <Text style={styles.heading}>{t("downloads_story_heading")}</Text>
                }
                {
                    (story_details && story_details?.episodes.length > 0) &&
                    story_details?.episodes.map((item: any, index: number) =>
                        <TouchableOpacity key={index + ""} style={styles.card} onPress={() => _onPressStory(item, index)}>
                            <View style={{width: 78, height: 79}}>
                                <Image
                                    source={{
                                        uri: item?.artwork
                                    }}
                                    resizeMode='stretch'
                                    style={styles.image}
                                />
                                {
                                    (isPlayingAudioOrTrailer !== 'trailer' && isPlayingAudioOrTrailer !== null && lastPlayedAudio?.episode_id === item?.episode_id && isPlaying) &&
                                    <View style={styles.lockContainer}>
                                        <FastImage
                                            source={require("../../../assets/audio.gif")}
                                            resizeMode='cover'
                                            style={{ width: "100%", height: "20%" }}
                                        />
                                    </View>
                                }
                            </View>
                            <View style={{ marginLeft: 15, flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.name}>{item?.title}</Text>
                                    <Text style={[styles.name, { marginTop: 5, color: '#ff0000', fontSize: 10 }]}>{formatTime(item?.duration)}</Text>
                                </View>
                                {/* {
                                    songDetails?.id === item?.id ?
                                        (isPlaying) ?
                                            <AntDesign name="pausecircle" color={"#fff"} style={{ fontSize: 24 }} />
                                            :
                                            <AntDesign name="play" color={"#fff"} style={{ fontSize: 24 }} />
                                        :
                                        <AntDesign name="play" color={"#fff"} style={{ fontSize: 24 }} />
                                } */}
                                <TouchableOpacity style={{ padding: 10 }} onPress={() => _deleteEpisode(item, index)}>
                                    <AntDesign name="delete" color={"#fff"} style={{ fontSize: 20 }} />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    )
                }
            </ScrollView>
        </View>
    )
}

export default DownloadDetails
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
    },
    heading: {
        fontSize: 15,
        color: "#fff",
        fontWeight: 'bold',
        // marginLeft: 15,
        marginVertical: 15
    },
    lockContainer: {
        position: 'absolute',
        width: "100%",
        height: "100%",
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        paddingHorizontal: 15
    },
    image: {
        // width: 79,
        // height: 70,
        flex: 1,
        borderRadius: 8,
    },
    name: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500'
    },
})