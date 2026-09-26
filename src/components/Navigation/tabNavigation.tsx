import { CardStyleInterpolators, createStackNavigator } from "@react-navigation/stack";
import homeScreen from "../../screens/Home/homeScreen";
import seeMoreScreen from "../../screens/SeeMore/seeMoreScreen";
import { Logout } from "../../screens/Logout/logout";
import profileScreen from "../../screens/Profile/profileScreen";
import settingScreen from "../../screens/Setting/settingScreen";
import settingDetailsScreen from "../../screens/SettingDetails/settingDetailsScreen";
import storyPlay from "../../screens/StoryPlay/storyPlay";
import authorScreen from "../../screens/Author/authorScreen";
import reviewScreen from "../../screens/Review/reviewScreen";
import UpdateProfile from "../../screens/UpdateProfile";
import Checkout from "../../screens/Checkout";
import PlanScreen from "../../screens/Plan";
import libraryScreen from "../../screens/Library/libraryScreen";
import searchScreen from "../../screens/Search/searchScreen";
import languageScreen from "../../screens/Language/languageScreen";
import PaymentMethod from "../../screens/PaymentMethod";
import GoogleSubscriptionPlan from "../../screens/GoogleSubscriptionPlan";
import { FC } from "react";
import StoryDetails from "../../screens/StoryDetails/StoryDetails";
import Downloads from "../../screens/Downloads";
import DownloadDetails from "../../screens/DownloadDetails";
import ReferralPage from "../../screens/ReferralPage";
import Policy from "../../screens/WebviewRender/Policy";
import SaturdayNight from "../../screens/SaturdayNight/SaturdayNight";
import AllAuthors from "../../screens/Author/AllAuthors";
import SaturdayNightLive from "../../screens/SaturdayNight/SaturdayNightLive";
import SaturdayPreviousStoryPlay from "../../screens/SaturdayNight/SaturdayPreviousStoryPlay";

const Stack = createStackNavigator<any>();


const HomeScreenStack: FC<any> = () => {
  return (
    <Stack.Navigator screenOptions={{
      headerShown: false,
      
      // gestureDirection: "horizontal-inverted",
      cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter, // Set the slide animation style   ,
      // tabBarHideOnKeyboard: true,   
    }}    
      initialRouteName="HomeScreen"      
    >
      <Stack.Screen name="HomeScreen" component={homeScreen} options={{
      }} />
      <Stack.Screen name="SeeMoreScreen" component={seeMoreScreen} />
      <Stack.Screen name="LogoutScreen" component={Logout} />
      <Stack.Screen name="StoryDetails" component={StoryDetails}  />
      <Stack.Screen name="ProfileScreen" component={profileScreen} />
      <Stack.Screen name="SettingScreen" component={settingScreen} />
      <Stack.Screen name="SettingDetailsScreen" component={settingDetailsScreen} />
      <Stack.Screen name="StoryPlay" component={storyPlay} />
      <Stack.Screen name="AuthorScreen" component={authorScreen} />
      <Stack.Screen name="ReviewScreen" component={reviewScreen} />
      <Stack.Screen name='UpdateProfile' component={UpdateProfile} />
      <Stack.Screen name='Checkout' component={Checkout} />
      <Stack.Screen name="PlanScreen" component={PlanScreen} />

      <Stack.Screen name="LibraryScreen" component={libraryScreen} />
      <Stack.Screen name="LanguageScreen" component={languageScreen} />

      <Stack.Screen name="SearchScreen" component={searchScreen} />
      <Stack.Screen name='PaymentMethod' component={PaymentMethod} />
      <Stack.Screen name="GoogleSubscriptionPlan" component={GoogleSubscriptionPlan}  />
      <Stack.Screen name="Downloads" component={Downloads}  />
      <Stack.Screen name={"DownloadDetails"} component={DownloadDetails} />
      <Stack.Screen name={'ReferralPage'} component={ReferralPage} />
      <Stack.Screen name={'Policy'} component={Policy} />
      <Stack.Screen name={'SaturdayNight'} component={SaturdayNight} />
      <Stack.Screen name={'AllAuthors'} component={AllAuthors} />
      <Stack.Screen name={'SaturdayNightLive'} component={SaturdayNightLive} />
      <Stack.Screen name={'SaturdayPreviousStoryPlay'} component={SaturdayPreviousStoryPlay} />
    </Stack.Navigator>
  );
}

export default HomeScreenStack;