import { View, Text, StyleSheet, Image, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ToastAndroid, ScrollView, Modal, Alert, Platform } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import Logo from "../../../assets/icons/app-logo.svg";
import Polygon from "../../../assets/icons/polygon-icon.svg";
import BackGroundImage from "../../../assets/images/background-image.png";
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import { getCountry, userlogin } from '../../Util';
import { useDispatch } from 'react-redux';
import { setToken } from '../../features/userSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CountryCodeModal from '../../components/Modal/countryCodeModal';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { clearFirstLoginAdsShowed } from '../../helpers/ads';
import { getDeviceToken } from '../../helpers/notification';



interface UserDetails {
  details: {
    country_code: string | undefined;
    dob: string;
    gender: string;
    id: string;
    image: string;
    image_thumb: string;
    name: string;
    phone: string;
    profile_complete: number;
  };
  message: string;
  status: boolean;
}

type PropsType = NativeStackScreenProps<AuthStackParamList, 'SignupScreen'>;
const LoginScreen = (props: PropsType) => {
  const dispatch = useDispatch();
  const { navigation } = props;
  const [phoneNumber, setPhoneNumber] = useState('8910194397'); //  8910194397
  const [passwordValue, setPasswordValue] = useState('123456');//h6&b&%$U@
  const [isFocused, setIsFocused] = useState('phoneNumber');
  const [modalVisible, setModalVisible] = useState(false);
  const [allCountryCode, setAllCountryCode] = useState([]);
  const [setectedCountryCode, setSetectedCountryCode] = useState('');
  const [setectedCountryImage, setSetectedCountryImage] = useState('');
  const [loader, setLoader] = useState(true);


  const handleFocus = (value: string) => {
    setIsFocused(value);
  };

  const handleBlur = (value: string) => {
    setIsFocused(value);
  };

  const handlePressOutside = () => {
    Keyboard.dismiss();
  };

  const onHandleNavigate = () => {
    navigation.navigate("SignupScreen");
  }

  const onHandleForgotPassword = () => {
    navigation.navigate("ForgotPassword");
  }



  const onHandleLogin = async () => {

    const push_token = await AsyncStorage.getItem("@push_token")

    if(!push_token){
      getDeviceToken()

      // Alert.alert("Restart", "There is something wrong./nPlease restart the app",[
      //   {
      //     text: "Restart",
      //     onPress: () => RNRestart.restart()
      //   }
      // ])

      // return
    }

    if (phoneNumber !== '' && passwordValue !== '') {
      setLoader(true);
      let body1 = {
        country_code: setectedCountryCode,
        phone: phoneNumber,
        device_type: Platform.OS === 'android' ? '1' : '2',
        device_token: push_token,
        password: passwordValue
      };

      console.log(body1);

     
      const frmdata = new FormData();
      for (const [key, value] of Object.entries(body1)) {
        frmdata.append(key, value);
      }
      try {
        const response: any = await userlogin(frmdata);
        // console.log('my data', response?.data?.details);
        let resStatus = response?.data?.status;
        console.log('login-------------------->', JSON.stringify(response?.data));
        console.log('loginToken-------------------->', response?.data?.details?.access_token);

        if (resStatus === true) {
          
          await AsyncStorage.setItem('@token_value', response?.data?.details?.access_token);
          
         
          await clearFirstLoginAdsShowed()
          
          
          dispatch(setToken({ token: response?.data?.details?.access_token, user: response?.data?.details }));
         
          setLoader(false);
          ToastAndroid.show(
            'Login Successfully',
            ToastAndroid.LONG,
          );
        } else {
          setLoader(false);
          // //console.log(response.data.message);
          // toastMessageFunction(response.data.message);
          ToastAndroid.show(response.data.message, ToastAndroid.LONG);
        }
      } catch (error) {
        setLoader(false);
        //console.log(error);
      } finally{
        setLoader(false);
      }
    } else {
      if (phoneNumber == '' && passwordValue == '') {
        // //console.log('Please enter your registered phone number and password');
        ToastAndroid.show(
          'Please enter your registered phone number and password',
          ToastAndroid.SHORT,
        );
      } else if (phoneNumber == '') {
        // //console.log('Please enter your registered phone number');
        ToastAndroid.show(
          'Please enter your registered phone number',
          ToastAndroid.SHORT,
        );
      } else if (passwordValue == '') {
        ToastAndroid.show('Please enter your password', ToastAndroid.SHORT);
      }
    }

  };

  useEffect(() => {
    codeListApi();
  }, [])

  const handleCountryCodeSelected = (code: string, image: string) => {
    setSetectedCountryCode(code);
    setSetectedCountryImage(image);
  };

  const codeListApi = async () => {
    let body = {
    };

    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }

    try {
      const response: any = await getCountry(frmdata);

      // //console.log('countryCode', response?.data);
      const resStatus = response?.data?.status;

      if (resStatus === true) {
        setAllCountryCode(response?.data?.details)
        setSetectedCountryCode(response?.data?.details[1].code);
        setSetectedCountryImage(response?.data?.details[1].image);

        // setCategoryValue(response?.data?.details);

        // setLibraryDetails(response?.data?.details);
        // setSubCategoryValue(response?.data?.details);
        setLoader(false);
        // ToastAndroid.show(
        //   response?.data?.message,
        //   ToastAndroid.SHORT,
        // );
      } else {
        setLoader(false);
        // //console.log(response.data.message);
        // toastMessageFunction(response.data.message);
        // setLibraryDetails([]);
        // ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
      setLoader(false);
      //console.log(error);
    }
  }


  return (
    <TouchableWithoutFeedback onPress={handlePressOutside}>
      <View style={styles.mainContainer}>
        <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
          {loader &&
            <LoaderComponent />
          }
          <ScrollView style={{ paddingBottom: 60 }}>
            <View>
              <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: '25%' }}>
                <Logo width={140} height={140} />
                <Text style={{ color: '#FFFFFF', fontSize: 15 }}>Welcome back! Please Sign In</Text>
              </View>
              <View style={{ marginHorizontal: 22, paddingTop: 40, }}>
                <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Phone Or Email</Text></View>
                <View style={isFocused === 'phoneNumber' || phoneNumber !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
                  <View style={{
                    backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
                  }}>
                    {/* <TouchableOpacity onPress={() => setModalVisible(true)} style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>
                      <View style={{}}>
                        {
                          setectedCountryImage &&
                          <Image
                            source={{ uri: setectedCountryImage }}
                            style={{ width: 28, height: 28, borderRadius: 8 }}
                          />
                        }

                      </View>
                      <View style={{ marginLeft: 6 }}>
                        <Text style={{ color: '#fff' }}>{setectedCountryCode}</Text>
                      </View>
                      <View style={{ marginLeft: 6 }}>
                        <Polygon />
                      </View>
                    </TouchableOpacity> */}
                    <View style={{ width: '100%', paddingLeft: 10 }}>
                      <TextInput
                        style={styles.input}
                        onChangeText={(text) => setPhoneNumber(text)}
                        value={phoneNumber}
                        onFocus={() => handleFocus('phoneNumber')}
                        onBlur={() => handleBlur('phoneNumber')}
                        placeholderTextColor="#3C3C3C"
                        placeholder="Enter your Phone or Email"
                        // keyboardType="number-pad"
                        // maxLength={10}
                      />
                    </View>
                  </View>
                </View>

              </View>

              <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
                <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Password</Text></View>
                <View style={isFocused === 'passwordValue' || passwordValue !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
                  <View style={{
                    backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
                  }}>
                    <View style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>

                      <TextInput
                        style={styles.input}
                        placeholderTextColor="#3C3C3C"
                        onChangeText={(text) => setPasswordValue(text)}
                        value={passwordValue}
                        onFocus={() => handleFocus('passwordValue')}
                        onBlur={() => handleBlur('passwordValue')}
                        placeholder="Enter your password"
                        keyboardType="default"
                        secureTextEntry
                      />
                    </View>

                  </View>
                </View>
              </View>

              <TouchableOpacity onPress={onHandleForgotPassword} style={{ marginHorizontal: 22, paddingVertical: 18, }}>
                <Text style={{ color: '#706F6F', alignSelf: 'flex-end', fontWeight: '400' }}>Forgot Passsword ?</Text>
              </TouchableOpacity>


              <TouchableOpacity onPress={onHandleLogin} style={{
                marginHorizontal: 22, height: 53, backgroundColor: '#FF0000',
                borderRadius: 30, alignItems: 'center', justifyContent: 'center'
              }}>
                <View>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>LOG IN</Text>
                </View>
              </TouchableOpacity>

              <View style={{ marginTop: '20%', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Don’t have an account?  </Text>
                <TouchableOpacity onPress={onHandleNavigate}>
                  <Text style={{ color: '#FF0000' }}>Register</Text>
                </TouchableOpacity>

              </View>

            </View>
            <CountryCodeModal
              visible={modalVisible}
              countryCodeList={allCountryCode}
              onClose={() => setModalVisible(false)}
              onCountryCodeSelected={handleCountryCodeSelected}
            />
          </ ScrollView>
        </ImageBackground>
      </View>

    </TouchableWithoutFeedback>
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

export default React.memo(LoginScreen);