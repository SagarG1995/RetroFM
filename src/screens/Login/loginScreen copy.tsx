import { View, Text, StyleSheet, Image, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ToastAndroid, ScrollView, Modal, Alert, Platform } from 'react-native'
import React, { FC, useCallback, useEffect, useState } from 'react'
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import { getCountry, userlogin } from '../../Util';
import { useDispatch } from 'react-redux';
import { setLoginOtp, setToken } from '../../features/userSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CountryCodeModal from '../../components/Modal/countryCodeModal';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { clearFirstLoginAdsShowed } from '../../helpers/ads';
import auth from '@react-native-firebase/auth';
import { getDeviceToken } from '../../helpers/notification';
import RNRestart from 'react-native-restart-newarch';
import FontAwesome from 'react-native-vector-icons/FontAwesome'
import { useTranslation } from 'react-i18next';
import { store } from '../../store';
import { useFocusEffect } from '@react-navigation/native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';


type PropsType = NativeStackScreenProps<any>;
const LoginScreen = (props: PropsType) => {
  const dispatch = useDispatch();
  const { navigation } = props;
  const [phoneNumber, setPhoneNumber] = useState(''); //  8910194397, 7987704646
  const [isFocused, setIsFocused] = useState('phoneNumber');
  const [loader, setLoader] = useState(false);
  const [email, setEmail] = useState<any>(null);
  const [allCountryCode, setAllCountryCode] = useState([]);
  const [setectedCountryCode, setSetectedCountryCode] = useState('');
  const [setectedCountryImage, setSetectedCountryImage] = useState('');
  const [setectedCountryName, setSetectedCountryName] = useState('');
  const [selectedCountryShortName, setSelectedCountryShortname] = useState('')
  const [modalVisible, setModalVisible] = useState(false);

  const { t } = useTranslation()

  const handleFocus = (value: string) => {
    setIsFocused(value);
  };

  const handleBlur = (value: string) => {
    setIsFocused(value);
  };

  const handlePressOutside = () => {
    Keyboard.dismiss();
  };

  useEffect(() => {
    // auth().settings.appVerificationDisabledForTesting = true
    auth().settings.forceRecaptchaFlowForTesting = true
  }, [])

  useFocusEffect(
    useCallback(() => {
      codeListApi();
    }, [])
  );

  const codeListApi = async () => {
    let body = {
    };
    setLoader(true)
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }

    try {
      const response: any = await getCountry(frmdata);

      const resStatus = response?.data?.status;
      if (resStatus === true) {
        setAllCountryCode(response?.data?.details)
        // setSetectedCountryCode(response?.data?.details[1].code);
        // setSetectedCountryImage(response?.data?.details[1].image);
        setLoader(false);
      } else {
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
      console.log(error);
    }
  }

  const onHandleLogin = async () => {

    let push_token = await AsyncStorage.getItem("@push_token")

    if (push_token === null || push_token === undefined || push_token === "") {
      push_token = await getDeviceToken()
    }
    if (!push_token) {
      Alert.alert("Restart", "There is something wrong./nPlease restart the app", [
        {
          text: "Restart",
          onPress: () => RNRestart.restart()
        }
      ])
      return
    }

    if (!setectedCountryCode) {
      ToastAndroid.show(
        'Please select country code',
        ToastAndroid.SHORT,
      );
      return
    }

    if (phoneNumber == '') {

      ToastAndroid.show(
        'Please enter your registered phone number',
        ToastAndroid.SHORT,
      );
      return
    }
    store.dispatch(setLoginOtp(""))
    return

    setTimeout(() => {
      navigation.navigate("OtpScreen", { phonenumber: phoneNumber, code: setectedCountryCode, short_name: selectedCountryShortName, device_token: push_token })
    }, 100);

  };

  const handleCountryCodeSelected = (code: string, image: string, name: string, short_name: string) => {
    setSetectedCountryCode(code);
    setSetectedCountryImage(image);
    setSetectedCountryName(name)
    setSelectedCountryShortname(short_name)
  };


  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={'padding'}
    >
      <KeyboardAwareScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ flex: 1, backgroundColor: '#000' }} keyboardShouldPersistTaps='handled'>

        <View style={styles.mainContainer}>
          <View style={styles.image}>
            {loader &&
              <LoaderComponent />
            }
            <View >
              <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: '25%' }}>
                <Image source={require("../../../assets/icons/app-logo.png")} style={{ width: 140, height: 140 }} />
                <Text style={{ color: '#FFFFFF', fontSize: 15 }}>{t("heading_login")}</Text>
              </View>
              <View style={{ marginHorizontal: 22, paddingTop: 40, }}>
                <View style={{ marginBottom: 14, alignSelf: 'center' }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>{t("login_field2")}</Text></View>
                <TouchableOpacity onPress={() => setModalVisible(true)} style={{ height: 53, flexDirection: 'row', alignItems: 'center', borderColor: 'red', width: '80%', alignSelf: 'center', borderWidth: 1.2, borderRadius: 100, paddingHorizontal: 15, justifyContent: 'space-between' }}>
                  {
                    setectedCountryCode ?
                      <>
                        <View style={{}}>
                          {
                            setectedCountryImage &&
                            <Text style={{ borderRadius: 10, fontSize: 16 }}>{setectedCountryImage}</Text>
                          }
                        </View>
                        <View style={{ marginLeft: 6 }}>
                          <Text style={{ color: '#fff' }} numberOfLines={1}>({setectedCountryCode})  {setectedCountryName}</Text>
                        </View>
                      </>
                      :
                      <Text style={{ fontSize: 14, textAlign: 'center', alignSelf: 'center', color: 'red' }}>Select Country Code</Text>
                  }
                  <View style={{ marginLeft: 6 }}>
                    <Image source={require("../../../assets/icons/polygon-icon.png")} resizeMode='contain' style={{ width: 15, height: 15 }} />
                  </View>
                </TouchableOpacity>

                {
                  setectedCountryCode !== '' &&
                  <>
                    <View style={{ marginBottom: 14, marginTop: 30, alignSelf: 'center' }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 15 }}>
                        {
                          setectedCountryCode === '+91' ?
                            t("login_field1")
                            :
                            `Email`
                        }
                      </Text></View>
                    <View style={isFocused === 'phoneNumber' || phoneNumber !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
                      <View style={{
                        backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
                      }}>

                        <View style={{ width: '100%', paddingLeft: 10 }}>
                          <TextInput
                            style={styles.input}
                            onChangeText={(text) => setectedCountryCode === '+91' ? setPhoneNumber(text) : setEmail(text)}
                            value={setectedCountryCode === '+91' ? phoneNumber : email}
                            maxLength={10}
                            // onFocus={() => handleFocus('phoneNumber')}
                            // onBlur={() => handleBlur('phoneNumber')}
                            placeholderTextColor="#3C3C3C"
                            placeholder={setectedCountryCode === '+91' ? t("login_field1") : t("login_field3")}
                            keyboardType={setectedCountryCode === '+91' ? 'phone-pad' : 'email-address'}
                          // maxLength={10}
                          />
                        </View>
                      </View>
                    </View>
                  </>
                }

              </View>

              {
                setectedCountryCode !== '' &&
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                  <FontAwesome name='warning' size={18} color={'yellow'} />
                  <Text style={{ fontSize: 14, textAlign: 'center', marginTop: 15, width: '80%', alignSelf: 'center', color: 'red' }} >{t('login_label')}</Text>
                </View>
              }

              <TouchableOpacity onPress={onHandleLogin} style={{
                marginHorizontal: 22, height: 53, backgroundColor: '#FF0000',
                borderRadius: 30, alignItems: 'center', justifyContent: 'center',
                marginTop: 30
              }}>
                <View>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{t("login_button")}</Text>
                </View>
              </TouchableOpacity>


            </View>

          </View>
          <CountryCodeModal
            visible={modalVisible}
            countryCodeList={allCountryCode}
            onClose={() => setModalVisible(false)}
            onCountryCodeSelected={handleCountryCodeSelected}
          />
        </View>


      </KeyboardAwareScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  image: {
    flex: 1,
    backgroundColor: '#000',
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

export default React.memo(LoginScreen);