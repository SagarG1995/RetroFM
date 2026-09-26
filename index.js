/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App1';
import { name as appName } from './app.json';
import TrackPlayer from 'react-native-track-player';
import { Settings } from 'react-native-fbsdk-next';
import './src/helpers/notification';
import './gesture-handler';

TrackPlayer.registerPlaybackService(() => require('./src/service'));
TrackPlayer.setupPlayer()
Settings.initializeSDK();

AppRegistry.registerComponent(appName, () => App);
