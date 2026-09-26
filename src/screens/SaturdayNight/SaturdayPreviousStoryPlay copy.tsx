import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native'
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
import { useDispatch } from 'react-redux'
import AsyncStorage from '@react-native-async-storage/async-storage'
import CommentModal from './component/CommentSection'
// import KeepAwake from 'react-native-keep-awake';
import { shouldShowAds } from '../../helpers/ads'
import { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake'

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

    const [openCommentModal, setOpenCommentModal] = useState(false)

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
            //   KeepAwake.activate();
            activateKeepAwake()
        } else {
            //   KeepAwake.deactivate();
            deactivateKeepAwake()
        }

        return () => {
            //   KeepAwake.deactivate();
            deactivateKeepAwake()
        };
    }, [playerState]);


    return (
        <View style={styles.container}>
            <HomeHeader showSearch={false} showBack />
            <ScrollView contentContainerStyle={styles.scrollview}>
                <FastImage
                    source={{ uri: story?.image1 }}
                    style={styles.audioImage}
                    resizeMode="stretch"
                />
                <Slider
                    minimumValue={0}
                    maximumValue={progress.duration || 1}
                    value={progress.position}
                    onSlidingComplete={(value) => TrackPlayer.seekTo(value)}
                    minimumTrackTintColor="#FF0000"
                    maximumTrackTintColor="#444"
                    style={{ marginTop: 15 }}
                />
                <View style={styles.timerRow}>

                    <Text style={styles.progress}>
                        {formatTime(progress.position.toFixed(0))}
                    </Text>

                    <TouchableOpacity
                        style={styles.playButton}
                        onPress={onPlayPausePress}
                    // disabled={showAd}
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

                <Text style={styles.title}>Story</Text>
                <Text style={styles.storyname}>
                    {story?.name ?? 'No Story Name'}
                </Text>
                {/* <ScrollView contentContainerStyle={{ maxHeight: 200, height: 100, backgroundColor: 'red' }}>
                    <CommentModal storyid={story?.id} />
                </ScrollView> */}
                {/* <TouchableOpacity style={styles.commentButton} onPress={() => setOpenCommentModal(true)}>
                    <Text style={styles.commentButtonLabel}>Comments</Text>
                </TouchableOpacity> */}
                {/* <Text style={styles.description}>
                    {story?.description}
                </Text> */}

                {/* <AuthorCard data={story} /> */}
            </ScrollView>
            {
                openCommentModal &&
                <CommentModal storyid={story?.id} onClose={() => setOpenCommentModal(false)} />
            }
        </View>
    )
}

export default SaturdayPreviousStoryPlay

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000'
    },
    scrollview: {
        flexGrow: 1,
        // paddingBottom: 40,
        paddingHorizontal: 15,
    },
    audioImage: {
        width: '100%',
        height: 300,
        borderRadius: 10,
        backgroundColor: '#333',
    },
    timerRow: {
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
    title: {
        fontSize: 12,
        color: '#858080',
        marginTop: 25,
    },
    storyname: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 5,
    },
    description: {
        fontSize: 12,
        color: '#fff',
        marginTop: 10,
    },
    commentButton: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderColor: '#615f5f',
        borderWidth: 1,
        alignSelf: 'flex-start',
        marginTop: 20,
        borderRadius: 10
    },
    commentButtonLabel: {
        color: "#fff",
        fontSize: 12
    }
})