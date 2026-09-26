import { View, StyleSheet, Image, ScrollView, Text, TouchableOpacity } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import Ionicons from 'react-native-vector-icons/Ionicons';
import Navigation from '../Navigation/navigation';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';

// type PropsType = NativeStackScreenProps<'HomeStackParamList'>['navigation'];

const Header: FC<{
    categoryEvent?: boolean;
    backEvent?: boolean;
    setting?: boolean;
    rightParam?: boolean;
    onBackPress?: () => void;
    onSettingPress?: () => void;
    categoryDetails?: any;
    categoryFirstName?: string;
}> = ({ categoryEvent, backEvent, onBackPress, onSettingPress, rightParam, categoryDetails, categoryFirstName, setting }) => {

    const navigation = useNavigation<any>()
    const { token, user } = useSelector((state: any) => state.userauth);
    const userImage = user.image;

    return (
        <>
            <View style={{ paddingVertical: 2, paddingLeft: 10, paddingRight: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                    <Image source={require("../../../assets/icons/app-logo.png")} style={{width: 60, height: 60}} resizeMode='contain' />
                </View>
                {rightParam !== false &&
                    <View style={{ flexDirection: 'row', alignItems: 'center' }} >
                        {setting &&
                            <View>
                                <TouchableOpacity onPress={onSettingPress} style={{ borderRadius: 30, backgroundColor: '#3C3C3C', paddingHorizontal: 5, paddingVertical: 4 }}>

                                    <Ionicons name="settings-outline" style={{ fontSize: 22, color: '#fff' }} />

                                </TouchableOpacity>
                            </View>
                        }
                        <View style={{ marginLeft: 10 }}>
                            <TouchableOpacity onPress={() => navigation.goBack()} style={{ borderRadius: 30, backgroundColor: '#3C3C3C', paddingHorizontal: 5, paddingVertical: 4 }}>
                                {backEvent ?
                                    <Ionicons name="arrow-back" style={{ fontSize: 22, color: '#fff' }} />
                                    :
                                    userImage &&
                                    <Image
                                        source={{ uri: userImage }}
                                        style={{ width: 40, height: 40, borderRadius: 30 }}
                                    />
                                }
                            </TouchableOpacity>
                        </View>

                    </View>
                }
            </View>

        </>
    )
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    image: {
        flex: 1,
    },
    borderActiveColor: {
        paddingBottom: 2.5, borderTopWidth: 0.6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#FF0000', backgroundColor: '#FF0000', borderRadius: 30,
    },
    borderctiveColor: {
        paddingBottom: 2.5, borderTopWidth: 0.6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#57575745', backgroundColor: '#57575745', borderRadius: 30,
    },

    input: {
        width: '100%',
        color: '#fff',
        fontSize: 16,
        height: 53
    },

});

export default React.memo(Header);