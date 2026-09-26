import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ScrollView } from 'react-native'
import React, { useEffect, useState } from 'react'
import HomeHeader from '../../components/HomeHeader'
import { useSelector } from 'react-redux'
import AntDesign from 'react-native-vector-icons/AntDesign'
import FooterTab from '../../components/FooterTab'
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'
import DownloadStoryPlayer from '../../components/DownloadStoryPlayer'
import { store } from '../../store'
import { setAudioDownloads, setAudioMultipleDownloads, setLastPlayedDownloadedAudio } from '../../features/downloadSlice'
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player'
import { useTranslation } from 'react-i18next'
import { setIsPlayingAudioOrTrailer } from '../../features/audioSlice'
import ReactNativeBlobUtil from 'react-native-blob-util'
import { logCustomEvent } from '../../helpers/analyticsHelper'
import { useNavigation } from '@react-navigation/native'
import { shouldShowAds } from '../../helpers/ads'


const Downloads = () => {

    const { downloads, lastPlayedAudio } = useSelector((state: any) => state?.downloadStore)
    const { isPlayingAudioOrTrailer } = useSelector((state: any) => state?.audioStore)
    const { isConnected } = useSelector((state: any) => state.netInfo)

    const playbackState = usePlaybackState();
    const navigation = useNavigation<any>()
    const { t } = useTranslation()

    const [downloadsList, setDownloadsList] = useState([])
    const [songDetails, setSongDetails] = useState(lastPlayedAudio ?? null)
    const [isPlaying, setIsPlaying] = useState(false)

    // console.log(downloads);
    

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
        setSongDetails(lastPlayedAudio)
        TrackPlayer.add([lastPlayedAudio])
    }, [lastPlayedAudio])

    useEffect(() => {
        setDownloadsList(downloads)
    }, [downloads])


    const _onPressStory = async (data: any) => {

        if (songDetails?.id === data?.id) {
            return
        } else {
            await TrackPlayer.stop()
            await TrackPlayer.reset()
            store.dispatch(setIsPlayingAudioOrTrailer('audio'))
            setSongDetails(data)
            store.dispatch(setLastPlayedDownloadedAudio(data))
            await TrackPlayer.add([data])
            await TrackPlayer.play()
        }
    }

    const _deleteStory = async (data: any, index: number) => {

        if (lastPlayedAudio?.story_id === data?.story_id) {
            await TrackPlayer.stop()
            await TrackPlayer.reset()
            store.dispatch(setLastPlayedDownloadedAudio(null))
        }
        
        const filter_downloads = downloads.filter((item: any) => item?.story_id !== data?.story_id)
        
        if (filter_downloads && filter_downloads.length > 0) {
            store.dispatch(setAudioDownloads(filter_downloads))
            logCustomEvent("STORY_DOWNLOAD_DELETE", {
                story_id: data?.story_id,
                episode_name: data?.story_name
            })
        }else{
            store.dispatch(setAudioDownloads([]))
            logCustomEvent("STORY_DOWNLOAD_DELETE", {
                story_id: data?.story_id,
                episode_name: data?.story_name
            })
        }
    }


    const RenderItem = ({ item, index }: any) => {
       
        // let storyname = item?.url?.split("/")
        // storyname = storyname === undefined ? "" : storyname[storyname.length - 1].split(".")

        return (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate("DownloadDetails", { story_details: item, story_id: item?.story_id })}>
                <Image
                    source={{
                        uri: item?.image
                    }}
                    resizeMode='stretch'
                    style={styles.image}
                />
                <View style={{ paddingLeft: 20, flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.storyname}>{item?.story_name}</Text>
                    <Text style={styles.storyname}>( Total episodes {item?.episodes?.length} )</Text>
                    <TouchableOpacity style={{ padding: 10 }} onPress={() => _deleteStory(item, index)}>
                        <AntDesign name="delete" color={"#fff"} style={{ fontSize: 20 }} />
                    </TouchableOpacity>

                </View>
            </TouchableOpacity>
        )
        return (
            <TouchableOpacity style={styles.card} onPress={() => _onPressStory(item)}>
                <Image
                    source={{
                        uri: item?.artwork ?? item?.play_image
                    }}
                    resizeMode='stretch'
                    style={styles.image}
                />
                <View style={{ paddingLeft: 20, flex: 1 }}>
                    <Text style={styles.storyname}>{storyname[0]}</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <TouchableOpacity style={{ marginBottom: 15, }} onPress={() => _onPressDelete(item)}>
                        <AntDesign name="delete" color={"#fff"} style={{ fontSize: 20 }} />
                    </TouchableOpacity>
                    {/* {
                        songDetails?.id === item?.id ?
                            (isPlaying) ?
                                <AntDesign name="pausecircle" color={"#fff"} style={{ fontSize: 24 }} />
                                :
                                <AntDesign name="play" color={"#fff"} style={{ fontSize: 24 }} />
                            :
                            <AntDesign name="play" color={"#fff"} style={{ fontSize: 24 }} />
                    } */}
                </View>
            </TouchableOpacity>
        )
    }

    return (
        <View style={styles.container}>
            <HomeHeader showBack showSearch={isConnected} />
            <ScrollView contentContainerStyle={{ flexGrow: 1,paddingHorizontal: 10, paddingBottom: 70 }}>
                {/* {
                    (isPlayingAudioOrTrailer !== 'trailer' && isPlayingAudioOrTrailer !== null) &&
                    (songDetails || lastPlayedAudio) &&
                    <DownloadStoryPlayer
                        songdetails={songDetails}
                    />
                } */}
                {/* <Text style={{ color: '#fff' }}>{`${typeof isPlayingAudioOrTrailer}`}</Text> */}
                {
                    shouldShowAds() &&
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={styles.heading}>{t("download_heading_non_subscriber")}</Text>
                    </View>
                }
                {
                    (shouldShowAds() === false) &&
                    downloadsList.length > 0 &&
                    <Text style={styles.heading}>{t("downloads_heading")}</Text>
                }

                {
                    (shouldShowAds() === false) &&
                    downloadsList.length > 0 &&
                    downloads.map((item: any, index: number) =>
                        <RenderItem item={item} key={index + ""} />
                    )
                }
                {
                    (shouldShowAds() === false) &&
                    downloadsList.length === 0 &&
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={styles.heading}>{t("downloads_heading2")}</Text>
                    </View>
                }

            </ScrollView>
            {
                isConnected &&
                <FooterTab />
            }
        </View>
    )
}

export default Downloads

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
        // paddingBottom: 80
    },
    heading: {
        fontSize: 15,
        color: "#fff",
        fontWeight: 'bold',
        // marginLeft: 15,
        marginVertical: 15
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20
    },
    image: {
        width: 79,
        height: 70,
        borderRadius: 8,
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
    }
})