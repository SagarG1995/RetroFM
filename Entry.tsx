import { View, Text, StyleSheet, Image, StatusBar, ToastAndroid, ImageBackground, } from 'react-native'
import React, { FC, useEffect, useRef, useState } from 'react'
// import Navigation from './src/components/Navigation/navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { setOnlyToken, setUser, logout, setToken } from './src/features/userSlice';
import { userlogin } from './src/Util';
import { deviceLogout } from './src/helpers/deviceLogout';
import FastImage from '@d11/react-native-fast-image';
import Navigation from './src/components/Navigation/navigation';
import LoaderComponent from './src/components/Loader';

const Entry: FC<{}> = ({ }) => {
  const [splashScreen, setSplashScreen] = useState(1);
  const [retroLogo, setRetroLogo] = useState(1);
  const dispatch = useDispatch();
  const store = useSelector((state: any) => state.netInfo)
  const _timer = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setTimeout(() => {
      setSplashScreen(2);
    }, 3700)
    setTimeout(() => {
      setRetroLogo(2);
    }, 3600)
  }, []);

  useEffect(() => {
    // console.log('store.isConnected ', store.isConnected);
    
    _timer.current = setTimeout(() => {
      TokenFetch()
    }, 1500);

    return () => {
      if (_timer.current) {
        clearTimeout(_timer.current);
      }
    }

  }, [store.isConnected])

  const TokenFetch = async () => {
    if (store.isConnected === false) {
      return
    }
    const result = await AsyncStorage.getItem('@token_value');

    if (result) {
      dispatch(setOnlyToken(result));
      // console.log('no');

      let body = {
        access_token: result
      };
      // console.log('body ====> ', body);

      try {
        const response: any = await userlogin(body);
        let resStatus = response?.data?.status ?? false;

        // console.log('Entry ===> ', JSON.stringify(response));

        if (response === undefined || response === null) {
          return
        }
        if (resStatus === false) {
          ToastAndroid.show('login failed for user token is expired!', ToastAndroid.LONG);
          // await AsyncStorage.removeItem('@token_value');
          deviceLogout()
          dispatch(logout());
        }
        if (resStatus === true) {
          await AsyncStorage.setItem('@token_value', response?.data?.details?.access_token);
          dispatch(setToken({ token: response?.data?.details?.access_token, user: response?.data?.details }));
        } else {
          // setLoader(false);
          ToastAndroid.show(response?.data?.message ?? "Oops!!!", ToastAndroid.SHORT);
        }
      } catch (error) {
        // console.log(error);
      }
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000", }}>
      {
        splashScreen == 1 ?
          (
            // <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
            <View style={{ flex: 1, backgroundColor: '#000', }}>              
              <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: '15%' }}>
                {retroLogo === 1 &&
                  <FastImage
                    source={require('./assets/images/animation-logo2.gif')}
                    style={{ width: '80%', height: '80%' }}
                    resizeMode='contain'
                  />
                }
              </View>
            </View>
            // </ImageBackground>
          )
          :
          (
            <Navigation />
            // <View style={{backgroundColor: '#fff', flex: 1}} />
          )
      }
    </View>
  )
}

const styles = StyleSheet.create({
  backgroundStyle: {
    backgroundColor: 'black',
    flex: 1,
    height: '100%'
  },
  image: {
    flex: 1,
    backgroundColor: '#000',
  },
  sectionContainer: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
  },
  sectionDescription: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '400',
  },
  highlight: {
    fontWeight: '700',
  },
});

export default React.memo(Entry);