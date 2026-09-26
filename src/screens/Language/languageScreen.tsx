import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, FlatList } from 'react-native'
import React, { useEffect, useState } from 'react'
import BackGroundImage from "../../../assets/images/background-image.png";
import Header from '../../components/Header/header';
import UpdateModal from '../../components/UpdateModal';
import { interstitialUnitId, shouldShowAds } from '../../helpers/ads';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
import { useFocusEffect } from '@react-navigation/native';
import FooterTab from '../../components/FooterTab';
import i18next from 'i18next';
import { useTranslation } from 'react-i18next';
// import { store } from '../../store';
import { setSelectedAppLanguage } from '../../features/userSlice';
import { store } from '../../store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLanguage, setLanguage } from '../../Util';
import HomeHeader from '../../components/HomeHeader';
import { logCustomEvent } from '../../helpers/analyticsHelper';


const interstitialUnit = interstitialUnitId()
const interstitial = InterstitialAd.createForAdRequest(interstitialUnit, {
  requestNonPersonalizedAdsOnly: true,
});


const LanguageScreen = () => {

  const { t } = useTranslation()
  const [activeLanguage, setActiveLanguage] = useState("")
  const [languages, setLanguages] = useState([])
  const language = i18next.language;

  useEffect(() => {
    setActiveLanguage(language)
  }, [language])

  useEffect(() => {
    _getLanguage()
  }, [])

  useFocusEffect(() => {
    const unsubscribe = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      showAds()
    });
    _load_INTERSTITIAL_ADS()
    return unsubscribe;
  });

  const _load_INTERSTITIAL_ADS = () => {
    try {
      interstitial.load();
    } catch (error) {
    }
  }

  const showAds = async () => {
    if (shouldShowAds()) {
      setTimeout(async () => {
        try {
          await interstitial.show()
        } catch (error) {
        }
      }, 1000);
    }
  }

  const _getLanguage = () => {
    getLanguage().then(res => {
      if (res?.data?.status) {
        setLanguages(res?.data?.details)
      }
    })
  }

  const _setLanguage = (id: any) => {
    const param = {
      language: id
    }
    setLanguage(param).then((res: any) => {

    }).catch(err => {
      console.log("language set error => ", err);

    })
  }

  const _changeLanguage = async (language: any) => {    
    i18next.changeLanguage(language?.short_form)
    setActiveLanguage(language?.short_form)
    await AsyncStorage.setItem("app_language", language?.short_form)
     await AsyncStorage.setItem("app_language_id", language?.id)
    _setLanguage(language?.id)
    logCustomEvent("LANGUAGE_CHANGE", {
      language: language?.name,
    })
    // store.dispatch(setSelectedAppLanguage(language))
  }

  return (
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {/* <View>
          <Header rightParam={false} />
        </View> */}
        <HomeHeader showBack />

        <View style={{ marginBottom: 21, marginLeft: 22, marginTop: 18 }}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>{t("language_heading")}</Text>
        </View>

        <FlatList
          data={languages}
          keyExtractor={(item, index) => index + ""}
          numColumns={3}
          columnWrapperStyle={{
            justifyContent: 'space-between'
          }}
          contentContainerStyle={{
            marginHorizontal: 10
          }}
          renderItem={({ item, index }: any) =>
            <TouchableOpacity style={[styles.button, activeLanguage === item?.short_form && styles.activeButton]} onPress={() => _changeLanguage(item)}>
              <Text style={styles.buttonText}>{item.name}</Text>
            </TouchableOpacity>
          }
        />

        {/* <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={[styles.button, activeLanguage === 'en' && styles.activeButton]} onPress={() => _changeLanguage("en")}>
            <Text style={styles.buttonText}>English</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, activeLanguage === 'hi' && styles.activeButton]} onPress={() => _changeLanguage("hi")}>
            <Text style={styles.buttonText}>हिंदी</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, activeLanguage === 'bn' && styles.activeButton]} onPress={() => _changeLanguage("bn")}>
            <Text style={styles.buttonText}>বাংলা</Text>
          </TouchableOpacity>
        </View> */}

      </ImageBackground>
      <UpdateModal />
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
  button: {
    paddingVertical: 17,
    backgroundColor: "#1A1A1A",
    width: "30%",
    borderRadius: 30,
    // marginLeft: 15
  },
  activeButton: {
    borderColor: "#ff0000",
    borderWidth: 1
  },
  buttonText: {
    color: "#fff",
    textAlign: 'center'
  }
});

export default React.memo(LanguageScreen);