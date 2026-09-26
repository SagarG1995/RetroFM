import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import React, { memo, useEffect, useState } from 'react'
import Ionicons from 'react-native-vector-icons/Ionicons'
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player'
import { timeToSeconds } from '../../helpers/storyPageHelper'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'

const TrailerAudio = ({

}: any) => {

    const { t } = useTranslation()
    const playbackState = usePlaybackState();

    const { trailerAudioData } = useSelector((state: any) => state?.audioStore)
    const [isPlaying, setIsPlaying] = useState(false)
    const [isAudioPlaying, setIsAudioPlaying] = useState(true)

    const [audioData, setAudioData] = useState(trailerAudioData ?? null)


    useEffect(() => {
        console.log('playbackState ',playbackState);
        
        if (playbackState?.state === State.Playing) {
            setIsAudioPlaying(true)
        } else  {
            if (playbackState?.state === State?.None || playbackState?.state === State.Stopped) {
                setIsAudioPlaying(false)
            }
            if (playbackState?.state === State.Paused) {
                setIsAudioPlaying(false)
            }
        }
    }, [playbackState])

    useEffect(() => {
        setAudioData(trailerAudioData)
    }, [trailerAudioData])

    useEffect(() => {
        const timer = setTimeout(() => {
            _play()
        }, 1000);

        return () => clearTimeout(timer)
    },[isAudioPlaying])

    const _play = async () => {
        console.log('isAudioPlaying', isAudioPlaying);
        
        if (isAudioPlaying === true) {
            return
        }
        await TrackPlayer.reset()
        await TrackPlayer.add([trailerAudioData])
        await TrackPlayer.play()
        setIsPlaying(true)
    }

    const _onToogle = async () => {
        if (isPlaying) {
            await TrackPlayer.stop()
            setIsPlaying(false)
        } else {
            await TrackPlayer.reset()
            await TrackPlayer.add([audioData])
            await TrackPlayer.play()
            setIsPlaying(true)
        }
    }

    if (trailerAudioData === null || trailerAudioData?.url === "") {
        return null
    }

    return (
        <View>
            <TouchableOpacity style={styles.container} onPress={_onToogle} activeOpacity={0.9}>
                <Text style={styles.text}>{isPlaying ? t("story_page_trailer2") : t("story_page_trailer1")}</Text>
                <View style={styles.btn}>
                    {
                        isPlaying ?
                            <Ionicons name='pause' size={15} color={'#fff'} />
                            :
                            <Ionicons name='play' size={15} color={'#fff'} />
                    }
                </View>
            </TouchableOpacity>
        </View>
    )
}

export default TrailerAudio

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 20,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.8)',
        paddingHorizontal: 5,
        paddingVertical: 5,
        paddingLeft: 20,
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-end',
        borderRadius: 50
    },
    text: {
        color: '#fff',
        fontSize: 12,
        marginRight: 15,
    },
    btn: {
        width: 40,
        height: 40,
        borderRadius: 40 / 2,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'red',
    }
})