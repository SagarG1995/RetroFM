import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import { screenWidth } from '../../constant'
import FastImage from '@d11/react-native-fast-image'
import { formatTime } from '../../helpers/storyPageHelper'
import TrackPlayer, { State, usePlaybackState, useProgress } from 'react-native-track-player'
import Slider from '@react-native-community/slider'
import { shouldShowAds } from '../../helpers/ads'
import AntDesign from 'react-native-vector-icons/AntDesign'
import Feather from 'react-native-vector-icons/Feather'
import { store } from '../../store'
// import { setLastPlayedDownloadedAudio } from '../../features/downloadSlice'
import { setIsPlayingAudioOrTrailer } from '../../features/audioSlice'

interface DownloadStoryPlayerInterface {
    songdetails?: any
}

const DownloadStoryPlayer: FC<DownloadStoryPlayerInterface> = ({
    songdetails
}) => {

    // let storyname = songdetails?.url?.split("/")
    // storyname = storyname[storyname.length - 1].split(".")
    const progress = useProgress()
    const playbackState = usePlaybackState();

    const [isPlaying, setIsPlaying] = useState(false)

    useEffect(() => {
        // console.log(songdetails);
    }, [songdetails])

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


    const _tooglePlayback = async () => {
        if (isPlaying) {
            setIsPlaying(false)
            await TrackPlayer.pause()
            // store.dispatch(setIsPlayingAudioOrTrailer(null))
        } else {
            setIsPlaying(true)
            store.dispatch(setIsPlayingAudioOrTrailer('audio'))
            await TrackPlayer.play()
        }
    }


    const _controllerAction = async (action: any) => {
        if (action === "skip-back") {
            await TrackPlayer.seekTo(progress.position - 10);
        }
        if (action === 'skip-forward') {
            await TrackPlayer.seekTo(progress.position + 10);
        }
     
    }

    return (
        <View style={styles.container}>
            <FastImage source={{ uri: songdetails?.artwork }} style={styles.bigBanner} resizeMode='stretch' />
            <Text style={styles.storyname}>{songdetails?.title}</Text>
            <View style={styles.timerContainer} >
                <Text style={styles.timer}> {formatTime(progress.position.toFixed(0))} </Text>
                <Text style={styles.timer} > {formatTime(progress.duration.toFixed(0))} </Text>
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
                {/* <TouchableOpacity onPress={() => _controllerAction('back')}>
                    <Image source={require("../../../assets/icons/skip-back.png")} style={{ width: 25, height: 25 }} />
                </TouchableOpacity> */}
                < TouchableOpacity onPress={() => _controllerAction('skip-back')}>
                    <Image source={require("../../../assets/icons/rotateL.png")} style={{ width: 30, height: 30 }} resizeMode='contain' />
                </TouchableOpacity>

                < TouchableOpacity style={styles.playButton} onPress={() => _tooglePlayback()} >
                    {
                        (isPlaying) ?
                            <AntDesign color='#000' name="pause" size={25} />
                            :
                            <Feather color='#000' name="play" size={20} style={{ paddingLeft: 5 }} />
                    }
                </TouchableOpacity>

                < TouchableOpacity onPress={() => _controllerAction('skip-forward')} >
                    <Image source={require("../../../assets/icons/rotateR.png")} style={{ width: 30, height: 30 }} resizeMode='contain' />
                </TouchableOpacity>
                {/* < TouchableOpacity onPress={() => _controllerAction('next')} >
                    <Image source={require("../../../assets/icons/skip-forward.png")} style={{ width: 25, height: 25 }} />
                </TouchableOpacity> */}
            </View>
        </View>
    )
}

export default DownloadStoryPlayer

const styles = StyleSheet.create({
    container: {
        marginTop: 15
    },
    bigBanner: {
        width: "100%",
        height: 300,
    },
    storyname: {
        fontSize: 12,
        color: "#fff",
        textAlign: 'center',
        marginTop: 8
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
        justifyContent: 'space-around',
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

