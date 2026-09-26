import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, Dimensions, ToastAndroid, useWindowDimensions, Linking } from 'react-native'
import React, { FC, useEffect, useState } from 'react';
import BackGroundImage from "../../../assets/images/background-image.png";
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';

import { useRoute } from '@react-navigation/native';
                                                
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import Header from '../../components/Header';
import Slider from '../../components/Slider';
import { HomeStackParamList } from '../../components/Navigation/tabNavigation';
import { getHomeData, getSettingsData, homeApi } from '../../Util';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../../features/userSlice';
import RenderHtml from 'react-native-render-html';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { clearFirstLoginAdsShowed } from '../../helpers/ads';
import { deviceLogout } from '../../helpers/deviceLogout';
import FooterTab from '../../components/FooterTab';
import { useTranslation } from 'react-i18next';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;
const SettingDetailsScreen: FC<{
    navigation: NativeStackScreenProps<HomeStackParamList>;
    route: NativeStackScreenProps<HomeStackParamList>;
}> = ({ navigation, route }) => {

    const {t} = useTranslation()
    const { width } = useWindowDimensions();
    // const route = useRoute();
    const { token, user } = useSelector((state: any) => state.userauth);
    const { settingId, name, description, details, type } = route.params;
    const [loader, setLoader] = useState(true);

    const dispatch = useDispatch();

    useEffect(() => {
        setLoader(false);
    }, []);

//console.log('details', details);



    const onHandleLogout = async () => {
        await AsyncStorage.removeItem("storedDate")
        await clearFirstLoginAdsShowed()
        deviceLogout()
        dispatch(logout());
    }

    return (
        <View style={styles.mainContainer}>
            <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
                {loader &&
                <LoaderComponent />
                }
                <View>
                    <Header categoryEvent={false} backEvent={true} onSettingPress={() => onHandleLogout()} onBackPress={() => navigation.goBack()} />
                </View>
                {type !== 'array' ?
                    <View style={{ marginHorizontal: 22, }}>
                        <ScrollView contentContainerStyle={{ paddingBottom: 180 }}>
                            <RenderHtml
                                source={{ html: description }}
                                tagsStyles={{ p: { color: 'white' } }}
                            />
                        </ScrollView>
                    </View>
                    :
                    <View style={{ marginHorizontal: 22 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', }}>
                            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600', marginVertical: 10 }}>Contact Us</Text>
                        </View>
                        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginVertical:10}} onPress={() => Linking.openURL(`whatsapp://send?phone=+918649891414`)}>
                            <View style={{ backgroundColor:'#fff', height:35, width:35, alignItems:'center', justifyContent:'center', borderRadius:30 }}>
                            <Image source={require("../../../assets/icons/whatsapp.png")} style={{width: "100%", height: "100%"}} />
                            </View>
                            <View style={{ marginLeft:14 }}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '400', marginVertical: 10 }}>+91 8649891414</Text></View>
                        </TouchableOpacity>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical:10}}>
                            <View style={{ backgroundColor:'#fff', height:35, width:35, alignItems:'center', justifyContent:'center', borderRadius:30 }}>
                            <Ionicons name="call-outline" color={"#FF0000"} style={{ fontSize: 20,}} />

                            </View>
                            <View style={{ marginLeft:14 }}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '400', marginVertical: 10 }}>{details.phone}</Text></View>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical:10}}>
                            <View style={{ backgroundColor:'#fff', height:35, width:35, alignItems:'center', justifyContent:'center', borderRadius:30 }}>
                            <Ionicons name="mail-outline" color={"#FF0000"} style={{ fontSize: 20,}} />

                            </View>
                            <View style={{ marginLeft:14 }}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '400', marginVertical: 10 }}>{details.email}</Text></View>
                        </View>

                        <View style={{ flexDirection: 'row',  marginVertical:10,}}>
                            <View style={{ backgroundColor:'#fff', marginTop:10, height:35, width:35, alignItems:'center', justifyContent:'center', borderRadius:30 }}>
                            <Feather name="map-pin" color={"#FF0000"} style={{ fontSize: 20,}} />

                            </View>
                            <View style={{ marginLeft:14, width:'80%' }}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '400', marginVertical: 10 }}>{details.address}</Text></View>
                        </View>
                        
                    </View>


                }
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

});

export default React.memo(SettingDetailsScreen);