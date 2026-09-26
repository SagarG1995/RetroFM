import { View, Text, StyleSheet, Modal, Image, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import Feather from 'react-native-vector-icons/Feather'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { useNavigation } from '@react-navigation/native';
import { getSettingsData } from '../../Util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deviceLogout } from '../../helpers/deviceLogout';
import { logout } from '../../features/userSlice';
import { clearDownloads } from '../../features/downloadSlice';
import TrackPlayer from 'react-native-track-player';
import { useTranslation } from 'react-i18next';

const DrawerMenu = ({
    onClose
}: any) => {

    const { token, user } = useSelector((state: any) => state.userauth);
    const navigation = useNavigation<any>()
    const dispatch = useDispatch()
    const { t } = useTranslation()

    const [menus, setMenus] = useState<any>([])

    useEffect(() => {
        handleSettingsData()
    }, [])

    const handleSettingsData = async () => {
        let body = {
        };
        try {
            const response: any = await getSettingsData(body);
            const resStatus = response?.data?.status;
            // console.log(' setting => ', JSON.stringify(response?.data?.details));
            if (resStatus) {
                setMenus(response?.data?.details)
            }

        } catch (error) {

        }
    };

    const onHandleSettingDetail = (id: number, name: string, description: any, details: any, type: any) => {
        onClose && onClose()
        navigation.navigate('SettingDetailsScreen', {
            settingId: id,
            name: name,
            type: type,
            description: description,
            details: details,
        });
    }

    const onHandleLogout = async () => {
        onClose && onClose()
        await AsyncStorage.getItem("storedDate")
        deviceLogout()
        dispatch(logout());
        // dispatch(clearDownloads())
        await TrackPlayer.stop()
        await TrackPlayer.reset()
    }

    const _onPressMenu = (data: any) => {
        console.log(data);
        onClose && onClose()
        if (data?.type === "logout") {
            onHandleLogout()
            return
        }
        if(data?.page_url){
            try {
                navigation.navigate(data?.page_url)                
            } catch (error) {                
            }
        }

    }

    return (
        <Modal
            transparent
            animationType='fade'
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <View style={styles.content}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => {
                            onClose && onClose()
                            navigation.navigate("UpdateProfile")
                        }} style={styles.imagecontainer}>
                            <Image
                                source={{ uri: user.image }}
                                style={styles.image}
                                resizeMode='cover'
                            />
                        </TouchableOpacity>
                        <Text style={styles.username}>{user.name}</Text>
                    </View>
                    <View style={{ paddingHorizontal: 15, marginTop: 15 }}>
                        {
                            menus?.map((menu: any, index: number) => {
                                if(menu?.sub_menu && menu?.sub_menu.length > 0){
                                    return menu?.sub_menu?.map((submenu: any, idx: number) => {
                                        return (<TouchableOpacity style={styles.menu} key={submenu.name ?? idx} onPress={() => onHandleSettingDetail(submenu.id, submenu.name, submenu?.description, submenu.details, submenu?.type)} >
                                            <Text style={styles.menulabel}>{submenu?.name}</Text>
                                            <Feather name='chevron-right' color={"#ff0000"} size={20} />
                                        </TouchableOpacity>)
                                    })
                                }else{
                                    return (
                                        <TouchableOpacity style={styles.menu} key={menu.name ?? index} onPress={() => _onPressMenu(menu)} >
                                            <Text style={styles.menulabel}>{menu?.name}</Text>
                                            <Feather name='chevron-right' color={"#ff0000"} size={20} />
                                        </TouchableOpacity>
                                    )

                                }
                                
                            })
                        }

                        {/* <TouchableOpacity style={styles.menu} onPress={() => navigation.navigate("Downloads")}>
                            <Text style={[styles.menulabel]}>{t("bottom_menu_download")}</Text>
                            <Feather name='chevron-right' color={"#ff0000"} size={20} />
                        </TouchableOpacity> */}
                        {/* <TouchableOpacity style={styles.menu} onPress={onHandleLogout}>
                            <Text style={styles.menulabel}>Log Out</Text>
                            <AntDesign name='logout' color={"#ff0000"} size={20} />
                        </TouchableOpacity> */}
                        {/* <TouchableOpacity style={styles.menu}>
                            <Text style={styles.menulabel}>Privacy Policy</Text>
                            <Feather name='chevron-right' color={"#ff0000"} size={20} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.menu}>
                            <Text style={styles.menulabel}>Terms and Conditions</Text>
                            <Feather name='chevron-right' color={"#ff0000"} size={20} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.menu}>
                            <Text style={styles.menulabel}>Contact Us</Text>
                            <Feather name='chevron-right' color={"#ff0000"} size={20} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.menu}>
                            <Text style={styles.menulabel}>Log Out</Text>
                            <AntDesign name='logout' color={"#ff0000"} size={20} />
                        </TouchableOpacity> */}
                    </View>
                </View>
                <TouchableOpacity onPress={onClose} style={{ width: "30%" }} activeOpacity={0.8} />
            </View>

        </Modal>
    )
}

export default DrawerMenu

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        flexDirection: 'row'
    },
    content: {
        flex: 1,
        backgroundColor: '#2C2B2B',
        width: '70%',
    },
    header: {
        backgroundColor: "#3C3C3C",
        paddingVertical: 15,
        // paddingLeft: 15,
        // flexDirection: 'row',
        alignItems: 'center'
    },
    imagecontainer: {
        width: 70,
        height: 70,
        borderRadius: 80 / 2,
        overflow: 'hidden',
        backgroundColor: "#3C3C3C",
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: 80 / 2,
    },
    username: {
        color: '#fff',
        fontSize: 15,
        // marginLeft: 10
        marginTop: 15
    },
    menu: {
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomColor: "#3A3A3A",
        borderBottomWidth: 1
    },
    menulabel: {
        color: "#fff",
        fontSize: 12
    },
    // button: {
    //     flex: 1,
    //     alignItems: 'center',
    //     justifyContent: 'center',
    // },
    // label: {
    //     fontSize: 12,
    //     fontWeight: '400',
    //     color: '#706F6F'
    // }
})