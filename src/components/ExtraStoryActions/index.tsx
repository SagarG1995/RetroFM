import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ToastAndroid, Alert, Platform, PermissionsAndroid } from 'react-native'
import React, { useEffect, useState } from 'react'
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import { State, usePlaybackState } from 'react-native-track-player';
import { fetchLikeDislikeSeries } from '../../Util';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Share from 'react-native-share';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6'
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { shouldShowAds } from '../../helpers/ads';
import { store } from '../../store';
import { setAudioDownloads } from '../../features/downloadSlice';
import { logCustomEvent } from '../../helpers/analyticsHelper';


const ExtraStoryActions = ({
    storyData,
}: any) => {

    const { currentAudioData } = useSelector((state: any) => state?.audioStore)
    const { downloads } = useSelector((state: any) => state?.downloadStore)
    const userauth = useSelector((state: any) => state?.userauth)

    const playbackState = usePlaybackState();
    const navigation = useNavigation<any>()

    const [isFavourite, setIsFavourite] = useState(storyData?.favourite ?? false)
    const [isPlaying, setIsPlaying] = useState(false)


    useEffect(() => {
        if (playbackState?.state === State.Playing || playbackState?.state === State.Paused || playbackState?.state === State.Ready || playbackState?.state === State.Loading || playbackState?.state === State.Buffering) {
            setIsPlaying(true)
        } else {
            if (playbackState?.state === State?.None || playbackState?.state === State.Stopped) {
                setIsPlaying(false)
            }
        }

    }, [playbackState])

    useEffect(() => {
        setIsFavourite(storyData?.favourite)
    }, [storyData])

    const _handleStoryLike = async () => {
        let body = {
            seriesId: storyData?.id,
        };
        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
            frmdata.append(key, value);
        }
        await fetchLikeDislikeSeries(frmdata).then((response: any) => {
            const resStatus = response?.data?.status;
            if (resStatus === true) {
                if (isFavourite) {
                    logCustomEvent("REMOVE_FAVOURITE", {
                        story_id: storyData?.id,
                        user_phone: userauth?.user?.phone
                    })
                } else {
                    logCustomEvent("ADD_FAVOURITE", {
                        story_id: storyData?.id,
                        user_phone: userauth?.user?.phone
                    })
                }
                setIsFavourite(!isFavourite);
                ToastAndroid.show(
                    response?.data?.message,
                    ToastAndroid.SHORT,
                );
            } else {
                ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
            }
        }).catch(err => {

        })
    }

    const base64 = async () => {
        return new Promise((resolve, reject) => {
            ReactNativeBlobUtil.fetch('GET', storyData?.image2)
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
                .catch((res) => {
                    reject({
                        status: false,
                        message: "Something went wrong " + JSON.stringify(res)
                    })
                })
        })
    }

    const _onShare = async () => {
        const deeplinkurl = "https://app.retrofm.in/open-in-app/" + storyData?.id
        var extension = storyData?.image2.split('.').pop();
        const mime = (extension === "jpg" || extension === "jpeg") ? "jpeg" : "png"


        base64().then(async (res: any) => {

            if (res.status) {

                const base64Data = res.base64; // your base64 image
                const filePath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/story_${storyData.id}.jpg`;

                await ReactNativeBlobUtil.fs.writeFile(filePath, base64Data, 'base64');
                const fileUrl = `file://${filePath}`;
                
                Share.open({
                    url: fileUrl,
                    title: "Check out our new episode" + storyData?.name,
                    message: storyData?.description + "\n" + deeplinkurl,
                    // urls: [   "storyData:image/jpeg;base64," + res.base64 ],
                    // filename:  "storyData:image/jpeg;base64," + res.base64,
                    type: "image/jpeg",
                    saveToFiles: true
                })
                    .then((res) => {
                        logCustomEvent("STORY_SHARE", {
                            story_id: storyData?.id,
                            user_phone: userauth?.user?.phone
                        })
                        console.log(res);
                    })
                    .catch((err) => {
                        err && console.log(err);
                    });
            }
        }).catch(err => {
            Alert.alert(err.message)
        })
    }

    const _reviewPage = () => {

        if (isPlaying && currentAudioData?.currentSongData?.is_trailer === false && currentAudioData?.currentSongData?.story_id === storyData?.id) {
            navigation.navigate('ReviewScreen', { storyId: null, episodeId: currentAudioData?.currentSongData?.episode_id })
        } else {
            navigation.navigate('ReviewScreen', { storyId: storyData?.id, episodeId: null });
        }
    }

    const _download = async () => {
        if (currentAudioData?.currentSongData) {
            let downloadStoreFilter = downloads.filter((item: any) => item?.episode_id === currentAudioData?.currentSongData.episode_id)

            if (downloadStoreFilter.length > 0) {
                ToastAndroid.show("Already downloaded...", ToastAndroid.SHORT)
                return
            } else {
                ToastAndroid.show("Downloading...", ToastAndroid.SHORT)
                // const { dirs } = ReactNativeBlobUtil.fs;

                const title = `${storyData?.name}-${currentAudioData?.currentSongData?.title}`.replace(/ /g, '')
                const {
                    dirs: { DownloadDir, DocumentDir },
                } = ReactNativeBlobUtil.fs;
                // const fileDirPathAndroid = '/storage/emulated/0/Download';
                const aPath = Platform.select({ ios: DocumentDir, android: DownloadDir });
                const fPath = `${aPath}/${title}.mp3`;

                await ReactNativeBlobUtil.config({
                    fileCache: true,
                    // appendExt: 'mp3',
                    addAndroidDownloads: {
                        useDownloadManager: true,
                        // notification: true,
                        mediaScannable: true,
                        title: `${title}`,
                        path: fPath,
                    },
                }).fetch('GET', currentAudioData?.currentSongData?.url, {})
                    .then((res) => {
                        ToastAndroid.show("Download completed.", ToastAndroid.SHORT)
                        store.dispatch(setAudioDownloads({
                            ...currentAudioData?.currentSongData,
                            url: 'file://' + res.path(),
                            downloadtime: new Date().toDateString()
                        }))
                    })
                    .catch((e) => {
                        console.log(e)
                        Alert.alert("Download failed: " + e)
                    });
            }

        }
    }

    const requestToPermissions = async () => {

        const androidSDKVersion = Platform.Version;
        const isAndroid13OrHigher = +androidSDKVersion >= 33;
        // console.log('androidSDKVersion  ', androidSDKVersion);
        if (isAndroid13OrHigher) {
            _download()
        } else {
            try {
                const granted = await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE)

                if (granted === RESULTS.GRANTED) {
                    _download()
                }
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
    };

    const _onPressDownload = () => {
        if (Platform.OS === 'android') {
            requestToPermissions()
        }
    }

    if (!storyData) {
        return null
    }
    return (
        <View style={styles.container}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.card}>
                    <Text style={styles.cardLabel}>{storyData?.average_rating} </Text>
                    <FontAwesome name="star" color={"#fff"} size={12} />
                </View>
                <View style={[styles.card, { marginLeft: 10 }]}>
                    <Text style={styles.cardLabel}>{storyData?.playes}  </Text>
                    <Text style={styles.cardLabel}>Play{storyData?.playes > 1 ? 's' : ''}</Text>
                </View>
                {/* {
                    // ( shouldShowAds() === false && isPlaying && currentAudioData?.currentSongData?.is_trailer === false) &&
                    <TouchableOpacity style={[styles.card, { marginLeft: 10 }]} onPress={_onPressDownload}>
                        <FontAwesome6 name="download" color={"#ff0000"} style={{ fontSize: 16 }} />
                        <Text style={[styles.cardLabel, { marginLeft: 5 }]}>Download</Text>
                    </TouchableOpacity>
                } */}
                <TouchableOpacity style={[styles.card, { marginLeft: 10 }]} onPress={_handleStoryLike}>
                    {
                        isFavourite ?
                            <FontAwesome name="heart" color={"#ff0000"} style={{ fontSize: 16 }} />
                            :
                            <FontAwesome name="heart-o" color={"#ff0000"} style={{ fontSize: 16 }} />
                    }
                    <Text style={[styles.cardLabel, { marginLeft: 5 }]}>Like</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.card, { marginLeft: 10 }]} onPress={_reviewPage}>
                    {
                        (isPlaying && currentAudioData?.currentSongData?.is_trailer === false && currentAudioData?.currentSongData?.story_id === storyData?.id) ?
                            <Text style={[styles.cardLabel]}>{+currentAudioData?.currentSongData?.total_review > 0 ? currentAudioData?.currentSongData?.total_review + "  Comments" : "No Comments"}</Text>
                            :
                            <Text style={[styles.cardLabel]}>{+storyData?.total_review > 0 ? storyData?.total_review + "  Comments" : "No Comments"}</Text>
                    }
                </TouchableOpacity>
                <TouchableOpacity style={[styles.card, { marginLeft: 10 }]} onPress={_onShare}>
                    <FontAwesome name="share" color={"white"} style={{ fontSize: 16 }} />
                    <Text style={styles.cardLabel}>  Share</Text>
                </TouchableOpacity>
                <View style={[styles.card, { marginLeft: 10 }]}>
                    <Text style={styles.cardLabel}>{storyData?.content_type}</Text>
                    <Text style={styles.cardLabel}>  Rated</Text>
                </View>
            </ScrollView>
        </View>
    )
}

export default ExtraStoryActions
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        backgroundColor: "#191919",
        borderColor: '#706F6F',
        borderWidth: 1,
        borderRadius: 50,
        paddingVertical: 5,
    },
    cardLabel: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500'
    }
})