import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import BackGroundImage from "../../../assets/images/background-image.png";
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import Header from '../../components/Header';
import Slider from '../../components/Slider';
import { HomeStackParamList } from '../../components/Navigation/tabNavigation';
import { getHomeData, getSettingsData, homeApi } from '../../Util';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../../features/userSlice';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { deviceLogout } from '../../helpers/deviceLogout';
import FooterTab from '../../components/FooterTab';
import { useTranslation } from 'react-i18next';
import HomeHeader from '../../components/HomeHeader';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;
const SettingScreen: FC<{
    navigation: NativeStackScreenProps<HomeStackParamList>;
    route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }) => {
    // const route = useRoute();

    const { t } = useTranslation()
    const { token, user } = useSelector((state: any) => state.userauth);
    // const { categoryId, categoryName } = route.params;
    const [settingDetails, setSettingDetails] = useState([]);
    const [loader, setLoader] = useState(true);
    const dispatch = useDispatch();

    useEffect(() => {
        handleSettingsData();
    }, []);

    const handleSettingsData = async () => {
        let body = {
        };
        try {
            const response: any = await getSettingsData(body);
            const resStatus = response?.data?.status;
            console.log('home api-get', JSON.stringify(response?.data));

            if (resStatus === true) {
                // setCategoryValue(response?.data?.details);
                setSettingDetails(response?.data?.details);
                // setSubCategoryValue(response?.data?.details);
                setLoader(false);
            } else {
                setLoader(false);
                ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
            }
        } catch (error) {
            setLoader(false);
            //console.log(error);
        }
    };

    const onHandleSettingDetail = (id: number, name: string, description: any, details: any) => {
        navigation.navigate('SettingDetailsScreen', {
            settingId: id,
            name: name,
            description: description,
            details: details,
        });
    }


    const onHandleLogout = async () => {
        // await AsyncStorage.removeItem('@token_value');
        await AsyncStorage.getItem("storedDate")
        deviceLogout()
        dispatch(logout());
        // navigation.navigate('ProfileScreen');
    }

    return (
        <View style={styles.mainContainer}>
            <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
                {loader &&
                    <LoaderComponent />
                }
                <HomeHeader showSearch={false} showBack />
                {/* <View>
                    <Header categoryEvent={false} backEvent={true} onSettingPress={() => onHandleLogout()} onBackPress={() => navigation.goBack()} />
                </View> */}
                {/* <View style={{ marginHorizontal: 22, }}>
                    <Text style={{ color: '#fff', fontSize: 16, fontWidth: '600', marginVertical: 10 }}>Settings</Text>

                </View> */}
                <View>
                    <ScrollView contentContainerStyle={{ paddingBottom: 180 }}>
                        {settingDetails.map((item: any, index: number) => {
                            //console.log('item', item);
                            return (
                                <View style={{ marginHorizontal: 22, marginTop: 15 }} key={index}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600', marginVertical: 10 }}>{item.name}</Text>
                                        {item.type === 'logout' &&
                                            <TouchableOpacity onPress={onHandleLogout}>
                                                <AntDesign name="logout" color={"#FF0000"} style={{ fontSize: 22, marginLeft: 5 }} />
                                            </TouchableOpacity>
                                        }
                                    </View>

                                    {item.sub_menu.map((item2: any, index: number) => {
                                        //console.log('contactUs',item2);
                                        return (
                                            <View style={{}} key={index}>


                                                <TouchableOpacity onPress={() => onHandleSettingDetail(item2.id, item2.name, item2?.description, item2.details)} style={{ justifyContent: 'space-between', alignItems: 'center', flexDirection: 'row', paddingVertical: 10, borderBottomColor: '#262626', borderBottomWidth: 1 }}>
                                                    <View>
                                                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>{item2.name}</Text>
                                                    </View>
                                                    <View>
                                                        <FontAwesome name="angle-right" color={"#FF0000"} style={{ fontSize: 24, marginLeft: 5 }} />

                                                    </View>

                                                </TouchableOpacity>



                                            </View>
                                        )
                                    })}

                                </View>
                            )
                        })}

                    </ScrollView>
                </View>
            </ImageBackground>
            <FooterTab />
        </View>
    )
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    image: {
        flex: 1,
    },
    categoryContainer: {
        flexDirection: 'row',
        paddingHorizontal: 17,
        alignItems: 'center',
        justifyContent: 'center'
    },
    categoryStyle: { marginRight: 5, paddingHorizontal: 13, borderRadius: 30, alignItems: 'center' },
    activeCategory: { backgroundColor: '#FF0000' },
    deactiveCategory: { backgroundColor: '#FF0000' },

    text: {
        color: '#fff',
        fontSize: 30,
        fontWeight: 'bold'
    },
    wrapperImage: {
        width: screenWidth,
        height: 125,
        resizeMode: 'cover',
    },

});

export default React.memo(SettingScreen);