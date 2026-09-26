import { View, StyleSheet, Image, Dimensions, ToastAndroid, TouchableOpacity, Text, FlatList, Animated, Platform } from 'react-native'
import React, { FC, useEffect, useRef, useState } from 'react'
// import { SliderBox } from "react-native-image-slider-box";
import AntDesign from 'react-native-vector-icons/AntDesign'
import { getBanners } from '../../Util';
import { useDispatch } from 'react-redux';
import { setAppVersion } from '../../features/userSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Carousel from 'react-native-reanimated-carousel';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const Slider: FC<{
}> = ({ onPressPlay }) => {

  const [bannerImage, setBannerImage] = useState([]);
  const flatlistRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0)
  // let scrollX = new Animated.Value(0);
  // let position = Animated.divide(scrollX, screenWidth);

  const dispatch = useDispatch();

  const handelBannerImage = async () => {
    let body = {
      location: 'home',
    };
    const frmdata = new FormData();
    for (const [key, value] of Object.entries(body)) {
      frmdata.append(key, value);
    }
    try {
      const response: any = await getBanners(frmdata);
      // console.log('my banner', response?.data);
      let resStatus = response?.data?.status;

      if (resStatus === true) {
        const formattedBanners = response?.data?.details
        setBannerImage(formattedBanners);
        dispatch(setAppVersion({
          app_version: Platform.OS === "android" ? response?.data?.android_version : response?.data?.ios_version,
          update_title: response?.data?.update_title,
          update_description: response?.data?.update_description
        }))

        await AsyncStorage.setItem("updated_app_version", Platform.OS === "android" ? response?.data?.android_version : response?.data?.ios_version)
        infiniteScroll()

      } else {
        ToastAndroid.show(response?.data?.message, ToastAndroid.SHORT);
      }
    } catch (error) {
    }
  };


  useEffect(() => {
    handelBannerImage();
  }, []);

  const infiniteScroll = () => {
    
  }

  useEffect(() => {
    if(bannerImage.length> 1 && flatlistRef){
    setInterval(() => {
      if(currentIndex === bannerImage.length-1){
        console.log('if ', bannerImage.length, currentIndex);
        
        // flatlistRef.current.scrollToIndex({
        //   index: 0,
        //   animation: true
        // })
      }else{
        console.log('else ', bannerImage.length, currentIndex);
        flatlistRef.current.scrollToIndex({
          index: currentIndex + 1,
          animated: true
        })
      }
    }, 1000 )
  }
  })

  const getItemLayout = (data:any, index: number) => (
    {
      length: screenWidth-20 ,
      offset: (screenWidth-20) * index,
      index: index
    }
  )

  const handleScroll = (event: any) => {
    //get the scrool position
    const scrollPosition = event.nativeEvent.contentOffset.x
    console.log('scrollPosition',scrollPosition);

    //get the index of current active item
    const index = parseInt(scrollPosition / (screenWidth-20))
    console.log('idnex ',index);
    
    //update index
    setCurrentIndex(index)
    
  }


  const renderBannerItem = ({ item, index }: any) => {

    return (
      <TouchableOpacity style={styles.bannerImageContainer} onPress={() => onPressPlay(item.series_id)}>
        <Image
          source={{ uri: item.banner_image }}
          style={styles.image}
          resizeMode="cover"
        />
        {
          item.series_id > 0 &&
          <TouchableOpacity style={styles.playBtn} onPress={() => onPressPlay(item.series_id)}>
            <AntDesign name="play" color={"#fff"} size={55} />
          </TouchableOpacity>
        }

      </TouchableOpacity>
    )
  }

  return (
    <View style={[styles.container]}>
      <FlatList
        data={bannerImage}
        ref={flatlistRef}
        keyExtractor={(item, index) => "key" + index}
        horizontal
        pagingEnabled
        scrollEnabled
        snapToAlignment="center"
        scrollEventThrottle={16}
        decelerationRate={"fast"}
        showsHorizontalScrollIndicator={false}
        getItemLayout={getItemLayout}
        renderItem={renderBannerItem}
        onScroll={handleScroll}
        removeClippedSubviews={true}
        // ItemSeparatorComponent={() => <View style={{marginHorizontal: 10}} />}
      />
      {
        (bannerImage.length == 1) ?
          <></>
          :
          <View style={[styles.paginationContainer]}>
            {
              bannerImage.map((_, i) => {
                // let opacity = position.interpolate({
                //   inputRange: [i - 1, i, i + 1],
                //   outputRange: [0.6, 1, 0.6],
                //   extrapolate: "clamp",
                // });
                // var bgcolor = position.interpolate({
                //   inputRange: [i - 1, i, i + 1],
                //   outputRange: ['#90A4AE', '#ff0000', '#90A4AE']
                // });
                return (
                  <Animated.View
                    key={i}
                    // style={[styles.dots, { opacity, backgroundColor: bgcolor }]}
                    style={[styles.dots, (currentIndex == i) && {backgroundColor: "#ff0000"} ]}
                  />

                );
              })
            }
          </View>
      }
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: 320,
    // backgroundColor:'#fff'
  },
  bannerImageContainer: {
    width: screenWidth-20,
    margin: 10,
    borderRadius: 10,
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: '100%'
  },
  paginationContainer: {
    position: 'absolute',
    flexDirection: 'row',
    bottom: 15,
    alignSelf: 'center',
    justifyContent: 'center',
  },
  dots: {
    height: 15,
    width: 15,
    backgroundColor: "#90A4AE",
    marginHorizontal: 10,
    borderRadius: 20,
  },
  playBtn: {
    position: 'absolute',
    bottom: '40%',
    left: '45%',
    alignItems: 'center',
    justifyContent: 'center'
  }
});

export default React.memo(Slider);