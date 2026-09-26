import { View, Text, StyleSheet, Image, TouchableOpacity, TextInput } from 'react-native'
import React, { useState } from 'react'
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { useTranslation } from 'react-i18next';
import DrawerMenu from '../DrawerMenu';
import FontAwesome from 'react-native-vector-icons/FontAwesome'

const HomeHeader = ({
    title = '',
    showDrawer = false,
    showBack = false,
    showProfile = false,
    showSearch = true,
    showSetting = false,
    showGlobe = false
}: any) => {

    const { t } = useTranslation()
    const { token, user } = useSelector((state: any) => state.userauth);
    const userImage = user.image;
    const navigation = useNavigation<any>()

    const [value, setValue] = useState("")
    const [showDrawerMenu, setShowDrawerMenu] = useState(false)

    return (
        <View style={styles.container}>
            {/* <View style={styles.row}> */}
            {
                showDrawer ?
                    <TouchableOpacity style={[styles.button, { width: 35, height: 35, marginRight: 15 }]} onPress={() => setShowDrawerMenu(true)}>
                        <Image source={require("../../../assets/icons/align-left.png")} style={{ width: 20, height: 20 }} resizeMode='contain' />
                    </TouchableOpacity>
                    :
                    <Image source={require("../../../assets/icons/app-logo.png")} style={{ width: 60, height: 60 }} resizeMode='contain' />
            }
            {
                title &&
                <Text style={styles.title}>{title}</Text>
            }
            {/* </View> */}

            {
                showSearch &&
                <View style={styles.inputContainer}>
                    <TextInput
                        value={value}
                        style={styles.input}
                        placeholder={t("header_menu_search")}
                        placeholderTextColor={"#3C3C3C"}
                        onChangeText={(e) => setValue(e)}
                    />
                    <TouchableOpacity style={styles.searchbtn} onPress={() => {
                        setValue("")
                        navigation.navigate("SearchScreen", { searchtext: value })
                    }}>
                        <AntDesign name='search1' color={"#fff"} size={20} />
                    </TouchableOpacity>
                </View>
            }

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {
                    showSetting &&
                    <TouchableOpacity style={[styles.button, { width: 35, height: 35, marginRight: 15 }]} onPress={() => navigation.navigate('SettingScreen')}>
                        <Ionicons name="settings-outline" style={{ fontSize: 22, color: '#fff' }} />
                    </TouchableOpacity>
                }

                {
                    showBack &&
                    <TouchableOpacity style={[styles.button, { width: 35, height: 35 }]} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" style={{ fontSize: 22, color: '#fff' }} />
                    </TouchableOpacity>
                }

                {
                    showProfile &&
                    <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('ProfileScreen')}>
                        {
                            userImage &&
                            <Image
                                source={{ uri: userImage }}
                                style={{ width: 40, height: 40, borderRadius: 30 }}
                            />
                        }
                    </TouchableOpacity>
                }
                {
                    showGlobe &&
                    <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('LanguageScreen')}>
                        <FontAwesome name='language' size={25} color={"#fff"} />
                        {/* <Image
                            source={require("../../../assets/icons/languages.png")}
                            style={{ width: "100%", height: "100%" }}
                            // tintColor={"#fff"}
                        /> */}
                    </TouchableOpacity>
                }
            </View>
            {
                showDrawerMenu &&
                <DrawerMenu
                    onClose={() => setShowDrawerMenu(false)}
                />
            }
        </View>
    )
}

export default HomeHeader

const styles = StyleSheet.create({
    container: {
        paddingTop: 10,
        paddingVertical: 5,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15
    },
    row:{
        flexDirection:"row",
        alignItems: 'center'
    },
    title:{
        fontSize: 16,
        color: "#fff",
        fontWeight: 'bold'
    },
    button: {
        borderRadius: 30,
        backgroundColor: '#3C3C3C',
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center'
    },
    inputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        height: 53,
        backgroundColor: '#57575745',
        marginHorizontal: 15,
        borderRadius: 100,
        borderColor: "#323232",
        borderWidth: 1,
        //  paddingHorizontal: 15
        paddingLeft: 15,
        paddingRight: 10
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: "#fff"
    },
    searchbtn: {
        paddingVertical: 10,
        paddingHorizontal: 10,
    }
})