import { View, Text, StyleSheet, Image, TextInput, Keyboard, TouchableWithoutFeedback, TouchableOpacity, ImageBackground, ToastAndroid, ScrollView, Modal, Alert, Pressable } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import {Logo} from "../../../assets/icons/app-logo.svg";
// import Polygon from "../../../assets/icons/polygon-icon.svg";
import BackGroundImage from "../../../assets/images/background-image.png";
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from "../../components/Navigation/authScreenStack";
import { getCountry, userlogin } from '../../Util';
import { useDispatch } from 'react-redux';
import { setToken } from '../../features/userSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CountryCodeModal from '../../components/Modal/countryCodeModal';
import LoaderComponent from '../../components/Loader/loaderComponent';
import { SvgUri } from 'react-native-svg';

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
const preLoginScreen = (props: PropsType) => {
  const dispatch = useDispatch();
  const { navigation } = props;
  const [phoneNumber, setPhoneNumber] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [isFocused, setIsFocused] = useState('phoneNumber');
  const [modalVisible, setModalVisible] = useState(false);
  const [allCountryCode, setAllCountryCode] = useState([]);
  const [setectedCountryCode, setSetectedCountryCode] = useState('');
  const [setectedCountryImage, setSetectedCountryImage] = useState('');
  const [loader, setLoader] = useState(false);



  const handlePressOutside = () => {
    Keyboard.dismiss();
  };

  const onHandleNavigate = () => {

  }

  const onHandleForgotPassword = () => {
    navigation.navigate("ForgotPassword");
  }

  const onHandleLogin = async () => {
    navigation.navigate("LoginScreen");

  };

  const onHandleSignup = async () => {
    navigation.navigate("SignupScreen");
  };

  return (
    // <TouchableOpacity activeOpacity={1} onPress={handlePressOutside}>
    <View style={styles.mainContainer}>
      <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
        {/* {loader &&
            <LoaderComponent />
          } */}
              {/* <Logo width={140} height={140} /> */}
        <ScrollView style={{ paddingBottom: 60 }}>
          <View>
            <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: '25%' }}>
              {/* <SvgUri
                width={140} 
                height={140}
                uri={Logo}
              /> */}
              <Text style={{ color: '#FFFFFF', fontSize: 15 }}>Welcome back! Please Log In</Text>
            </View>



            <TouchableOpacity onPress={onHandleLogin} style={{
                marginTop: '15%', marginHorizontal: 22, height: 53, backgroundColor: '#FF0000',
                borderRadius: 30, alignItems: 'center', justifyContent: 'center'
              }}>
                <View>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>LOG IN</Text>
                </View>
              </TouchableOpacity>
            <Text style={{ marginTop: "5%", color: '#fff', fontSize: 18, textAlign: 'center' }}>Or</Text>

            <TouchableOpacity onPress={onHandleSignup} style={{
                marginTop: '5%', marginHorizontal: 22, height: 53, backgroundColor: '#000', borderColor: '#FF0000',
                borderWidth: 1,
                borderRadius: 30, alignItems: 'center', justifyContent: 'center'
              }}>
                <View>
                  <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>REGISTER</Text>
                </View>
              </TouchableOpacity>

          </View>
        </ ScrollView>
      </ImageBackground>
    </View>

    // </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: 'red',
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

export default React.memo(preLoginScreen);