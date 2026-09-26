import React from 'react'
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import LoginScreen from '../../screens/Login/loginScreen';
import SignupScreen from '../../screens/Signup/signupScreen';
import ForgotPassword from '../../screens/ForgotPassword/forgotPassword';
import preLoginScreen from '../../screens/Login/preLoginScreen';
import OtpScreen from '../../screens/Otp';
// import SplashScreen from '../../screens/Splash/splashScreen';


export type AuthStackParamList = {
    PreLoginScreen: undefined;
    LoginScreen: undefined;
    SignupScreen: {phone: string, code: string, email: string};
    ForgotPassword: undefined;
    OtpScreen: {phonenumber: number|string, code: string, email: string, short_name: string}
  };
  
  const Stack = createStackNavigator<AuthStackParamList>();
  

const AuthScreenStack = () => {
  return (
        <Stack.Navigator screenOptions={{
            headerShown: false,
            // gestureDirection: "horizontal-inverted",
            cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter // Set the slide animation style

          }}
          >
        {/* <Stack.Screen name="PreLoginScreen" component={preLoginScreen} /> */}
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="SignupScreen" component={SignupScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <Stack.Screen name='OtpScreen' component={OtpScreen} />

        </Stack.Navigator>
  );
}

export default AuthScreenStack;