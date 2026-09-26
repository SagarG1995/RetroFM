import { View, Text, StyleSheet, Modal } from 'react-native'
import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import FastImage from '@d11/react-native-fast-image'
import { addShowLog } from '../../../Util'

const AdsPopup = ({ visible, currentAd }: { visible: boolean, currentAd: any }) => {

    const { upcomingEvents } = useSelector((state: any) => state?.saturdayNight)
    const [timeLeft, setTimeLeft] = React.useState(0);


    useEffect(() => {
        if (visible && currentAd?.current) {
            logAddShow();

            const duration = currentAd.current.duration || 0;
            setTimeLeft(duration);

            const interval = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(interval);
        }
    }, [visible]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const logAddShow = () => {
        const param = {
            ad_id: upcomingEvents?.ad_id
        }
        addShowLog(param).then(res => {
            console.log(res);
        })
    }

    return (
        <Modal
            visible={visible}
            style={styles.modal}
            transparent
            animationType="fade"
        >
            <View style={styles.container}>

                <FastImage
                    source={{
                        uri: upcomingEvents?.ad_image,
                        priority: FastImage.priority.high,
                    }}
                    style={styles.adImage}
                    resizeMode='contain'
                />
                <Text style={styles.title}>Streaming will start after this ad</Text>
                <Text style={[styles.title,{marginTop:10}]}>
                    Ad ends in {formatTime(timeLeft)}
                </Text>
            </View>
        </Modal>
    )
}

export default AdsPopup

const styles = StyleSheet.create({
    modal: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    title: {
        fontSize: 16,
        color: "#fff",
        marginTop: 20
    },
    adImage: {
        width: '100%',
        height: 500,
        // backgroundColor: 'red'
    }
})