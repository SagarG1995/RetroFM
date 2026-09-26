import TrackPlayer,{Event} from "react-native-track-player";
import { shouldShowAds } from "./helpers/ads";
module.exports = async data => {
    // This service needs to be registered for the module to work
    // but it will be used later in the "Receiving Events" section
    TrackPlayer.addEventListener(Event.RemotePlay, () => {
        if(shouldShowAds() === false){
             TrackPlayer.play();
        }else{
             TrackPlayer.pause();
        }
    });

    TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
    TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
    TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
    TrackPlayer.addEventListener(Event.RemoteDuck, () => TrackPlayer.pause());
    TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.pause());
}