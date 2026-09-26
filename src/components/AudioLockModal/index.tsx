import { View, Text, Modal, StyleSheet, Dimensions, TouchableOpacity } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import FastImage from '@d11/react-native-fast-image'
import { useSelector } from 'react-redux'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import TrackPlayer from 'react-native-track-player'
import { timeToSeconds } from '../../helpers/storyPageHelper'

const { height, width } = Dimensions.get("screen")

const AudioLockModal: FC<{
    audioData?: any,
    onPressSubScribe?: () => void,
    onClose?: () => void,
    showClose?: boolean,
    playAudio?: boolean
}> = ({
    audioData = null,
    playAudio = false,
    onClose,
    showClose,
    onPressSubScribe
}) => {

        const userData = useSelector((state: any) => state.userauth)

        const [audio, setAudio] = useState<any>(null)

        useEffect(() => {
            // console.log('audioData  ',audioData);
            
            if (audioData) {
                setAudio({
                    payment_audio_file: audioData?.payment_audio_file,
                    payment_audio_image: audioData?.payment_audio_image,
                    payment_audio_file_time: audioData?.payment_audio_file_time
                })
            } else {
                setAudio({
                    payment_audio_file: userData?.payment_audio_file,
                    payment_audio_image: userData?.payment_audio_image,
                    payment_audio_file_time: userData?.payment_audio_file_time
                })
            }

        }, [audioData, userData?.payment_audio_file])

        useEffect(() => {
            if (audio?.payment_audio_file && audio?.payment_audio_file !== null && audio?.payment_audio_file !== undefined) {
                (playAudio) &&
                    _playAudio()
            }
        }, [playAudio,audio])

        const _playAudio = async () => {
            var track1 = {
                url: audio?.payment_audio_file,
                title: 'subscription',
                artist: 'retrofm',
                duration: timeToSeconds(audio?.payment_audio_file_time)
            };
            await TrackPlayer.reset()
            await TrackPlayer.add([track1])
            await TrackPlayer.play();
        }

        const onPressSubScribeBtn = async () => {
            onPressSubScribe &&
                onPressSubScribe()
        }

        return (
            <Modal
                animationType="fade"
                transparent={true}
            >
                <View style={styles.container}>
                    <View style={styles.content}>
                        {
                            showClose &&
                            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                                <MaterialCommunityIcons name='close-circle' size={40} color={"#fff"} />
                            </TouchableOpacity>
                        }
                        <FastImage
                            source={{ uri: audio?.payment_audio_image }}
                            resizeMode='contain'
                            style={styles.image}
                        />
                        <TouchableOpacity style={styles.btn} onPress={onPressSubScribeBtn}>
                            <Text style={styles.btnTxt}>Subscribe Now</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        )
    }

export default AudioLockModal


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center'
    },
    content: {
        // backgroundColor: 'white',
        paddingVertical: 20,
        marginHorizontal: 30,
        borderRadius: 10
    },
    image: {
        width: '100%',
        height: height / 2,
    },
    btn: {
        marginHorizontal: 22,
        height: 53,
        backgroundColor: '#FF0000',
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30
    },
    btnTxt: {
        color: '#fff', fontSize: 18, fontWeight: '600'
    },
    closeBtn: {
        position: 'absolute',
        right: 0,
        top: -15,
        zIndex: 999,
        padding: 10
    }
})