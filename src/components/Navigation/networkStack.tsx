import React from 'react'
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import NoNetwork from '../../screens/NoNetwork';
import Downloads from '../../screens/Downloads';
import DownloadDetails from '../../screens/DownloadDetails';


export type NetworkStackParamList = {
    NoNetwork: undefined;
  };
  
  const Stack = createStackNavigator<NetworkStackParamList>();
  

const NetworkStack = () => {
  return (
        <Stack.Navigator screenOptions={{
            headerShown: false,
            gestureDirection: "horizontal-inverted",
            cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter // Set the slide animation style
          }}
          >
        <Stack.Screen name="NoNetwork" component={NoNetwork} />      
        <Stack.Screen name="Downloads" component={Downloads} /> 
        <Stack.Screen name={"DownloadDetails"} component={DownloadDetails} />
        </Stack.Navigator>
  );
}

export default NetworkStack;