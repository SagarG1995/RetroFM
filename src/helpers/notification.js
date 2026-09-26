import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthorizationStatus, getInitialNotification, getMessaging, getToken, onMessage, onNotificationOpenedApp, registerDeviceForRemoteMessages, requestPermission, setBackgroundMessageHandler } from '@react-native-firebase/messaging';
import { LogBox, PermissionsAndroid, Platform } from 'react-native';
// import PushNotification from "react-native-push-notification";
import { navigate } from '../components/Navigation/RootNaivgation';
import DeviceInfo from 'react-native-device-info';
import { logCustomEvent } from './analyticsHelper';
import { store } from '../store';
import { setLoginOtp } from '../features/userSlice';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

const messaging = getMessaging();

export async function requestNotificationPermission() {
    if (Platform.OS === 'ios') {
        const authStatus = await requestPermission(messaging);
         await notifee.requestPermission();
        const enabled =
            authStatus === AuthorizationStatus.AUTHORIZED ||
            authStatus === AuthorizationStatus.PROVISIONAL;
    } else {
        if (Platform.OS == 'android' && DeviceInfo.getApiLevelSync() >= 33) {
            const authStatus = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);   
        }
    }
}

function redirectTo(obj) {
    if (!obj) {
        return
    }
    console.log(" notification obj ==> ", obj);
    
    if (obj?.name === 'Checkout') {
        // if(obj?.planid === ""){
            logCustomEvent("GOING_PLAN_PAGE_FROM_NOTIFICATION")
            navigate("PaymentMethod")
        // }
    }

    if (obj?.name === 'storyDetails') {
        logCustomEvent("STORY_CLICK_FROM_NOTIFICATION", { storyId: obj?.seriesId + "" })
        navigate("StoryDetails", {
            storyId: obj?.seriesId + "",
            autoStartPlay: true,
            episodeId: obj?.episodeId + ""
        })
    }
}

export const getDeviceToken = async () => {

    let token = ''
    await registerDeviceForRemoteMessages(messaging);
    await getToken(messaging).then(response => {
        token = response
    }).catch(error => {

    })
    // console.log("DeviceToken>>>>>>>>>>>" + token);
    await AsyncStorage.setItem("@push_token", token)
    return token
}

export function configureNotification() {
    PushNotification.configure({
        // (optional) Called when Token is generated (iOS and Android)
        onRegister: async function (token) {
            console.log("TOKEN:", token);
            await AsyncStorage.setItem("@push_token", token.token)
        },

        onNotification: function (notification) {

            var page_redirect = notification?.data?.page_redirect
            page_redirect = page_redirect ? JSON.parse(page_redirect) : null
            redirectTo(page_redirect);

            // process the notification      
            // (required) Called when a remote is received or opened, or local notification is opened
            //  notification.finish(PushNotificationIOS.FetchResult.NoData);
        },

        // (optional) Called when Registered Action is pressed and invokeApp is false, if true onNotification will be called (Android)
        onAction: function (notification) {
            // console.log("ACTION:", notification.action);
            // console.log("NOTIFICATION:", notification);

            // process the action
        },
        onRegistrationError: function (err) {
            console.error(err.message, err);
        },
        permissions: {
            alert: true,
            badge: true,
            sound: true,
        },
        popInitialNotification: true,

        requestPermissions: true,
    });
}

const createChannel = async () => {
    const channelId = "retrofmNotificationChannelID"

    // await PushNotification.createChannel({
    //     channelId: channelId,
    //     channelName: "retrofm-notification-channel"
    // })
    await notifee.createChannel({
      id: channelId,
      name: 'retrofm-notification-channel',
      importance: AndroidImportance.HIGH,
    });

    return channelId
}


// localNotification
export async function localNotification(message) {

    // console.log('foreground localNotification  ==> ', message);
    const channelId = await createChannel();

    if( typeof message?.data?.page_redirect === 'string'){
        const parse = JSON.parse(message?.data?.page_redirect)
        // console.log('parse ===> ',parse);
        
        if(parse?.name === 'OTP'){
            // console.log('parse?.value  ',parse?.value);
            
            store.dispatch(setLoginOtp(parse?.value))
        }
    }

    const image_url = Platform.OS === 'android' ? message.notification.android.imageUrl : ''
    const largeIconUrl = message.data.largeIconUrl ? message.data.largeIconUrl : ''
    const bigLargeIconUrl = message.data.bigLargeIconUrl ? message.data.bigLargeIconUrl : ''

    // PushNotification.localNotification({
    //     channelId: channelId,
    //     title: message?.data?.title, // (optional)
    //     message: message?.data?.message, // (required)
    //     userInfo: message?.data ?? {},
    //     picture: message?.data?.image ? message?.data?.image : image_url,
    //     largeIconUrl: largeIconUrl,
    //     bigLargeIconUrl: bigLargeIconUrl,
    // });

     await notifee.displayNotification({
      title:  message?.data?.title,
      body:  message?.data?.message,
      android: {
        channelId,
        smallIcon: 'ic_launcher', // optional, defaults to 'ic_launcher'.
        picture:  message?.data?.image ? message?.data?.image : image_url,
        largeIconUrl: largeIconUrl,
        bigLargeIconUrl: bigLargeIconUrl,
         style: message?.data?.image
        ? {
            type: notifee.AndroidStyle.BIGPICTURE,
            picture: message.data.image,
          }
        : undefined,
        // pressAction is needed if you want the notification to open the app when pressed
        pressAction: {
          id: 'default',
        },
      },
    });
}

export function registerNotifeeListeners() {
  notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS) {
      const page_redirect = detail.notification?.data?.page_redirect;
      redirectTo(page_redirect ? JSON.parse(page_redirect) : null);
    }
  });

  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const page_redirect = detail.notification?.data?.page_redirect;
      redirectTo(page_redirect ? JSON.parse(page_redirect) : null);
    }
  });
}

/////////////////   OPENER  /////////////////

//When the application is running, but in the background.
export function appOpenFromBackground() {
    try {
        onNotificationOpenedApp(remoteMessage => {           
            var page_redirect = remoteMessage?.data?.page_redirect
            page_redirect = page_redirect ? JSON.parse(page_redirect) : null
            
            setTimeout(() => {
                redirectTo(page_redirect);
            }, 1500);
            // navigation.navigate(remoteMessage.data.type);
        });
    } catch (error) {
        console.log("appOpenFromBackground ==> ", error);
    }

}

// When the application is opened from a quit state
export function appOpenFromQuitState() {
        getInitialNotification(messaging)
        .then(remoteMessage => {
            if (remoteMessage) {
                var page_redirect = remoteMessage?.data?.page_redirect
                page_redirect = page_redirect ? JSON.parse(page_redirect) : null
                //   const page_redirect = remoteMessage?.data?.page_redirect;
                setTimeout(() => {
                    redirectTo(page_redirect);
                }, 7000);
                //   setInitialRoute(remoteMessage.data.type); // e.g. "Settings"
            }
        });
}

/////////////////   LISTENER  /////////////////

setBackgroundMessageHandler(messaging, async message => {
    console.log('onMessageReceived background (setBackgroundMessageHandler) =====> ', message);
    // localNotification(message)
});


export const _setForeGroundNotificationListener = (onMessageReceived) => {
   onMessage(messaging, onMessageReceived);
}

async function registerAppWithFCM() {
    await registerDeviceForRemoteMessages(messaging);
}

registerAppWithFCM()
// configureNotification()
requestNotificationPermission()
_setForeGroundNotificationListener(localNotification)
registerNotifeeListeners()
// _setBackgroundNotificationListner()