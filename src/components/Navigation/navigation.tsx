import { View, Text } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native';
import analytics, { logScreenView } from '@react-native-firebase/analytics';
import AuthScreenStack from './authScreenStack';
import HomeScreen from '../../screens/Home/homeScreen';
// import TabNavigation from './tabNavigation';
import { useSelector } from 'react-redux';
import { navigationRef } from './RootNaivgation';
import NetworkStack from './networkStack';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { deepLinking } from '../../deeplinking';
import HomeScreenStack from './tabNavigation';
import VersionInfo from 'react-native-version-info'
import { updateLastAppuseDataApi } from '../../Util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logCustomEvent } from '../../helpers/analyticsHelper';


const AppStack = createNativeStackNavigator()

const Navigation = () => {

  const { token, user } = useSelector((state: any) => state.userauth);
  const { isConnected } = useSelector((state: any) => state.netInfo)
  const routeNameRef = React.useRef<any>();
  const [usertoken, setUserToken] = useState<any>(null)
  // const navigationRef = React.useRef<any>();

  // useEffect(() => {
  //   // console.log(" token ===> ",token, user);

  //   setUserToken(token)
  // }, [token])


  const updateLastAppUseData = async () => {
    if(!isConnected){
      return
    }
    const param = {
      app_version: VersionInfo.appVersion.toString()
    }
    // console.log(param);    
    await updateLastAppuseDataApi(param)
    // console.log("background task on navigation change response status ===>  ",response?.data?.status);

  }

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={deepLinking}
      onReady={() => {
        routeNameRef.current = navigationRef.current.getCurrentRoute().name;
      }}
      onStateChange={async () => {
        const previousRouteName = routeNameRef.current;
        const currentRouteName = navigationRef.current.getCurrentRoute().name;

        if (previousRouteName !== currentRouteName) {
          updateLastAppUseData()
          logCustomEvent('screen_view', {
            screen_name: currentRouteName,
            screen_class: currentRouteName,
          });
        }
        routeNameRef.current = currentRouteName;
      }}
    >
      <AppStack.Navigator screenOptions={{
        headerShown: false,
      }}>
        {
          isConnected ?
          token ?
              <AppStack.Screen name="HomeScreenStack" component={HomeScreenStack} />
              :
              <AppStack.Screen name="AuthScreenStack" component={AuthScreenStack} />
            :
            <AppStack.Screen name="NetworkStack" component={NetworkStack} />
        }
      </AppStack.Navigator>
    </NavigationContainer>
  )
}

export default Navigation;
