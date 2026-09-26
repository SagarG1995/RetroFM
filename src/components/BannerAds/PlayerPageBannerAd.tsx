import { View, Text } from 'react-native'
import React, { useState } from 'react'
import { screenWidth } from '../../constant'
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads'
import { shouldShowAds } from '../../helpers/ads'

const PlayerPageBannerAd = () => {

    const [isloaded, setisLoaded] = useState(true)

    // if (shouldShowAds() === false || isloaded === false) {
    //     return null
    // }
    return (
        <View style={{}}>
            <BannerAd
                unitId={"ca-app-pub-7993937625809320/4387626394"}
                size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
                requestOptions={{
                    requestNonPersonalizedAdsOnly: true,
                }}
                onAdFailedToLoad={e => setisLoaded(false)}
                onAdLoaded={() => setisLoaded(true)}
            />
        </View>
    )
}

export default PlayerPageBannerAd