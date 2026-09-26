import { StyleSheet, Text, View, TouchableOpacity, Platform, Linking } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import VersionInfo from 'react-native-version-info';
import { logCustomEvent } from '../../helpers/analyticsHelper';

const UpdateModal: FC<{}> = () => {

    const [showModal, setShowModal] = useState(false)
    const dispatch = useDispatch()
    const user_info = useSelector((state: any) => state.userauth)
    var count = 0

    const getAppVersion = async () => {
        var current_app_versionName
        var current_app_versionCode

        if (Platform.OS === 'android') {
            current_app_versionName = VersionInfo.appVersion.toString()
            current_app_versionCode = VersionInfo.buildVersion.toString()
            await AsyncStorage.setItem("curr_v_code", current_app_versionCode)
            await AsyncStorage.setItem("curr_v_name", current_app_versionName)
        } else {
            current_app_versionName = VersionInfo.appVersion.toString()
            current_app_versionCode = VersionInfo.buildVersion.toString()
            await AsyncStorage.setItem("curr_v_code", current_app_versionCode)
            await AsyncStorage.setItem("curr_v_name", current_app_versionName)
        }
    }

    const checkModalVisible = async () => {

        getAppVersion()

        setTimeout(async () => {
            const curr_app_v: string | null = await AsyncStorage.getItem("curr_v_name")
            const updated_app_v = await AsyncStorage.getItem("updated_app_version")

            if (updated_app_v == '' && count != 2) {
                count += 1
                checkModalVisible()
            }
            if (curr_app_v !== updated_app_v) {
                setShowModal(true)
            } else {
                setShowModal(false)
            }
        }, 1500);

    }

    const onPressDownload = async () => {
        logCustomEvent("APP_UPDATE", {
            update_btn_pressed: 'true'
        })
        if (Platform.OS === 'android') {
            Linking.openURL("https://play.google.com/store/apps/details?id=com.retrofm")
        } else {

        }
    }

    useEffect(() => {
        checkModalVisible()
    }, [])

    if (!showModal) {
        return null
    }
    // return null
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.heading}>{user_info.update_title}</Text>
                <Text style={styles.subHeading}>{user_info.update_description}</Text>
                <TouchableOpacity style={[styles.btn, styles.shadow]} onPress={onPressDownload}>
                    <Text style={styles.btnText}>
                        {
                            user_info?.update_btn_title !== "" ? user_info?.update_btn_title : 'DOWNLOAD'
                        }
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        // bottom: 60,
        marginTop: "auto",
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.8)',
        zIndex: 999,
        justifyContent: 'center'
    },
    content: {
        backgroundColor: '#2E2E2E',
        paddingTop: 30,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderRadius: 15,
        marginHorizontal: 30
    },
    heading: {
        color: "#fff",
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center'
    },
    subHeading: {
        color: "#fff",
        fontSize: 14,
        letterSpacing: 0.5,
        marginTop: 20
    },
    btn: {
        backgroundColor: "#ff0000",
        paddingVertical: 17,
        marginTop: 20,
        borderRadius: 40
    },
    btnText: {
        color: "#fff",
        fontSize: 16,
        letterSpacing: 0.5,
        textAlign: 'center'
    },
    shadow: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.8,
        shadowRadius: 1,
        elevation: 8
    }
})

export default UpdateModal