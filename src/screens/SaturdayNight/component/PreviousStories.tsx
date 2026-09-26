import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native'
import React, { useCallback, useState } from 'react'
import FastImage from '@d11/react-native-fast-image'
import { useNavigation } from '@react-navigation/native'
import { shouldShowAds } from '../../../helpers/ads'
import { useTranslation } from 'react-i18next'
import AudioLockModal from '../../../components/AudioLockModal'
import TrackPlayer from 'react-native-track-player'
import { useSelector } from 'react-redux'

const PreviousStories = ({
    data = []
}) => {

    const { t } = useTranslation()
    const navigation = useNavigation<any>()
     const {payment_audio_file, payment_audio_image, payment_audio_file_time } = useSelector((state: any) => state?.saturdayNight)

    const [showAudioLockModal, setShowAudioLockModal] = useState(false);


    const onPress = (item: any) => {
        if(shouldShowAds()){
            setShowAudioLockModal(true)
        }else{
            navigation.navigate("SaturdayPreviousStoryPlay",{story: item})
        }
    }

    const renderItem = ({ item, index }: any) => {
        return (
            <TouchableOpacity style={styles.card} onPress={() => onPress(item)}>
                <View>
                    <FastImage
                        source={{
                            uri: item?.image1,
                            priority: FastImage.priority.high,
                            cache: FastImage.cacheControl.immutable
                        }}
                        style={styles.image}
                        resizeMode='cover'
                    />
                </View>
                <View style={styles.details}>
                    <Text style={styles.title}>{item?.name}</Text>
                    <View style={[styles.row, styles.mt_5]}>
                        <Text style={styles.datetime}>{item?.duration}</Text>
                        <View style={styles.reddash} />
                        <Text style={styles.datetime}>{item?.days_ago}</Text>
                    </View>
                    {/* <Text style={styles.desc} numberOfLines={4}>{item?.description}</Text> */}
                </View>
            </TouchableOpacity>
        )
    }

    const emptyComponent = useCallback(() => {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 30 }}>
                <Text style={{ color: '#fff' }}>{t("no_prev_stories")}</Text>
            </View>
        )
    }, [])

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>{t("previous_story")}</Text>
            <FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item, index) => index + ''}
                style={{marginTop: 15}}
                contentContainerStyle={styles.listContainerStyle}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                ListEmptyComponent={emptyComponent}
            />

            {showAudioLockModal && (
                <AudioLockModal
                    playAudio
                    showClose
                    onClose={async() => {
                         await TrackPlayer.stop();
                        await TrackPlayer.reset();
                         setShowAudioLockModal(false);
                    }}
                    audioData={{
                        payment_audio_file: payment_audio_file || "",
                        payment_audio_file_time: payment_audio_file_time || "2:15:0",
                        payment_audio_image: payment_audio_image || ""
                    }}
                    onPressSubScribe={async () => {
                        await TrackPlayer.stop();
                        await TrackPlayer.reset();
                        setShowAudioLockModal(false);
                        navigation.navigate('PaymentMethod');
                    }}
                />
            )}
        </View>
    )
}

export default PreviousStories

const styles = StyleSheet.create({
    container: {
        marginTop: 25,
        paddingHorizontal: 15
    },
    heading: {
        fontWeight: 'bold',
        fontSize: 16,
        color: "#fff"
    },
    listContainerStyle: {
        flexGrow: 1,
        paddingVertical: 20,
    },
    separator:{
        marginTop: 15
    },
    card: {
        flexDirection: 'row',
    },
    image: {
        width: 120,
        height: 120,
        borderRadius: 10
    },
    details: {
        flex: 1,
        paddingLeft: 10,
        justifyContent: 'center'
    },
    title: {
        fontSize: 12,
        color: '#fff'
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    reddash: {
        width: 1,
        backgroundColor: "red",
        height: '100%',
        marginHorizontal: 5
    },
    datetime: {
        fontSize: 10,
        color: '#706F6F'
    },
    desc: {
        fontSize: 10,
        color: '#fff',
        marginTop: 10
    },
    mt_5: {
        marginTop: 5
    }
})