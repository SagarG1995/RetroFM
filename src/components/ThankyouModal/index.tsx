import { View, Text, Modal, StyleSheet, Image, TouchableOpacity } from 'react-native'
import React, { FC } from 'react'
import Entypo from 'react-native-vector-icons/Entypo'
import FastImage from '@d11/react-native-fast-image'
import { useTranslation } from 'react-i18next'

const ThankyouModal: FC<{ data?: any, onClose: Function }> = ({ onClose, data }) => {

    const {t} = useTranslation()

    return (
        <Modal
            animationType="fade"
            transparent={true}
        >
            <View style={styles.container}>
                <View style={styles.content}>
                    <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                        <Entypo name="cross" size={20} color="#000" />
                    </TouchableOpacity>
                    <FastImage
                        source={require("../../../assets/images/star.png")}
                        style={styles.image}
                        resizeMode='contain'
                    />
                    <Text style={styles.title}>{t("thankyou_heading1")}</Text>
                    <Text style={styles.title2}>{t("thankyou_heading2")}</Text>
                    {/* <Text style={styles.title}>{data?.heading_text}</Text>
                    <Text style={styles.title2}>{data?.body_text}</Text> */}
                </View>
            </View>

        </Modal>
    )
}

export default ThankyouModal

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    content: {
        backgroundColor: "#fff",
        width: "70%",
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingTop: 15,
        paddingBottom: 40,
        borderRadius: 20,
    },
    image: {
        width: '100%',
        height: 100,
    },
    closeBtn: {
        alignSelf: 'flex-end',
        width: 35,
        height: 35,
        borderRadius: 35 / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#fff",
        elevation: 8
    },
    title: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 20
    },
    title2: {
        color: '#706F6F',
        fontSize: 14,
        textAlign: 'center',
        marginTop: 10
    }
})