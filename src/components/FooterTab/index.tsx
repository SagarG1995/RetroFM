import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native'
import React, { useEffect, useState } from 'react'
import Feather from 'react-native-vector-icons/Feather'
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

const FooterTab = ({
    fromScreen = ""
}) => {

    const { t } = useTranslation()
    const route = useRoute();
    const screen = route.name
    const navigation = useNavigation<any>()

    const [activeMenu, setActiveMenu] = useState(1)

    useEffect(() => {
        if (screen == "HomeScreen" || (screen === "StoryDetails" && fromScreen === "home")) {
            setActiveMenu(1)
        }
        if (screen == "SearchScreen" || (screen === "StoryDetails" && fromScreen === "search")) {
            setActiveMenu(2)
        }
        if (screen == "LibraryScreen" || (screen === "StoryDetails" && fromScreen === "library")) {
            setActiveMenu(3)
        }
        if (screen == "LanguageScreen") {
            setActiveMenu(4)
        }
        if (screen == "PlanScreen" || screen === "Checkout" || screen === "PaymentMethod") {
            setActiveMenu(5)
        }
        if (screen == "Downloads") {
            setActiveMenu(6)
        }
    }, [])

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("HomeScreen")}>
                <Feather name="home" color={activeMenu === 1 ? "#FF0000" : "#706F6F"} style={{ fontSize: 22, }} />
                <Text style={[styles.label, activeMenu === 1 && { color: "#FF0000" }]}>{t("bottom_menu_home")}</Text>
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("SearchScreen")}>
                <Feather name="search" color={activeMenu === 2 ? "#FF0000" : "#706F6F"} style={{ fontSize: 22, }} />
                <Text style={[styles.label, activeMenu === 2 && { color: "#FF0000" }]}>{t("bottom_menu_search")}</Text>
            </TouchableOpacity> */}
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("LibraryScreen")}>
                <Feather name="book-open" color={activeMenu === 3 ? "#FF0000" : "#706F6F"} style={{ fontSize: 22, }} />
                <Text style={[styles.label, activeMenu === 3 && { color: "#FF0000" }]}>{t("bottom_menu_library")}</Text>
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("LanguageScreen")}>
                <FontAwesome name="language" color={activeMenu === 4 ? "#FF0000" : "#706F6F"} style={{ fontSize: 22 }} />
                <Text style={[styles.label, activeMenu === 4 && { color: "#FF0000" }]}>{t("bottom_menu_language")}</Text>
            </TouchableOpacity> */}
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("PaymentMethod")}>
                <Image source={require("../../../assets/icons/diamond.png")} style={{ width: 25, height: 25, tintColor: activeMenu === 5 ? "#FF0000" : "#706F6F" }} resizeMode='contain' />
                <Text style={[styles.label, activeMenu === 5 && { color: "#FF0000" }]}>{t("bottom_menu_Premium")}</Text>
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("Downloads")}>
                <Feather name="download" color={activeMenu === 6 ? "#FF0000" : "#706F6F"} style={{ fontSize: 22 }} />
                <Text style={[styles.label, activeMenu === 6 && { color: "#FF0000" }]}>{t("bottom_menu_download")}</Text>
            </TouchableOpacity> */}
        </View>
    )
}

export default FooterTab

const styles = StyleSheet.create({
    container: {
        height: 60,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#262626',
        // position: 'absolute',
        // bottom: 0,
        width: '100%',
        // zIndex: 999999,
    },
    button: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 12,
        fontWeight: '400',
        color: '#706F6F'
    }
})