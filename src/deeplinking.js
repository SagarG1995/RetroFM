import { Linking } from "react-native";
import { store } from "./store";


const loginState = () => {
    const selector = store.getState().userauth
    // console.log('====================================');
    // console.log('selector ', selector?.token);
    // console.log('====================================');
    if (selector?.token) {
        return "HomeScreenStack"
    }
    else {
        return "AuthScreenStack"
    }
}

export const deepLinking: any = {
    // prefixes: ['app://retrofm/', "https://www.retrofm.in/"],
    prefixes: ['app://retrofm/'],
    config: {
        screens: {
            initialRouteName: loginState(),
            AuthScreenStack: {
                screens: {
                    LoginScreen: "LoginScreen",
                    SignupScreen: "SignupScreen",
                }
            },
            HomeScreenStack: {
                screens: {
                    // Home:{
                    //     screens:{
                    //         StoryDetails: {
                    //             path : "StoryDetails/:storyId",
                    //             parse:{
                    //                 storyId : storyId => storyId
                    //             }
                    //         }
                    //     }
                    // },
                    HomeScreen: "HomeScreen",
                    StoryDetails: {
                        path: "StoryDetails/:storyId",
                        parse: {
                            storyId: storyId => storyId
                        }
                    },
                    SearchScreen: "SearchScreen",
                    Plan: {
                        screens: {
                            PlanScreen: {
                                path: 'PlanScreen'
                            },
                            Checkout: {
                                path: "Checkout/:plan_id/:amount",
                                parse: {
                                    plan_id: plan_id => plan_id,
                                    amount: amount => amount
                                }
                            }
                        }
                    }
                }
            }
        },
    },
    async getInitialURL() {
        const url = await Linking.getInitialURL()
        // console.log("getInitialURL => ", url);
        if (url != null) {
            return url;
        }
    },
    subscribe(listener) {

        const onReceiveURL = ({ url }) => {
            // console.log("onReceiveURL => ", url);

            listener(url)
        };

        // Listen to incoming links from deep linking
        const linkingSubscription = Linking.addEventListener('url', onReceiveURL);

        return () => {
            // Clean up the event listeners      
            // Linking.removeEventListener('url', onReceiveURL);
            linkingSubscription.remove();
        };
    }
}