import { View, Text, ToastAndroid } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import FastImage from '@d11/react-native-fast-image'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { deviceLogout } from '../helpers/deviceLogout'
import { logout, setOnlyToken, setToken } from '../features/userSlice'
import { userlogin } from '../Util'
import { useDispatch, useSelector } from 'react-redux'
import Navigation from '../components/Navigation/navigation'

const Splash = () => {

    const dispatch = useDispatch();
    const [showLogo, setShowLogo] = useState(true)
    const [loader, setLoader] = useState(true)
    const store = useSelector((state: any) => state.netInfo)
    const _timer = useRef<NodeJS.Timeout | null>(null)

    console.log(store);
    

    useEffect(() => {
        console.log('store.isConnected ',store);
        
        if (store.isConnected) {
            _timer.current = setTimeout(() => {
                setShowLogo(false)
                console.log("store ==> ", store);
                TokenFetch()
            }, 3600);
        } else {
            setLoader(false)
        }

        return () => {
            if (_timer.current) {
                clearTimeout(_timer.current);
            }
        }

    }, [store.isConnected])

    const TokenFetch = async () => {
        const result = await AsyncStorage.getItem('@token_value');
        // console.log("result value ==> ", result);
        console.log('store.isConnected ',store.isConnected);
        

        if (result) {
            dispatch(setOnlyToken(result));
            let body = {
                access_token: result
            };
            try {
                const response: any = await userlogin(body);
                setLoader(false)

                if (response === undefined || response === null) {
                    return
                }
                if (response?.data?.status === false) {
                    ToastAndroid.show('login failed for user token is expired!', ToastAndroid.LONG);
                    deviceLogout()
                    dispatch(logout());
                }
                let resStatus = response?.data?.status;
                if (resStatus === true) {
                    await AsyncStorage.setItem('@token_value', response?.data?.details?.access_token);
                    dispatch(setToken({ token: response?.data?.details?.access_token, user: response?.data?.details }));
                } else {

                }
            } catch (error) {
                // console.log(error);
            }
        } else {
            setLoader(false)
        }
    };

    if (showLogo) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#000', alignItems: 'center' }}>

                <FastImage
                    source={require('../../assets/images/animation-logo2.gif')}
                    style={{ width: '80%', height: '20%', marginTop: -30 }}
                />

            </View>
        )
    }
    else if (!showLogo && loader === false) {
        return (
            <Navigation />
        )
    }
    else {
        <View style={{ flex: 1, backgroundColor: '#000' }}></View>
    }
}

export default Splash