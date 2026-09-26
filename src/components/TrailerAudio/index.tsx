import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import React, { memo, useEffect, useRef, useState } from 'react'
import Ionicons from 'react-native-vector-icons/Ionicons'
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player'
import { timeToSeconds } from '../../helpers/storyPageHelper'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import { store } from '../../store'
import { setIsPlayingAudioOrTrailer } from '../../features/audioSlice'
import AsyncStorage from '@react-native-async-storage/async-storage'

const TrailerAudio = ({
    isPlaying,
    storyData = null
}: any) => {

    const { t } = useTranslation()
    const route = useRoute()
    const navigation = useNavigation()
    const playbackState = usePlaybackState();

    const { trailerAudioData, isPlayingAudioOrTrailer } = useSelector((state: any) => state?.audioStore)
    const [shouldPlay, setShouldPlay] = useState(false)

    const [audioData, setAudioData] = useState(null)
    const _timer = useRef<NodeJS.Timeout | null>(null)


    useEffect(() => {
        if(isPlayingAudioOrTrailer === 'trailer'){
             if (playbackState?.state === State.Stopped || playbackState.state === State.Ended) {
                setShouldPlay(false)
             }
        }
    }, [playbackState])

    useFocusEffect(
        React.useCallback(() => {
            _timer.current = setTimeout(() => {
                _play()
            }, 1000);

            return () => {
                // console.log('story page focus effect cleanup');
                if (_timer.current) {
                    clearTimeout(_timer.current);
                }
            };
        }, [trailerAudioData])
    );

    // useEffect(() => {
    //     const unsubscribe = navigation.addListener('focus', () => {
    //         console.log('storydetails focused');
    //         // _timer.current = setTimeout(() => {
    //         //     _play()
    //         // }, 1000);
    //     });

    //     return () => {
    //         unsubscribe()
    //         // if (_timer.current) {
    //         //     clearTimeout(_timer.current);
    //         // }
    //     }
    // }, [navigation])



    const _play = async () => {
        // const lastPlayedStoryId = await AsyncStorage.getItem("lastPlayedStoryId") 
        // console.log('lastPlayedStoryId  ==> ',lastPlayedStoryId);
        // console.log('storyData  ==> ',storyData?.id);

        // if (lastPlayedStoryId && storyData) {
        //     if (+storyData?.id === +lastPlayedStoryId) {                
        //         return
        //     }
        // }

        if (isPlayingAudioOrTrailer === 'audio' && playbackState.state === State.Paused) {
            console.log(11);            
            return
        }
        if (isPlaying === true) {
            console.log(22);
            return
        }

        await TrackPlayer.reset()
        await TrackPlayer.add([trailerAudioData])
        await TrackPlayer.play()
        store.dispatch(setIsPlayingAudioOrTrailer('trailer'))
        setShouldPlay(true)
    }

    const _onToogle = async () => {
        if (shouldPlay) {
            await TrackPlayer.stop()
            await TrackPlayer.reset()
            store.dispatch(setIsPlayingAudioOrTrailer(null))
            setShouldPlay(false)
        } else {
            await TrackPlayer.reset()
            await TrackPlayer.add([trailerAudioData])
            store.dispatch(setIsPlayingAudioOrTrailer('trailer'))
            await TrackPlayer.play()
            setShouldPlay(true)
        }
    }

    if (trailerAudioData === null || trailerAudioData?.url === "") {
        return null
    }

    return (
        <View>
            <TouchableOpacity style={styles.container} onPress={_onToogle} activeOpacity={0.9}>
                <Text style={styles.text}>{shouldPlay ? t("story_page_trailer2") : t("story_page_trailer1")}</Text>
                <View style={styles.btn}>
                    {
                        shouldPlay ?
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