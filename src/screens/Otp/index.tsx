import { View, Text, TouchableOpacity, ScrollView, ImageBackground, TextInput, StyleSheet, ToastAndroid, Platform, Alert, Image } from 'react-native'
import React, { useEffect, useState } from 'react'
import auth from '@react-native-firebase/auth';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../components/Navigation/authScreenStack';
import LoaderComponent from '../../components/Loader/loaderComponent';
import BackGroundImage from "../../../assets/images/background-image.png";
import { checkUserRegistered, sendcustomOtp, userlogin } from '../../Util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearFirstLoginAdsShowed } from '../../helpers/ads';
import { useDispatch, useSelector } from 'react-redux';
import { setLoginOtp, setToken } from '../../features/userSlice';
import { getDeviceToken } from '../../helpers/notification';
import { logAppLogin } from '../../helpers/analyticsHelper';
import { useTranslation } from 'react-i18next';
import { store } from '../../store';
import DeviceInfo from 'react-native-device-info';

// const TEST_NUMBER = "9163029201"
const TEST_NUMBER2 = "8910194397"

type PropsType = NativeStackScreenProps<AuthStackParamList, 'OtpScreen'>;

const OtpScreen = (props: PropsType) => {
  const { navigation, route } = props;
  const dispatch = useDispatch();
  const { t } = useTranslation()
  const loginOtp = useSelector((state: any) => state?.userauth.loginOtp)

  const number = route?.params?.phonenumber + ""
  const email = route?.params?.email + ""
  const code = route?.params?.code + ""
  const short_name = route?.params?.short_name + ""

  const [confirm, setConfirm] = useState<any>(null);
  const [otp, setotp] = useState('');
  const [loader, setLoader] = useState(false);
  const [showReSend, setShowReSend] = useState(false)
  const [userExists, setUserExists] = useState(false)
  const [correctOtp, setCorrectOtp] = useState('')

  const sendFirebaseOTP = async () => {
    // navigation.navigate("SignupScreen", { phone: number, code: code });
    // return
    setLoader(true)
    try {
      const confirmation = await auth().signInWithPhoneNumber(code + number, true);
      setConfirm(confirmation);
      // alert("otp sent ===> "+ confirmation)
    } catch (error) {
      console.log('send OTP err => ', error);
      // Alert.alert("send OTP err ===> " + error)
      _sendCustomOtp()
    } finally {
      setLoader(false)
    }
  }

  useEffect(() => {
    setotp('')
    if (typeof loginOtp === 'number') {
      setTimeout(() => {
        _handleTextChange(loginOtp + "");
      }, 100);
      // console.log('loginOtp redux =>> ', typeof loginOtp);
    }
  }, [loginOtp])

  // useEffect(() => {
  //   if(number !== TEST_NUMBER && number !== TEST_NUMBER2){
  //     sendOTP()
  //   }
  // }, [])

  useEffect(() => {
    checkUserExists()
  }, [])

  const verifyOTP = async () => {
   
    if (!otp) {
      ToastAndroid.show("Please enter OTP", ToastAndroid.SHORT);
      return;
    }
    // console.log(userExists, otp, correctOtp);
    
    if (userExists) {
      // console.log(+otp === +correctOtp);
      
      if (+otp === +correctOtp) {
        store.dispatch(setLoginOtp(""))
        onHandleLogin()
      }
      return
    }
    console.log(12);
    setLoader(true)

    if (number !== TEST_NUMBER2) {

      // if (confirm) {
      //   try {
      //     const res = await confirm.confirm(otp);
      //     if (res) {
      //       store.dispatch(setLoginOtp(""))
      //       ToastAndroid.show("OTP verified!", ToastAndroid.SHORT);
      //       navigation.navigate("SignupScreen", { phone: number, code: code });
      //     }
      //   } catch (error: any) {
      //     setShowReSend(true)
      //     if (error.code === "auth/invalid-verification-code") {
      //       Alert.alert("Invalid OTP.\nPlease check and enter the correct verification code again.")
      //     }
      //     else if (error.code === "auth/session-expired") {
      //       Alert.alert("The sms code has expired. Please re-send the verification code to try again.")
      //     }
      //     else {
      //       Alert.alert("Enter valid otp.")
      //     }
      //   }
      // } 
      if (+otp === +correctOtp) {
        store.dispatch(setLoginOtp(""))
        ToastAndroid.show('OTP verified!', ToastAndroid.SHORT);
        navigation.navigate("SignupScreen", { phone: number, code: code, email: email });
      }else{
        ToastAndroid.show('Invalid OTP!', ToastAndroid.SHORT);
      }
    }
    else {
      onHandleLogin()
    }
    setLoader(false)
  }

  const checkUserExists = async () => {
    let body = {}
    if (code === '+91') {
      body = {
        country_code: code,
        phone: number,
        country_short_name: short_name,
      };
    } else {
      body = {
        country_code: code,
        email: email,
        country_short_name: short_name,
      };
    }

    console.log('checkUserExists', body);

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    const response: any = await checkUserRegistered(frmdata);
    console.log('checkUserRegistered ==> ',response?.data);

    if (response?.data?.eligable_for_signup) {
      setUserExists(false)
      if (number !== TEST_NUMBER2) {
        // sendFirebaseOTP()
      }
      // _sendCustomOtp()
      navigation.navigate("SignupScreen", { email: email, phone: number, code: code });
    } else if (response?.data?.eligable_for_signup === false) {
      // onHandleLogin()
      setUserExists(true)
      _sendCustomOtp()
    } else if (response?.data?.eligable_for_signup === '') {
      Alert.alert("Oops!", response?.data?.message, [
        {
          text: 'Go Back',
          onPress: () => navigation.goBack(),
          style: 'cancel',
        }
      ])
    }
  }

  const onHandleLogin = async () => {
    let push_token = await AsyncStorage.getItem("@push_token")
    if (!push_token) {
      push_token = await getDeviceToken()
    }


      setLoader(true);
      let body1 = {
        country_code: short_name,
        email: code !== '+91' ? email : '',
        phone: code === '+91' ? number : '',
        device_token: push_token,
        device_type: Platform.OS === 'android' ? '1' : '2',
        // device_version: DeviceInfo.getVersion(),
        // model: DeviceInfo.getBrand()+"-"+DeviceInfo.getModel()+"-"+DeviceInfo.getSystemVersion(),
        password: ""
      };

      console.log('login body => ', body1);


      const frmdata = new FormData();
      for (const [key, value] of Object.entries(body1)) {
        frmdata.append(key, value);
      }
      try {
        const response: any = await userlogin(frmdata);
        console.log('my data', response?.data);

        let resStatus = response?.data?.status;
        if (resStatus === true) {

          await AsyncStorage.setItem('@token_value', response?.data?.details?.access_token);
          // await AsyncStorage.setItem('@user_value', response?.data?.details );
          await clearFirstLoginAdsShowed()
          dispatch(setToken({ token: response?.data?.details?.access_token, user: response?.data?.details }));
          // setLoader(false);
          logAppLogin()
          ToastAndroid.show(
            t("otp_toast1"),
            ToastAndroid.LONG,
          );

        } else {
          setLoader(false);
          ToastAndroid.show(response.data.message, ToastAndroid.LONG);
        }
      } catch (error) {
      } finally {
        setLoader(false);
      }
  }

  const _sendCustomOtp = async () => {
    // 'generate-custom-otp'
    let push_token = await AsyncStorage.getItem("@push_token")
    if (!push_token) {
      push_token = await getDeviceToken()
    }
    
    const param = {
      device_token: push_token,
      phone: code === '+91' ? number : '',
      email:code !== '+91'? email : ''
    }
    // console.log(param);

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(param)) {
      frmdata.append(key, value);
    }
    const response: any = await sendcustomOtp(frmdata);
    if (response.data?.status) {
      console.log('response sendcustomOtp => ', response);
      setCorrectOtp(response?.data?.otp)
    }
  }

  const _handleTextChange = (e: string) => {
    setotp(e)
  }

  return (
    <View style={styles.mainContainer}>
      {/* <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}> */}
      {loader &&
        <LoaderComponent />
      }
      <ScrollView style={{ paddingBottom: 60 }}>
        <View>
          <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: '25%' }}>
            <Image source={require("../../../assets/icons/app-logo.png")} style={{ width: 140, height: 140 }} />
            <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' }}>{t("heading_otp")}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 16, marginTop: 20, textAlign: 'center', width: '60%', lineHeight: 25, letterSpacing: 0.5 }}>{t("subheading_otp")} 
              {
                code === '+91'? `+91 ${number}` : email
              }
            </Text>
          </View>
          <View style={{ marginHorizontal: 22, paddingTop: 40, }}>
            <TextInput
              style={styles.input}
              onChangeText={_handleTextChange}
              value={otp}
              placeholderTextColor="#3C3C3C"
              placeholder={t("otp_field1")}
              keyboardType="number-pad"
              maxLength={6}
              textAlign={'center'}
              multiline={true}
            />
            {
              showReSend &&
              <TouchableOpacity style={styles.resendOtpBtn} onPress={sendFirebaseOTP}>
                <Text style={styles.resendotp}>{t("resend_otp")}</Text>
              </TouchableOpacity>
            }
          </View>
          <TouchableOpacity onPress={verifyOTP} style={{
            marginHorizontal: 22, height: 53, backgroundColor: '#FF0000',
            borderRadius: 30, alignItems: 'center', justifyContent: 'center',
            marginTop: 15
          }}>
            <View>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{t("otp_button")}</Text>
            </View>
          </TouchableOpacity>
        </View>

      </ScrollView>
      {/* </ImageBackground> */}
    </View>
  )
}

export default OtpScreen


const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#000',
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
    height: 53,
    borderWidth: 1,
    borderColor: '#57575745',
    borderRadius: 30,
    backgroundColor: '#1A1A1A',
    // textAlign: 'center'
  },
  resendOtpBtn: {
    paddingVertical: 5,
    marginTop: 15,
  },
  resendotp: {
    textAlign: 'center',
    color: 'white',
    fontSize: 12
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 30,
    textTransform: "capitalize"
  }
});