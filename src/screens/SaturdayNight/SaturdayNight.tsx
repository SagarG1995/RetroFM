import { View, Text, StyleSheet, FlatList } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import Slider from './component/Slider'
import HomeHeader from '../../components/HomeHeader'
import UpcomingStories from './component/UpcomingStories'
import PreviousStories from './component/PreviousStories'
import { getSaturdayNightStories } from '../../Util'
import { useTranslation } from 'react-i18next'
import LoaderComponent from '../../components/Loader'

const SaturdayNight = () => {

    const component = ['slider', 'upcoming', 'previous']
    
    const [stories, setStories] = useState<any>(null)
    const [loader, setLoader] = useState(false)

    useEffect(() => {
        getStories()
    }, [])

    const getStories = () => {
        const param = {
            language: '1',
            page: '1'
        }
        setLoader(true)
        getSaturdayNightStories(param).then((res: any) => {
            
            if (res.data?.status) {
                const data = res?.data
                // console.log('stories ===> ',data);
                setStories(data ?? null)
            } else {
                setStories(null)
            }
        }).catch((err) => {
            console.log('err', err);
        }).finally(() => setLoader(false))
    }

    const renderItem = useCallback(({ item, index }: any) => {
        if (item === 'slider') {
            return <Slider data={stories?.banners ?? []} />
        }
        // if (item === 'upcoming') {
        //     return <UpcomingStories data={stories?.upcomming ?? []} />
        // }
        if (item === 'previous') {
            return <PreviousStories data={stories?.previous ?? []} />
        }
        return <></>
    }, [stories])

    return (
        <View style={styles.container}>
            <HomeHeader showSearch={false} showBack />
            <FlatList
                data={component}
                renderItem={renderItem}
                keyExtractor={(item) => item}
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
            />
            {
                loader &&
                <LoaderComponent />
            }
        </View>
    )
}

export default SaturdayNight

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000"
    }
})