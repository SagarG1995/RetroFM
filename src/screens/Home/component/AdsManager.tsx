import React, { useEffect, useRef, useState } from "react";
import { AdEventType, AppOpenAd, InterstitialAd } from "react-native-google-mobile-ads";
import { useSelector } from "react-redux";
import { setFirstLoginAdsShowed, shouldShowAds } from "../../../helpers/ads";

const AdsManager = () => {

    const ads_unitID = useSelector((state: any) => state.adsauth.ads_unitID);

    const appOpenUnit = ads_unitID?.app_open_ad_unit;
    const interstitialUnit = ads_unitID?.interstial_ad_unit;

    const isValidAppOpen = appOpenUnit && appOpenUnit.trim() !== "";
    const isValidInterstitial = interstitialUnit && interstitialUnit.trim() !== "";

    const appOpenAdRef = useRef<AppOpenAd | null>(null);
    const interstitialRef = useRef<InterstitialAd | null>(null);

    const [interstitialLoaded, setInterstitialLoaded] = useState(false);
    const [appOpenLoaded, setAppOpenLoaded] = useState(false);

    useEffect(() => {

        if (!shouldShowAds()) return;

        if (!isValidAppOpen && !isValidInterstitial) return;

        if (isValidAppOpen) {
            appOpenAdRef.current = AppOpenAd.createForAdRequest(appOpenUnit, {
                requestNonPersonalizedAdsOnly: true,
            });
        }

        if (isValidInterstitial) {
            interstitialRef.current = InterstitialAd.createForAdRequest(interstitialUnit, {
                requestNonPersonalizedAdsOnly: true,
            });
        }

        const interstitialListener = interstitialRef.current?.addAdEventListener(
            AdEventType.LOADED,
            () => {
                setInterstitialLoaded(true);
            }
        );

        const appOpenListener = appOpenAdRef.current?.addAdEventListener(
            AdEventType.LOADED,
            () => {
                setAppOpenLoaded(true);
            }
        );

        interstitialRef.current?.load();
        appOpenAdRef.current?.load();

        return () => {
            interstitialListener?.();
            appOpenListener?.();
        };

    }, [appOpenUnit, interstitialUnit]);



    useEffect(() => {
        if (interstitialLoaded) {
            showInterstitial();
        }
    }, [interstitialLoaded]);



    const showInterstitial = async () => {
        try {
            if (interstitialRef.current) {
                await interstitialRef.current.show();
                await setFirstLoginAdsShowed();
            }
        } catch (e) {
            console.log("Interstitial error", e);
        }
    };



    const showAppOpen = async () => {
        try {
            if (appOpenLoaded && appOpenAdRef.current) {
                await appOpenAdRef.current.show();
            }
        } catch (e) {
            console.log("AppOpen error", e);
        }
    };



    return null;
};

export default AdsManager;