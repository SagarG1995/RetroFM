import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native'
import React, { FC } from 'react'
import Share from 'react-native-share'
import ReactNativeBlobUtil from 'react-native-blob-util'
import { logCustomEvent } from '../../helpers/analyticsHelper'
import { useImageAspectRatio } from '../../hooks/useImageAspectRatio'

interface ReferralHeaderInterface {
    data?: any
}

const ReferralHeader: FC<ReferralHeaderInterface> = ({
    data = null
}) => {


    const base64 = async () => {
        return new Promise((resolve, reject) => {
            ReactNativeBlobUtil.fetch('GET', data?.referral_image)
                .then((res) => {
                    let status = res.info().status;
                    if (status == 200) {
                        let base64Str = res.base64()
                        resolve({
                            status: true,
                            base64: base64Str
                        })
                    }
                    else {
                        reject({
                            status: false,
                            message: "Cannot get image resource"
                        })
                    }
                })
                .catch((res) => {
                    reject({
                        status: false,
                        message: "Something went wrong " + JSON.stringify(res)
                    })
                })
        })
    }
    const _onShare = async () => {
        var extension = data?.referral_image.split('.').pop();
        const mime = (extension === "jpg" || extension === "jpeg") ? "jpeg" : "png"

        base64().then(async (res: any) => {

        const base64Data = res.base64; // your base64 image
        const filePath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/referral.jpg`;

        await ReactNativeBlobUtil.fs.writeFile(filePath, base64Data, 'base64');
        const fileUrl = `file://${filePath}`;

            if (res.status) {
                Share.open({
                    title: "Refer and earn",
                    message: data?.referral_url,
                    url: fileUrl,
                    type: "image/jpeg",
                    saveToFiles: true
                })
                    .then((res) => {
                        logCustomEvent("REFER_TO_FRIEND", {
                            app: 'com.retrofm',
                        })
                        console.log(res);
                    })
                    .catch((err) => {
                        err && console.log(err);
                    });
            }
        }).catch(err => {
            Alert.alert(err.message)
        })
    }

    const aspectratio = useImageAspectRatio(data?.referral_image)
    if (!data) return null
    return (
        <View style={styles.container}>
            <View style={{ alignItems: 'center' }}>
                <View style={{ width: '100%', overflow: 'hidden', borderRadius: 10, aspectRatio: aspectratio }}>
                    <Image
                        // source={data?.referral_image ? { uri: data?.referral_image } : require("../../../assets/images/giftbox.png")}
                        source={{ uri: data?.referral_page_image }}
                        style={styles.giftimage}
                        resizeMode='contain'
                    />
                </View>
                <Text style={styles.heading}>{data?.referral_page_text}</Text>
                {
                    data?.referral_amount &&
                    <Text style={styles.amount}>{data?.referral_amount}</Text>
                }
            </View>
            <View style={[styles.row, { marginTop: 25 }]}>
                <View style={styles.codebox}>
                    <Text style={styles.code} numberOfLines={1}>{data?.referral_code || ""}</Text>
                </View>
                <TouchableOpacity style={styles.shareBtn} onPress={_onShare}>
                    <Image source={require("../../../assets/icons/forward-right.png")} style={styles.shareIcon} resizeMode='contain' />
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default ReferralHeader

const styles = StyleSheet.create({
    container: {
        paddingTop: 20
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    giftimage: {
        width: '100%',
        height: '100%',
        // borderRadius: 8
    },
    heading: {
        fontSize: 16,
        color: '#fff',
        marginTop: 15
    },
    amount: {
        fontSize: 32,
        color: '#fff',
        fontWeight: 'bold',
        marginTop: 15
    },
    codebox: {
        backgroundColor: '#57575745',
        width: '80%',
        height: 53,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#323232',
        justifyContent: 'center',
        alignItems: 'center'
    },
    code: {
        fontSize: 14,
        color: '#fff',
    },
    shareBtn: {
        width: 53,
        height: 53,
        borderRadius: 60 / 2,
        backgroundColor: 'red',
        justifyContent: 'center',
        alignItems: 'center'
    },
    shareIcon: {
        width: 25,
        height: 25
    }
})