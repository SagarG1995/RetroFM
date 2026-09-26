import * as React from 'react';
import { Image, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../../screens/Home/homeScreen';
import SearchScreen from '../../screens/Search/searchScreen';
import LanguageScreen from '../../screens/Language/languageScreen';
import LibraryScreen from '../../screens/Library/libraryScreen';
import SeeMoreScreen from '../../screens/SeeMore';


import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { Logout } from '../../screens/Logout/logout';
import StoryDetails from '../../screens/StoryDetails/StoryDetails';
import ProfileScreen from '../../screens/Profile/profileScreen';
import SettingScreen from '../../screens/Setting/settingScreen';
import SettingDetailsScreen from '../../screens/SettingDetails/settingDetailsScreen';
import StoryPlay from '../../screens/StoryPlay/storyPlay';
import AuthorScreen from '../../screens/Author';
import ReviewScreen from '../../screens/Review';
import PlanScreen from '../../screens/Plan';
import Checkout from '../../screens/Checkout';
import UpdateProfile from '../../screens/UpdateProfile';
import PaymentMethod from '../../screens/PaymentMethod';


export type HomeStackParamList = {
  HomeScreen: undefined;
  SeeMoreScreen: { categoryId: any, categoryName: string };
  LogoutScreen: undefined;
  StoryDetails: { storyId: number };
  ProfileScreen: undefined;
  SettingScreen: undefined;
  SettingDetailsScreen: {
    settingId: number,
    name: string,
    description: string,
    details: any
  }
  StoryPlay: undefined;
  AuthorScreen: { authorId: number };
  ReviewScreen: { storyId: number, episodeId: number },
  UpdateProfile: undefined,
  Checkout: {amount: number, plan_id: string},
  PlanScreen: undefined;
};

const Stack = createStackNavigator<HomeStackParamList>();

const HomeStack = () => {
  return (
    <Stack.Navigator screenOptions={{
      headerShown: false,
      cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter // Set the slide animation style
    }}
    >
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen name="SeeMoreScreen" component={SeeMoreScreen} />
      <Stack.Screen name="LogoutScreen" component={Logout} />
      <Stack.Screen name="StoryDetails" component={StoryDetails} />
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen name="SettingScreen" component={SettingScreen} />
      <Stack.Screen name="SettingDetailsScreen" component={SettingDetailsScreen} />
      <Stack.Screen name="StoryPlay" component={StoryPlay} />
      <Stack.Screen name="AuthorScreen" component={AuthorScreen} />
      <Stack.Screen name="ReviewScreen" component={ReviewScreen}/>
      <Stack.Screen name='UpdateProfile' component={UpdateProfile} />
      <Stack.Screen name='Checkout' component={Checkout} />
      <Stack.Screen name="PlanScreen" component={PlanScreen} />
      <Stack.Screen name='PaymentMethod' component={PaymentMethod} />
    </Stack.Navigator>
  );
}

export type LibraryStackParamList = {
  LibraryScreen: undefined;
  StoryPlay: undefined;
  StoryDetails: { storyId: number };
  AuthorScreen: { authorId: number };
  ReviewScreen: { storyId: number, episodeId: number }
  Checkout: {amount: number, plan_id: string},
  PlanScreen: undefined;
};

const LibraryStackParam = createStackNavigator<LibraryStackParamList>();

const LibraryStack = () => {
  return (
    <LibraryStackParam.Navigator screenOptions={{
      headerShown: false,
      cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter // Set the slide animation style
    }}>
      <LibraryStackParam.Screen name="LibraryScreen" component={LibraryScreen} />
      <LibraryStackParam.Screen name="StoryDetails" component={StoryDetails} />
      <LibraryStackParam.Screen name="StoryPlay" component={StoryPlay} />
      <LibraryStackParam.Screen name="AuthorScreen" component={AuthorScreen} />
      <LibraryStackParam.Screen name='Checkout' component={Checkout} />
      <LibraryStackParam.Screen name="PlanScreen" component={PlanScreen} />
    </LibraryStackParam.Navigator>
  );
}

// search stack
export type SearchStackParamList = {
  SearchScreen: undefined;
  StoryPlay: undefined;
  StoryDetails: { storyId: number };
  AuthorScreen: { authorId: number };
  ReviewScreen: { storyId: number, episodeId: number },
  Checkout: {amount: number, plan_id: string},
  PlanScreen: undefined;
};

const SearchStackParam = createStackNavigator<SearchStackParamList>();

const SearchStack = () => {
  return (
    <SearchStackParam.Navigator screenOptions={{
      headerShown: false,
      cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter // Set the slide animation style
    }}>
      <SearchStackParam.Screen name="SearchScreen" component={SearchScreen} />
      <SearchStackParam.Screen name="StoryDetails" component={StoryDetails} />
      <SearchStackParam.Screen name="StoryPlay" component={StoryPlay} />
      <SearchStackParam.Screen name="AuthorScreen" component={AuthorScreen} />
      <SearchStackParam.Screen name='Checkout' component={Checkout} />
      <SearchStackParam.Screen name="PlanScreen" component={PlanScreen} />
    </SearchStackParam.Navigator>
  );
}


// plan stack
export type PlanStackParamList = {
  PlanScreen: undefined;
  Checkout: {amount: number, plan_id: string}
};

const PlanStackParam = createStackNavigator<PlanStackParamList>();

const PlanStack = () => {
  return (
    <PlanStackParam.Navigator screenOptions={{
      headerShown: false,
      cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter // Set the slide animation style
    }}>
      <PlanStackParam.Screen name="PlanScreen" component={PlanScreen} />
      <PlanStackParam.Screen name='Checkout' component={Checkout} />
    </PlanStackParam.Navigator>
  );
}



const Tab = createBottomTabNavigator();

const TabNavigation = () => {
  return (
    // <NavigationContainer>
    <Tab.Navigator initialRouteName='Home' screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#FF0000',
      tabBarActiveBackgroundColor: '#262626',
      tabBarInactiveBackgroundColor: '#262626',
      tabBarLabelStyle: {
        fontSize: 12,
        paddingBottom: 5,
        fontWeight: '400'
      },
      tabBarStyle:{
        borderTopWidth: 0        
      }      
    }}>
      <Tab.Screen name="Home" component={HomeStack} options={{
        tabBarIcon: ({ color, size, focused }) => {
          return <Feather name="home" color={focused ? "#FF0000" : "#706F6F"} style={{ fontSize: 22, }} />;
        },
      }} />
      <Tab.Screen name="Search" component={SearchStack} options={{
        tabBarIcon: ({ color, size, focused }) => {
          return <Feather name="search" color={focused ? "#FF0000" : "#706F6F"} style={{ fontSize: 22, }} />;
        },
      }} />

      <Tab.Screen name="Library" component={LibraryStack} options={{
        tabBarLabel: 'My Library',
        tabBarIcon: ({ color, size, focused }) => {
          return <Feather name="book-open" color={focused ? "#FF0000" : "#706F6F"} style={{ fontSize: 22 }} />;
        },
      }} />
      <Tab.Screen name="Language" component={LanguageScreen} options={{
        tabBarIcon: ({ color, size, focused }) => {
          return <FontAwesome name="language" color={focused ? "#FF0000" : "#706F6F"} style={{ fontSize: 22 }} />;
        },
      }} />
      <Tab.Screen name="Plan" component={PlanStack} options={{
        tabBarIcon: ({ color, size, focused }) => {
          return <Image source={require("../../../assets/icons/subscription.png")} style={{ width: 25, height: 25, tintColor: focused ? "#FF0000" : "#706F6F" }} resizeMode='contain' />
        },
        unmountOnBlur: true
      }} />
    </Tab.Navigator>
    // </NavigationContainer>
  );
}


export default TabNavigation;