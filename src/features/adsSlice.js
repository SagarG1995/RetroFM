import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  is_ads_initialized: false,
  user_subscribed: true,
  subscription_type: null,
  isAdsShowing: false,
  ads_unitID: {
    ads_open_app: {
      unit_id: "ca-app-pub-7993937625809320/9475062543"
    },
    interstitial_ads: {
      unit_id: "ca-app-pub-7993937625809320/4694748154",// "ca-app-pub-6081654031089728/4262186436"
    },
    banner_ads: {
      unit_id: "ca-app-pub-7993937625809320/7609959297"
    },
    rewardedAds: {
      f_ads_unit: 'ca-app-pub-7993937625809320/8425774561',
      l_ads_unit: "ca-app-pub-7993937625809320/1860366213"
    }
  }
}

// client admob account
// app id - ca-app-pub-6081654031089728~4891856376
// app open - ca-app-pub-6081654031089728/4501059856
// interstitial - ca-app-pub-6081654031089728/4262186436
// banner - ca-app-pub-6081654031089728/9838232155

export const adsSlice = createSlice({
  name: 'adsSelect',
  initialState,
  reducers: {
    setAdsInitialized: (state, action) => {
      state.is_ads_initialized = action.payload;
    },
    setIsAdsShowing: (state, action) => {
      state.isAdsShowing = action.payload;
    },
    setSubscriptionType: (state, action) => {
      state.subscription_type = action.payload
    },
    setIsSubscribed: (state, action) => {
      state.user_subscribed = action.payload
    },
    setAdsUnitID: (state, action) => {
      state.ads_unitID = action.payload
    }
  },
})

// Action creators are generated for each case reducer function
export const { setAdsInitialized, setIsSubscribed, setAdsUnitID, setSubscriptionType, setIsAdsShowing } = adsSlice.actions

export default adsSlice.reducer