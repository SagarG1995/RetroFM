import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import React, { FC, useState } from 'react'
import FastImage from '@d11/react-native-fast-image'
import CountdownTimer from './CountdownTimer'
import LiveCountdown from '../../Home/component/LiveCountdown'
import moment from 'moment'
import { useSelector } from 'react-redux'
import { useNavigation } from '@react-navigation/native'

const UpcomingStoriesCard: FC<any> = ({
    data = {}
}) => {

    const navigation = useNavigation<any>()
    const { upcomingEvents, isPlayingLive } = useSelector((state: any) => state?.saturdayNight)
    // console.log('isPlayingLive  ',isPlayingLive);
    

    return (
        <TouchableOpacity style={styles.card} disabled={!isPlayingLive} onPress={() => navigation.navigate("SaturdayNightLive")}>
            <View>
                <FastImage
                    source={{
                        uri: data?.image1,
                        priority: FastImage.priority.high,
                        cache: FastImage.cacheControl.immutable
                    }}
                    style={styles.image}
                    resizeMode='cover'
                />
                {
                    !isPlayingLive &&
                    <CountdownTimer
                        startDateTime={upcomingEvents?.saturday_night_date}
                        duration={data?.duration}
                        // onComplete={() => setTimeUp(true)}
                    />

                }
                {/* <LiveCountdown /> */}
            </View>
            <View style={styles.details}>
                <Text style={styles.title}>{data?.name}</Text>
                <View style={[styles.row, styles.mt_5]}>
                    <Text style={styles.datetime}>{data?.duration}</Text>
                    <View style={styles.reddash} />
                    <Text style={styles.datetime}>{moment(upcomingEvents?.saturday_night_date).format('DD MMM, YYYY')}</Text>
                </View>
                <Text style={styles.desc} numberOfLines={4}>{data?.description}</Text>
            </View>
        </TouchableOpacity>
    )
}

export default UpcomingStoriesCard

const styles = StyleSheet.create({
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
    },
    live: {
        position: 'absolute',
        backgroundColor: 'red',
        left: 5,
        top: 5,
        borderRadius: 50,
        paddingHorizontal: 10,
        paddingVertical: 2
    },
    livetext: {
        color: "#fff",
        fontSize: 10,
        fontWeight: 'bold'
    }
})