import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, ToastAndroid, Keyboard, KeyboardAvoidingView, Platform } from 'react-native'
import React, { ComponentType, useEffect, useRef, useState } from 'react'
import HomeHeader from '../../components/HomeHeader'
import { useRoute } from '@react-navigation/native'
import FastImage from '@d11/react-native-fast-image'
import Slider from '@react-native-community/slider'
import TrackPlayer, { Event, State, useActiveTrack, usePlaybackState, useProgress } from 'react-native-track-player'
import AntDesignIcon from 'react-native-vector-icons/AntDesign';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { IconProps } from 'react-native-vector-icons/Icon'
import { formatTime } from '../../helpers/storyPageHelper'
import AuthorCard from './component/AuthorCard'
import { setIsPlayingAudioOrTrailer } from '../../features/audioSlice'
import { useDispatch, useSelector } from 'react-redux'
import AsyncStorage from '@react-native-async-storage/async-storage'
import CommentModal from './component/CommentSection'
// import KeepAwake from 'react-native-keep-awake';
import { shouldShowAds } from '../../helpers/ads'
import { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { fetchComment, makeCommentInEpisode } from '../../Util'
import { logCustomEvent } from '../../helpers/analyticsHelper'
import { useTranslation } from 'react-i18next'

export const AntDesign = AntDesignIcon as unknown as ComponentType<IconProps>;
export const Feather = FeatherIcon as unknown as ComponentType<IconProps>;

const SaturdayPreviousStoryPlay = () => {

    const params = useRoute<any>().params
    const story = params?.story ?? null
    const dispatch = useDispatch()
    const progress = useProgress();
    const playback = usePlaybackState();
    const playerState = playback.state;
    const adTriggeredRef = useRef(false);
    const resumePositionRef = useRef(0);
    const activeTrack = useActiveTrack();
    const insets = useSafeAreaInsets()
    const userauth = useSelector((state: any) => state?.userauth)
    const { t } = useTranslation()

    const [commentValue, setCommentValue] = useState('')
    const [comments, setComments] = useState([])

    /**
   * --------- ADS HELPERS ----------
   */
    const adKey = `ad_watched_${story?.ad_id}`;

    const hasWatchedAd = async () => {
        const value = await AsyncStorage.getItem(adKey);
        return value === 'true';
    };

    const markAdWatched = async () => {
        await AsyncStorage.setItem(adKey, 'true');
    };

    /**
    * --------- SETUP MAIN AUDIO ----------
    */
    useEffect(() => {

        if (!story?.audio_url) return;

        const setup = async () => {
            if (activeTrack?.id === story.id) return;
            await TrackPlayer.reset()
            await TrackPlayer.add({
                id: story.id,
                url: story.audio_url,
                title: story.name,
                artist: story.author_name,
            });

            await TrackPlayer.play();
            dispatch(setIsPlayingAudioOrTrailer(true));
        };

        setup();
    }, []);


    /**
     * --------- MID ROLL AD LOGIC ----------
     * API ASSUMPTION:
     * story.adTime -> number (seconds)
     * story.adAudioUrl -> string
     */
    useEffect(() => {
        if (!story?.ad_time || !story?.ad_audio) return;

        const handleAdPlayback = async () => {
            const watched = await hasWatchedAd();

            if (
                !watched &&
                !adTriggeredRef.current &&
                progress.position >= story.ad_time
            ) {
                adTriggeredRef.current = true;
                resumePositionRef.current = progress.position;

                // Pause main audio
                await TrackPlayer.pause();

                // Play ad
                await TrackPlayer.reset();
                await TrackPlayer.add({
                    id: `ad_${story.id}`,
                    url: story.ad_audio,
                    title: 'Advertisement',
                });

                await TrackPlayer.play();

                TrackPlayer.addEventListener(
                    Event.PlaybackQueueEnded,
                    async () => {
                        await markAdWatched();

                        // Resume main audio
                        await TrackPlayer.reset();
                        await TrackPlayer.add({
                            id: story.id,
                            url: story.audio_url,
                            title: story.name,
                            artist: story.author_name,
                        });

                        await TrackPlayer.seekTo(resumePositionRef.current);
                        await TrackPlayer.play();
                    }
                );
            }
        };

        // handleAdPlayback();
    }, [progress.position]);

    /**
    * --------- PLAY / PAUSE ----------
    */
    const onPlayPausePress = async () => {
        if (playerState === State.Playing) {
            await TrackPlayer.pause();
        } else {
            await TrackPlayer.play();
        }
    };

    useEffect(() => {
        const isPlaying = playerState === State.Playing;
        const isPaused = playerState === State.Paused;

        if (isPlaying && !isPaused && shouldShowAds()) {
            activateKeepAwake()
        } else {
            deactivateKeepAwake()
        }
        return () => {
            deactivateKeepAwake()
        };
    }, [playerState]);

    const sendCommentToDB = async () => {
        Keyboard.dismiss()
        if (commentValue === '') {
            ToastAndroid.show(
                'Please add your comment',
                ToastAndroid.SHORT,
            );
            return;
        }
        let body = {
            seriesId: "",
            episodeId: story?.id,
            comment: commentValue
        };
        const frmdata = new FormData();
        for (const [key, value] of Object.entries(body)) {
            frmdata.append(key, value);
        }
        try {
            const response: any = await makeCommentInEpisode(frmdata);
            const resStatus = response?.data?.status;
            if (resStatus === true) {
                logCustomEvent("ADD_COMMENT_LIVE_EPISODE", {
                    story_id: story?.id,
                    user_phone: userauth?.user?.phone
                })
                ToastAndroid.show(
                    response?.data?.message,
                    ToastAndroid.SHORT,
                );
                setCommentValue('');
                fetchComments()
            }
        } catch (error) {
        }
    }

    const fetchComments = async () => {
        const param = {
            episodeId: story?.id
        }
        const frmdata = new FormData();
        for (const [key, value] of Object.entries(param)) {
            frmdata.append(key, value);
        }

        const response: any = await fetchComment(frmdata);
        const resStatus = response?.data?.status;

        if (resStatus === true) {
            setComments(response?.data?.details ?? [])
        } else {
            ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
        }
    }

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <View style={styles.container}>
                <HomeHeader showSearch={false} showBack />
                <View style={styles.content}>
                    <View style={styles.row}>
                        <View style={styles.bannerContainer}>
                            <FastImage
                                source={{ uri: story?.image1 }}
                                style={styles.bannerImage}
                                resizeMode="cover"
                            />
                        </View>
                        <Text style={styles.storyname}>
                            {story?.name ?? 'No Story Name'}
                        </Text>
                    </View>
                    <View style={{ marginTop: 5 }}>
                        <Slider
                            minimumValue={0}
                            maximumValue={progress.duration || 1}
                            value={progress.position}
                            onSlidingComplete={(value) => TrackPlayer.seekTo(value)}
                            minimumTrackTintColor="#FF0000"
                            maximumTrackTintColor="#d6cccc"
                            style={{ marginTop: 15 }}
                        />
                        <View style={styles.playerRow}>
                            <Text style={styles.progress}>
                                {formatTime(progress.position.toFixed(0))}
                            </Text>

                            <TouchableOpacity
                                style={styles.playButton}
                                onPress={onPlayPausePress}
                            >
                                {playerState === State.Playing ? (
                                    <AntDesign name="pause" size={25} color="#000" />
                                ) : (
                                    <Feather name="play" size={25} color="#000" />
                                )}
                            </TouchableOpacity>

                            <Text style={styles.progress}>
                                {formatTime(progress.duration?.toFixed(0) || '0')}
                            </Text>
                        </View>
                    </View>
                    <View style={{ flex: 1, marginTop: 20 }}>
                        <CommentModal comments={comments} heading={t('comments')} storyid={story?.id} />
                    </View>

                    <View style={[styles.inputContainer, { marginBottom: insets.bottom,  }]}>
                        <TextInput
                            style={styles.input}
                            placeholder={t('type_here')}
                            placeholderTextColor={'#d0c3c3'}
                            value={commentValue}
                            onChangeText={setCommentValue}
                        />
                        <TouchableOpacity style={styles.commentButton} onPress={sendCommentToDB}>
                            <Text style={styles.commentButtonLabel}>{t('send')}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </KeyboardAvoidingView>
    )
}

export default SaturdayPreviousStoryPlay

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000'
    },
    content: {
        flex: 1
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    bannerContainer: {
        width: 100,
        height: 100,
        borderRadius: 100 / 2,
        borderColor: '#6c6b6b',
        borderWidth: 3,
        overflow: 'hidden',
    },
    bannerImage: {
        width: '100%',
        height: '100%',
        // borderRadius: 10,
        // backgroundColor: '#333',
    },
    storyname: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#fff',
        marginLeft: 13
    },
    playerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        marginTop: 10,
    },
    progress: {
        fontSize: 12,
        color: '#fff',
    },
    playButton: {
        backgroundColor: '#fff',
        borderRadius: 25,
        padding: 10,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingVertical: 30,
        paddingHorizontal: 15,
        borderTopColor: '#f3e9e9',
        borderTopWidth: 1
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#c4c2c2',
        paddingTop: 0,
        paddingBottom: 0,
        height: 40,
        borderRadius: 20,
        paddingLeft: 10
    },
    commentButton: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        // backgroundColor: 'red'
    },
    commentButtonLabel: {
        fontSize: 12,
        color: "#000"
    },
})