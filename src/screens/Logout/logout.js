import { View, Text } from 'react-native'
import React, { useEffect } from 'react'
import { logout } from "../../features/userSlice";
import { useSelector, useDispatch } from "react-redux";
import RNFetchBlob from 'react-native-blob-util'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deviceLogout } from '../../helpers/deviceLogout';
import { clearDownloads } from '../../features/downloadSlice';
import TrackPlayer from 'react-native-track-player';

export const Logout = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    logoutUser();
    return;
  }, []);

  const logoutUser = async () => {
    await TrackPlayer.stop()
    await TrackPlayer.reset()
    deviceLogout()
    await AsyncStorage.removeItem("storedDate")
    // await clearCache()
    dispatch(logout());
    //dispatch(clearDownloads())
  }

  const clearCache = async () => {

    const dirs = RNFetchBlob.fs.dirs
    const CacheDir = dirs.CacheDir

    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys);

    RNFetchBlob.fs.unlink(CacheDir)
      .then((res) => {
        console.log('deleted => ', JSON.stringify(res));
      })
      .catch((err) => {
        console.log('cache cannot cleared: ', JSON.stringify(err));
      })

  }


  return null
}