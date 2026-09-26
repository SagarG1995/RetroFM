import { View, Text } from 'react-native'
import React, { FC } from 'react'
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads'
import { bannerUnitId, shouldShowAds } from '../../helpers/ads'

interface BannerAdsProps {
  add_id?: string
}

const BannerAds: FC<BannerAdsProps> = ({add_id = ''}) => {
    const bannerUnit = add_id 
        // console.log('shouldShowAds',shouldShowAds());
        
    if(!shouldShowAds() || add_id === '') {
        return null
    }

    return (
        <BannerAd
            unitId={bannerUnit}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER }
            requestOptions={{
                requestNonPersonalizedAdsOnly: true,
            }}
            onAdFailedToLoad={e => console.log(e)}
            // onAdLoaded={() => console.log('banner loaded')}            
        />
    )
}

export default BannerAds