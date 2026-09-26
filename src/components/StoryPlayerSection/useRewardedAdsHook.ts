import { useCallback, useEffect, useMemo, useState } from "react";
import { store } from "../../store";
import { setIsAdsShowing } from "../../features/adsSlice";
import TrackPlayer from "react-native-track-player";
import { AdEventType, RewardedAd, RewardedAdEventType, TestIds } from "react-native-google-mobile-ads";


const fastId = store.getState().adsauth?.ads_unitID?.rewardedAds?.f_ads_unit // TestIds.REWARDED;
const lastId = store.getState().adsauth?.ads_unitID?.rewardedAds?.l_ads_unit //TestIds.REWARDED;

export const useRewardedAds = () => {
  const [fastLoaded, setFastLoaded] = useState(false);
  const [lastLoaded, setLastLoaded] = useState(false);
  const [isShowingAd, setIsShowingAd] = useState(false); // 👈 new flag

  const fast = useMemo(
    () => RewardedAd.createForAdRequest(fastId, { requestNonPersonalizedAdsOnly: true }),
    []
  );
  const last = useMemo(
    () => RewardedAd.createForAdRequest(lastId, { requestNonPersonalizedAdsOnly: true }),
    []
  );

  useEffect(() => {
    
    fast.load();
    last.load();

    const fastLoadedSub = fast.addAdEventListener(RewardedAdEventType.LOADED, () => setFastLoaded(true));
    const lastLoadedSub = last.addAdEventListener(RewardedAdEventType.LOADED, () => setLastLoaded(true));

    const fastCloseSub = fast.addAdEventListener(AdEventType.CLOSED, () => {
      setIsShowingAd(false); // ✅ unlock UI
      setFastLoaded(false);
      fast.load();
      store.dispatch(setIsAdsShowing(false));
      TrackPlayer.play();
    });

    const lastCloseSub = last.addAdEventListener(AdEventType.CLOSED, () => {
      setIsShowingAd(false); // ✅ unlock UI
      setLastLoaded(false);
      last.load();
      store.dispatch(setIsAdsShowing(false));
      // TrackPlayer.skipToNext().then(() => TrackPlayer.play());
       TrackPlayer.play();
    });

    return () => {
      fastLoadedSub();
      lastLoadedSub();
      fastCloseSub();
      lastCloseSub();
    };
  }, []);

  const showFastAd = useCallback(async() => {
    console.log('fastLoaded ',fastLoaded);
    
    if (fastLoaded) {
      setIsShowingAd(true); // ✅ lock UI
      store.dispatch(setIsAdsShowing(true));
      fast.show();
    } else {
     await TrackPlayer.play();
    }
  }, [fastLoaded]);

  const showLastAd = useCallback(async () => {
    if (lastLoaded) {
      setIsShowingAd(true); // ✅ lock UI
      store.dispatch(setIsAdsShowing(true));
      last.show();
    } else {
      // TrackPlayer.skipToNext().then(() => TrackPlayer.play());
      await TrackPlayer.play();
    }
  }, [lastLoaded]);

  return { fastLoaded, lastLoaded, showFastAd, showLastAd, isShowingAd };
};
