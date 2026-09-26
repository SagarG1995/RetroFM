import { View, Text, StyleSheet, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ToastAndroid, ScrollView } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import Logo from "../../../assets/icons/app-logo.svg";
import BackGroundImage from "../../../assets/images/background-image.png";
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import { sendVerificationEmail, userlogin } from '../../Util';
import { useDispatch } from 'react-redux';

type PropsType = NativeStackScreenProps<AuthStackParamList, 'LoginScreen'>;
const ForgotPassword = (props: PropsType) => {
  const dispatch = useDispatch();
  const { navigation } = props;
  const [emailValue, setEmailValue] = useState('');
  const [isFocused, setIsFocused] = useState('emailValue');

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
    navigation.navigate("LoginScreen");
  }

  const onHandleForgotPassword = async () => {
    //console.log('login');

    if (emailValue !== '') {
      // setLoader(true);
      let body = {
        email: emailValue
      };

      const frmdata = new FormData();
      for (const [key, value] of Object.entries(body)) {
        frmdata.append(key, value);
      }
      try {
        const response: any = await sendVerificationEmail(frmdata);
        //console.log('my data', response?.data);
        let resStatus = response?.data?.status;

        if (resStatus === true) {
          // //console.log('forgotRes', response?.data);

          // setLoader(false);
          ToastAndroid.show(response.data.message, ToastAndroid.LONG);
          navigation.navigate('LoginScreen');

        } else {
          ToastAndroid.show(response.data.message, ToastAndroid.LONG);
        }
      } catch (error) {
        // setLoader(false);
        //console.log(error);
      }
    } else {
      ToastAndroid.show('Please enter your registered email id', ToastAndroid.LONG);
    }
  }



  return (
    <TouchableWithoutFeedback onPress={handlePressOutside}>
      <View style={styles.mainContainer}>
        <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
          <ScrollView style={{ paddingBottom: 60 }}>
            <View>
              <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: '25%' }}>
                <Logo width={140} height={140} />
                <Text style={{ color: '#FFFFFF', fontSize: 15 }}>Forgot Password</Text>
              </View>
              <View style={{ marginHorizontal: 22, paddingTop: 18, }}>
                <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>Eamil</Text></View>
                <View style={isFocused === 'emailValue' || emailValue !== '' ? styles.borderActiveColor : styles.borderctiveColor}>
                  <View style={{
                    backgroundColor: '#1A1A1A', flexDirection: 'row', borderRadius: 30, alignItems: 'center',
                  }}>
                    <View style={{ marginLeft: 11, flexDirection: 'row', alignItems: 'center' }}>

                      <TextInput
                        style={styles.input}
                        placeholderTextColor="#3C3C3C"
                        onChangeText={(text) => setEmailValue(text)}
                        value={emailValue}
                        onFocus={() => handleFocus('emailValue')}
                        onBlur={() => handleBlur('emailValue')}
                        placeholder="Enter your email"
                        keyboardType="default"
                      />
                    </View>

                  </View>
                </View>
              </View>

              <TouchableOpacity onPress={onHandleForgotPassword} style={{
                marginHorizontal: 22, marginTop: '15%', height: 53, backgroundColor: '#FF0000',
                borderRadius: 30, alignItems: 'center', justifyContent: 'center'
              }}>
                <View>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>SUBMIT</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={onHandleNavigate} style={{ marginTop: '20%', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
                <Text style={{ color: '#FF0000', fontSize: 14, fontWeight: '600' }}>Back to Sign In  </Text>
              </TouchableOpacity>

            </View>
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

export default React.memo(ForgotPassword);