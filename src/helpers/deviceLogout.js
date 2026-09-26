import AsyncStorage from "@react-native-async-storage/async-storage";
import RNFetchBlob from 'react-native-blob-util'
import { store } from "../store";
import { clearDownloads } from "../features/downloadSlice";

export async function deviceLogout(){
    await AsyncStorage.removeItem('@token_value');
    await AsyncStorage.removeItem("storedDate")
    store.dispatch(clearDownloads())
    // await clearCache()
}

const clearCache = async () => {

    const dirs = RNFetchBlob.fs.dirs
    const CacheDir = dirs.CacheDir

    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys);

    RNFetchBlob.fs.unlink(CacheDir)
      .then((res) => {
        // console.log('deleted => ', JSON.stringify(res));
      })
      .catch((err) => {
        alert('cache cannot cleared: ', err);
      })

  }