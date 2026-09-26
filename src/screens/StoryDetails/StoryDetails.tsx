import { View, Text, StyleSheet, ScrollView } from 'react-native'
import React, { useEffect, useState } from 'react'
import Header from '../../components/Header/header'
import { useNavigation, useRoute } from '@react-navigation/native'
import { getSeriesDetails } from '../../Util'
import { timeToSeconds } from '../../helpers/storyPageHelper'
import { useSelector } from 'react-redux'
import StoryPlayerSection from '../../components/StoryPlayerSection'
import ExtraStoryActions from '../../components/ExtraStoryActions'
import StoryAuthorSection from '../../components/StoryAuthorSection'
import StoryEpisodes from '../../components/StoryEpisodes'
import { store } from '../../store'
import { setEpisodes, setIsPlayingAudioOrTrailer, setTrailerAudioData } from '../../features/audioSlice'
import TrailerAudio from '../../components/TrailerAudio'
import FooterTab from '../../components/FooterTab'
import HomeHeader from '../../components/HomeHeader'
import TrackPlayer from 'react-native-track-player'
import { interstitialUnitId, shouldShowAds } from '../../helpers/ads'
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads'
import { setIsAdsShowing } from '../../features/adsSlice'

const StoryDetails = () => {

  const navigation = useNavigation<any>()
  const { storyId, autoStartPlay, episodeId, fromScreen } = useRoute<any>()?.params
  const userDataStore = useSelector((state: any) => state.userauth)
  const { isPlayingAudioOrTrailer } = useSelector((state: any) => state?.audioStore)

  const [storyDetails, setStoryDetails] = useState<any>(null)
  // const [episodes, setEpisodes] = useState<Array<any>>([])

  useEffect(() => {
    store.dispatch(setTrailerAudioData(null))
    _getStoryDetails()  
  }, [])

  const _getStoryDetails = async () => {
    let body = {
      seriesId: storyId,
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }

    const response: any = await getSeriesDetails(frmdata);
    // showInterstitialAds()
    if (response?.data?.status) {

      const details = response?.data?.details ?? null
      // console.log(details);
      
      setStoryDetails(details)

      let episodes: Array<any> = []
      let lockEpisodes: Array<any> = []

      details?.episodes?.map((item: any, index: number) => {
        if (item?.audio_url === "") {
          lockEpisodes.push(index)
        }
        episodes.push({
          url: item?.episode_status ? item.audio_url : userDataStore?.payment_audio_file,
          title: item.name,
          sort_index: item?.sort_index,
          play_image: item.play_image,
          artwork: item?.episode_status ? item.play_image : userDataStore?.payment_audio_image,
          artist: item.author_name ? item.author_name : '',
          duration: item?.episode_status ? timeToSeconds(item.duration) : userDataStore?.payment_audio_file_time ?? timeToSeconds(item.duration),
          actual_duration: item.duration,
          episode_status: item?.episode_status,
          story_id: storyId,
          episode_id: item?.id,
          is_trailer: false,
          playes: item?.playes,
          total_review: item?.total_review,
          interstial_ad_unit_id: item?.interstial_ad_unit_id,
          rewarded_ad_unit_id: item?.rewarded_ad_unit_id,
          rewarded_ad_call_time: item?.rewarded_ad_call_time
        })
      })

      // episodes.unshift({
      //   url: details?.trailer_audio,
      //   title: details.name+' story trailer',
      //   artist: 'retrofm',
      //   is_trailer: true,
      //   duration: timeToSeconds(details?.trailer_audio_duration ?? '00:01:00')
      // }) 
      // console.log(details);

      store.dispatch(setEpisodes(episodes))

      store.dispatch(setTrailerAudioData({
        url: details?.trailer_audio,
        title: details.name + ' story trailer',
        artist: 'retrofm',
        is_trailer: true,
        duration: timeToSeconds(details?.trailer_audio_duration ?? '00:01:00'),
      }))

    } else {

    }
  }

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('blur', () => {
      store.dispatch(setIsAdsShowing(false))
      if (isPlayingAudioOrTrailer === "trailer") {
        _stopPLayer()
      }
    });
    return unsubscribe;
  }, [navigation, isPlayingAudioOrTrailer]);

  const _stopPLayer = async () => {
    await TrackPlayer.stop()
    await TrackPlayer.reset()
    store.dispatch(setIsPlayingAudioOrTrailer(null))
  }
 

  return (
    <View style={styles.container}>
      {/* <Header categoryEvent={true} backEvent={true} onBackPress={() => navigation.goBack()} /> */}
      <HomeHeader showBack />
      <ScrollView style={{ marginTop: 15 }} contentContainerStyle={styles.content}>
        <StoryPlayerSection storyData={storyDetails} />

        <View style={styles.body}>
          <Text style={styles.storyname}>{storyDetails?.name}</Text>
          <ExtraStoryActions storyData={storyDetails} />
          <Text style={styles.description}>{storyDetails?.description}</Text>
          <StoryAuthorSection storyData={storyDetails} />
          <StoryEpisodes storyData={storyDetails} />
        </View>
      </ScrollView>
      <FooterTab />
    </View>
  )
}

export default StoryDetails

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  content: {
    flexGrow: 1,
    paddingBottom: 30
  },
  body: {
    flex: 1,
    paddingTop: 15,
    paddingHorizontal: 15
  },
  storyname: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '500'
  },
  description: {
    fontSize: 12,
    color: '#fff',
    marginTop: 20
  },
})