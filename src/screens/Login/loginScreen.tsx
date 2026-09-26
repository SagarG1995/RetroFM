import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ToastAndroid,
  Platform,
  KeyboardAvoidingView
} from 'react-native'
import React, { useCallback, useState } from 'react'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { useDispatch } from 'react-redux'
import AsyncStorage from '@react-native-async-storage/async-storage'
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import { useTranslation } from 'react-i18next'
import { useFocusEffect } from '@react-navigation/native'

import CountryCodeModal from '../../components/Modal/countryCodeModal'
import LoaderComponent from '../../components/Loader/loaderComponent'

import { getCountry } from '../../Util'
import { setLoginOtp } from '../../features/userSlice'
import { getDeviceToken } from '../../helpers/notification'
import RNRestart from 'react-native-restart-newarch'
import { store } from '../../store'

type PropsType = NativeStackScreenProps<any>

const LoginScreen = ({ navigation }: PropsType) => {

  const dispatch = useDispatch()
  const { t } = useTranslation()

  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [loader, setLoader] = useState(false)

  const [allCountryCode, setAllCountryCode] = useState<any[]>([])
  const [setectedCountryCode, setSetectedCountryCode] = useState('')
  const [setectedCountryImage, setSetectedCountryImage] = useState('')
  const [setectedCountryName, setSetectedCountryName] = useState('')
  const [selectedCountryShortName, setSelectedCountryShortname] = useState('')
  const [modalVisible, setModalVisible] = useState(false)

  useFocusEffect(
    useCallback(() => {
      codeListApi()
    }, [])
  )

  const codeListApi = async () => {
    try {

      setLoader(true)

      const frmdata = new FormData()

      const response: any = await getCountry(frmdata)

      if (response?.data?.status) {
        setAllCountryCode(response?.data?.details)
      }

      setLoader(false)

    } catch (error) {
      setLoader(false)
      console.log(error)
    }
  }

  const onHandleLogin = async () => {

    let push_token: any = await AsyncStorage.getItem("@push_token")

    if (!push_token) {
      push_token = await getDeviceToken()
    }

    if (!push_token) {
      Alert.alert("Restart", "Something went wrong.\nPlease restart the app", [
        { text: "Restart", onPress: () => RNRestart.restart() }
      ])
      return
    }

    if (!setectedCountryCode) {
      ToastAndroid.show("Please select country code", ToastAndroid.SHORT)
      return
    }

    if (!phoneNumber && setectedCountryCode === '+91') {
      ToastAndroid.show("Enter phone number", ToastAndroid.SHORT)
      return
    }

    store.dispatch(setLoginOtp(""))

    navigation.navigate("OtpScreen", {
      email: email,
      phonenumber: phoneNumber,
      code: setectedCountryCode,
      short_name: selectedCountryShortName,
      device_token: push_token
    })
  }

  const handleCountryCodeSelected = (
    code: string,
    image: string,
    name: string,
    short_name: string
  ) => {
    setSetectedCountryCode(code)
    setSetectedCountryImage(image)
    setSetectedCountryName(name)
    setSelectedCountryShortname(short_name)
    setModalVisible(false)
  }

  return (

    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#000' }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >

        {loader && <LoaderComponent />}

        <Image
          source={require("../../../assets/icons/app-logo.png")}
          style={styles.logo}
        />

        <Text style={styles.heading}>{t("heading_login")}</Text>

        {/* COUNTRY CODE */}

        <Text style={styles.label}>{t("login_field2")}</Text>

        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.countrySelector}
        >

          {setectedCountryCode ? (
            <View style={styles.countryRow}>
              <Text style={styles.flag}>{setectedCountryImage}</Text>
              <Text style={styles.countryText}>
                ({setectedCountryCode}) {setectedCountryName}
              </Text>
            </View>
          ) : (
            <Text style={styles.selectText}>Select Country Code</Text>
          )}
          <Image source={require("../../../assets/icons/polygon-icon.png")} resizeMode='contain' style={{ width: 15, height: 15 }} />
        </TouchableOpacity>

        {/* INPUT */}

        {setectedCountryCode !== '' && (

          <>
            <Text style={styles.label}>
              {setectedCountryCode === '+91'
                ? t("login_field1")
                : "Email"}
            </Text>

            <View style={styles.inputBox}>

              <TextInput
                style={styles.input}
                value={setectedCountryCode === '+91' ? phoneNumber : email}
                onChangeText={(text) =>
                  setectedCountryCode === '+91'
                    ? setPhoneNumber(text)
                    : setEmail(text)
                }
                placeholder={
                  setectedCountryCode === '+91'
                    ? t("login_field1")
                    : t("login_field3")
                }
                placeholderTextColor="#777"
                keyboardType={
                  setectedCountryCode === '+91'
                    ? "phone-pad"
                    : "email-address"
                }
                maxLength={setectedCountryCode === '+91' ? 10 : undefined}
              />

            </View>

            {
              setectedCountryCode === '+91' &&
              <View style={styles.warningRow}>
                <FontAwesome name="warning" size={18} color="yellow" />
                <Text style={styles.warningText}>{t('login_label')}</Text>
              </View>
            }
          </>
        )}

        {/* LOGIN BUTTON */}

        <TouchableOpacity
          onPress={onHandleLogin}
          style={styles.loginButton}
        >
          <Text style={styles.loginText}>{t("login_button")}</Text>
        </TouchableOpacity>

      </ScrollView>

      <CountryCodeModal
        visible={modalVisible}
        countryCodeList={allCountryCode}
        onClose={() => setModalVisible(false)}
        onCountryCodeSelected={handleCountryCodeSelected}
      />

    </KeyboardAvoidingView>
  )
}

export default React.memo(LoginScreen)

const styles = StyleSheet.create({

  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25
  },

  logo: {
    width: 140,
    height: 140,
    marginBottom: 10
  },

  heading: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 40
  },

  label: {
    color: '#fff',
    marginBottom: 10,
    fontSize: 15
  },

  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: 55,
    borderWidth: 1,
    borderColor: 'red',
    borderRadius: 30,
    paddingHorizontal: 15,
    marginBottom: 30
  },

  countryRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },

  flag: {
    fontSize: 18,
    marginRight: 10
  },

  countryText: {
    color: '#fff'
  },

  selectText: {
    color: 'red'
  },

  inputBox: {
    width: '100%',
    height: 55,
    borderRadius: 30,
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 15,
    justifyContent: 'center'
  },

  input: {
    color: '#fff',
    fontSize: 16
  },

  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15
  },

  warningText: {
    color: 'red',
    marginLeft: 10,
    flex: 1
  },

  loginButton: {
    marginTop: 35,
    width: '100%',
    height: 55,
    backgroundColor: '#FF0000',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center'
  },

  loginText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600'
  }

})