import { View, Text, StyleSheet, Image, StatusBar, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ScrollView, ToastAndroid, Linking, Platform } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
// import Logo from "../../../assets/icons/app-logo.svg";
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import { getCountry, usereSignup, userlogin } from '../../Util';
import CountryCodeModal from '../../components/Modal/countryCodeModal';
import RNDateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import moment from 'moment';
import GenderModal from '../../components/GenderModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { setToken } from '../../features/userSlice';
import { clearFirstLoginAdsShowed } from '../../helpers/ads';
import { useDispatch } from 'react-redux';
import { getDeviceToken } from '../../helpers/notification';
import { logAppLogin } from '../../helpers/analyticsHelper';

type PropsType = NativeStackScreenProps<AuthStackParamList, 'SignupScreen'>;
const SignupScreen = (props: PropsType) => {
  const { navigation, route } = props;
  const code = route?.params?.code + ""
  const email = route?.params?.email + ""
  const number = route?.params?.phone + ""

  const dispatch = useDispatch();

  const [nameValue, setNameValue] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [cpasswordValue, setCpasswordValue] = useState('');
  const [dob, setDob] = useState('Choose');
  const [gender, setGender] = useState('Choose');
  const [isFocused, setIsFocused] = useState('nameValue');
  const [modalVisible, setModalVisible] = useState(false);
  const [allCountryCode, setAllCountryCode] = useState([]);
  const [setectedCountryCode, setSetectedCountryCode] = useState('');
  const [setectedCountryImage, setSetectedCountryImage] = useState('');
  const [openDOB, setOpenDOB] = useState(false)
  const [openGender, setOpenGender] = useState(false)
  const [loader, setLoader] = useState(false);

  const handleFocus = (value: string) => {
    setIsFocused(value);
  };

  const handleBlur = (value: string) => {
    setIsFocused(value);
  };

  const handlePressOutside = () => {
    Keyboard.dismiss();
  };

  const onHandleSignin = () => {
    navigation.navigate('LoginScreen');
  };

  const onHandleSignUp = async () => {
    //console.log(' Signup');

    let push_token = await AsyncStorage.getItem("@push_token")
    if (!push_token) {
      push_token = await getDeviceToken()
    }

    if (
      nameValue !== '' &&
        dob !== "Choose" &&
         gender !== "Choose"
    ) {

      //

      // if (passwordValue !== cpasswordValue) {
      //   ToastAndroid.show(
      //     'Password and confirm password not match',
      //     ToastAndroid.SHORT,
      //   );
      //   return;
      // }

      let body1 = {
        name: nameValue,
        email: code === '+91' ? emailValue : email,
        phone: code !== '+91' ? phoneNumber : number,
        country_code: code,
        password: "",
        device_type: Platform.OS === 'android' ? '1' : '2',
        device_token: push_token,
        gender: gender,
        dob: dob
      };
      console.log(body1);

       setLoader(true);
      const frmdata = new FormData();
      for (const [key, value] of Object.entries(body1)) {
        frmdata.append(key, value);
      }
      try {
        const response: any = await usereSignup(frmdata);
        let resStatus = response?.data?.status;
        // console.log('my data', response?.data);


        if (resStatus === true) {

          await AsyncStorage.setItem('@token_value', response?.data?.details?.access_token);

          await clearFirstLoginAdsShowed()

          dispatch(setToken({ token: response?.data?.details?.access_token, user: response?.data?.details }));
          logAppLogin()
          ToastAndroid.show(
            response?.data?.message,
            ToastAndroid.LONG,
          );

        } else {

          ToastAndroid.show(response?.data?.message, ToastAndroid.LONG);
        }
      } catch (error) {

      } finally {
        setLoader(false)
      }
    } else {
      ToastAndroid.show('All * mark field are required', ToastAndroid.LONG);

    }

  };

  useEffect(() => {

  }, [])

  const handleCountryCodeSelected = (code: string, image: string) => {
    setSetectedCountryCode(code);
    setSetectedCountryImage(image);

  };


  const onChangeDate = (event: DateTimePickerEvent, date: Date | undefined) => {
    const {
      type,
      nativeEvent: { timestamp, utcOffset },
    } = event;

    if (type === 'dismissed') {
      setOpenDOB(false)
    }
    if (type === "set") {
      setDob(moment(date).format("YYYY-MM-DD"))
      setOpenDOB(false)
    }

  }


  return (
    <TouchableWithoutFeedback onPress={handlePressOutside}>
      <View style={styles.mainContainer}>
        {/* <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}> */}
        <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
          <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: '15%' }}>
            <Image source={require("../../../assets/icons/app-logo.png")} width={140} height={140} />
            <Text style={{ color: '#FFFFFF', fontSize: 15 }}>Register Free!</Text>
          </View>
          <View style={{ marginHorizontal: 22, paddingTop: 40, }}>
            <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Name*</Text></View>
            <View style={isFocused === 'nameValue' || nameValue !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
              <View style={{
                backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
              }}>
                <View style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>

                  <TextInput
                    style={styles.input}
                    placeholderTextColor="#3C3C3C"
                    onChangeText={(text) => setNameValue(text)}
                    value={nameValue}
                    onFocus={() => handleFocus('nameValue')}
                    onBlur={() => handleBlur('nameValue')}
                    placeholder="Enter your name"
                    keyboardType="default"
                  />
                </View>

              </View>
            </View>
          </View>
          {/* <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
              <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Phone*</Text></View>
              <View style={isFocused === 'phoneNumber' || phoneNumber !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
                <View style={{
                  backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
                }}>
                <TouchableOpacity onPress={() => setModalVisible(true)} style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{}}>
                  <Image
                source={{ uri: setectedCountryImage  }}
                style={{ width: 28, height: 28, borderRadius: 8 }}
                  />
                  </View>
                  <View style={{ marginLeft: 6 }}>
                    <Text style={{ color: '#fff' }}>{setectedCountryCode}</Text>
                  </View>
                  <View  style={{ marginLeft: 6 }}>
                    <Polygon />
                  </View>
                </TouchableOpacity>
                  <View style={{ width: '100%', paddingLeft: 10 }}>
                    <TextInput
                      style={styles.input}
                      onChangeText={(text) => setPhoneNumber(text)}
                      value={phoneNumber}
                      onFocus={() => handleFocus('phoneNumber')}
                      onBlur={() => handleBlur('phoneNumber')}
                      placeholderTextColor="#3C3C3C"
                      placeholder="Enter your Phone"
                      keyboardType="number-pad"
                      maxLength={10}
                    />
                  </View>
                </View>
              </View>

            </View> */}
          <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
            <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>DOB*</Text></View>
            <View style={styles.borderctiveColor}>
              <View style={{
                backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
              }}>
                <TouchableOpacity style={[styles.input, { marginLeft: 11, flexDirection: 'row', alignItems: 'center' }]} onPress={() => setOpenDOB(true)}>
                  <Text style={{ color: dob !== "Choose" ? '#FFFFFF' : "#7E5D5D", fontSize: 15 }}>{dob}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
            <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Gender*</Text></View>
            <View style={styles.borderctiveColor}>
              <View style={{
                backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
              }}>
                <TouchableOpacity style={[styles.input, { marginLeft: 11, flexDirection: 'row', alignItems: 'center' }]} onPress={() => setOpenGender(true)}>
                  <Text style={{ color: gender !== "Choose" ? '#FFFFFF' : "#7E5D5D", fontSize: 15, textTransform: "capitalize" }}>{gender}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
            <View style={{ marginBottom: 14, }}>
              <Text style={{ color: '#FFFFFF', fontSize: 15 }}>
                {
                  code !== '+91' ? "Phone*" : "Email*"
                }
              </Text>
            </View>
            <View style={isFocused === 'emailValue' || emailValue !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
              <View style={{
                backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
              }}>
                <View style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>

                  <TextInput
                    style={styles.input}
                    placeholderTextColor="#3C3C3C"
                    onChangeText={(text) => (code !== '+91') ? setPhoneNumber(text) : setEmailValue(text)}
                    value={code !== '+91' ? phoneNumber : emailValue}
                    // onFocus={() => handleFocus('emailValue')}
                    // onBlur={() => handleBlur('emailValue')}
                    placeholder={code !== '+91' ? "Enter your phone number" : "Enter your email"}
                    keyboardType={code !== '+91' ? "phone-pad" : "email-address"}
                  />
                </View>

              </View>
            </View>
          </View>

          {/* <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
              <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Password*</Text></View>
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

            <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
              <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Confirm Password*</Text></View>
              <View style={isFocused === 'cpasswordValue' || cpasswordValue !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
                <View style={{
                  backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
                }}>
                  <View style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>

                    <TextInput
                      style={styles.input}
                      placeholderTextColor="#3C3C3C"
                      onChangeText={(text) => setCpasswordValue(text)}
                      value={cpasswordValue}
                      onFocus={() => handleFocus('cpasswordValue')}
                      onBlur={() => handleBlur('cpasswordValue')}
                      placeholder="Enter your confirm password"
                      keyboardType="default"
                      secureTextEntry
                    />
                  </View>

                </View>
              </View>
            </View> */}

          <TouchableOpacity onPress={onHandleSignUp} style={{
            marginHorizontal: 22, marginTop: 33, height: 53, backgroundColor: '#FF0000',
            borderRadius: 30, alignItems: 'center', justifyContent: 'center'
          }}>
            <View>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>REGISTER</Text>
            </View>
          </TouchableOpacity>

          {/* <View style={{ marginTop: '10%', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Already have an account?  </Text>
              <TouchableOpacity onPress={onHandleSignin}>
                <Text style={{ color: '#FF0000' }}>Log In</Text>
              </TouchableOpacity>
            </View> */}

          <CountryCodeModal
            visible={modalVisible}
            countryCodeList={allCountryCode}
            onClose={() => setModalVisible(false)}
            onCountryCodeSelected={handleCountryCodeSelected}
          />

          {
            openDOB &&
            <RNDateTimePicker
              value={new Date()}
              mode="date"
              maximumDate={new Date()}
              onChange={onChangeDate}
              minimumDate={new Date(1900, 0, 1)}
            />
          }
          {
            openGender &&
            <GenderModal
              onChooseGender={(gender: string) => {
                setGender(gender)
                setOpenGender(false)
              }}
              onCancel={() => setOpenGender(false)}
            />
          }
          {loader &&
            <LoaderComponent />
          }
        </ScrollView>
        {/* </ImageBackground> */}
      </View>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: 'black'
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

export default React.memo(SignupScreen);