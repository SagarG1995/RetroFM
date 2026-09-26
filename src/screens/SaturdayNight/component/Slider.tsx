import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import React, { useState } from 'react'
import Carousel from 'react-native-reanimated-carousel';
import { screenWidth } from '../../../constant';
import FastImage from '@d11/react-native-fast-image';
import Animated from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import CountdownTimer from './CountdownTimer';
import LiveCountdown from '../../Home/component/LiveCountdown';
import { useNavigation } from '@react-navigation/native';
import { shouldShowAds } from '../../../helpers/ads';

const Slider = ({
    data = []
}) => {
    const navigation = useNavigation<any>()
    const { upcomingEvents, isPlayingLive } = useSelector((state: any) => state?.saturdayNight)
    const [currentIndex, setCurrentIndex] = useState(0)


    const onSnapToItem = (index: number) => {
        setCurrentIndex(index)
    }

    const renderBannerItem = ({ item, index }: any) => {
        return (
            <TouchableOpacity style={styles.bannerImageContainer} disabled={shouldShowAds()} onPress={() => navigation.navigate("SaturdayNightLive")}>
                <FastImage
                    source={{ uri: item.banner_image, priority: FastImage.priority.high }}
                    style={styles.image}
                    resizeMode="stretch"
                />
                <LiveCountdown
                    startDateTime={upcomingEvents?.saturday_night_date ? upcomingEvents?.saturday_night_date : '2026-01-01T22:00:00'}
                    duration={upcomingEvents?.total_duration ? upcomingEvents?.total_duration : "00:20:14"}
                // startDateTime={'2026-01-17T22:31:00'}
                // duration={"00:1:00"}
                />
            </TouchableOpacity>
        )
    }

    return (
        <View style={styles.container}>
            <Carousel
                loop={false}
                width={screenWidth}
                height={300}
                pagingEnabled={true}
                snapEnabled={true}
                // autoPlay={true}
                data={data}
                scrollAnimationDuration={1000}
                onSnapToItem={onSnapToItem}
                renderItem={renderBannerItem}
            />
            {/* {
                (data.length == 1) ?
                    <></>
                    :
                    <View style={[styles.paginationContainer]}>
                        {
                                data.map((_, i) => {
                                return (
                                    <Animated.View
                                        key={i}
                                        style={[styles.dots, (currentIndex == i) && { backgroundColor: "#ff0000" }]}
                                    />

                                );
                            })
                        }
                    </View>
            } */}
        </View>
    )
}

export default Slider

const styles = StyleSheet.create({
    container: {
        // backgroundColor: 'pink'
    },
    bannerImageContainer: {
        width: '100%',
        height: '100%',
        overflow: 'hidden'
    },
    image: {
        width: '100%',
        height: '100%',
    },
    paginationContainer: {
        flexDirection: 'row',
        paddingVertical: 10,
        alignSelf: 'center',
        justifyContent: 'center',
    },
    dots: {
        height: 8,
        width: 8,
        backgroundColor: "#90A4AE",
        marginHorizontal: 5,
        borderRadius: 20,
    },
})