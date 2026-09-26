import { combineReducers, configureStore } from '@reduxjs/toolkit'
import userauthReducer from './features/userSlice'
import packageReducer from './features/packageSlice'
import adsReducer from './features/adsSlice'
import inAppReducer from './features/inAppSlice'
import netInfoReducer from './features/netInfoSlice'
import audioReducer from './features/audioSlice'
import downloadReducer from './features/downloadSlice'
import saturdayNightReducer from './features/saturdayNightSlice'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { FLUSH, PAUSE, PERSIST, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE } from 'redux-persist'

// export const store = configureStore({
//   reducer: {
//     netInfo: netInfoReducer,
//     userauth: userauthReducer,
//     packageauth: packageReducer,
//     adsauth: adsReducer,
//     inApp: inAppReducer,
//     audioStore: audioReducer
//   },
// })

const persistConfig = {
  key: 'retrofm-persist-key',
  storage: AsyncStorage,
  blacklist: ['navigation']
}

const rootReducer = combineReducers({
  netInfo: netInfoReducer,
  userauth: userauthReducer,
  packageauth: packageReducer,
  adsauth: adsReducer,
  inApp: inAppReducer,
  audioStore: audioReducer,
  downloadStore: downloadReducer,
  saturdayNight: saturdayNightReducer,
})


const persistedReducer = persistReducer(persistConfig, rootReducer)



const store1 = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
      immutableCheck: false,
    }),
})



export const persistor = persistStore(store1)
export const store = store1;