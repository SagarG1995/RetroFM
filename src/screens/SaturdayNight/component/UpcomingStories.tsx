import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native'
import React from 'react'
import FastImage from '@d11/react-native-fast-image'
import CountdownTimer from './CountdownTimer'
import UpcomingStoriesCard from './UpcomingStoriesCard'
import { useTranslation } from 'react-i18next'

const UpcomingStories = ({
    data = []
}) => {

     const { t } = useTranslation();
 

    const renderItem = ({ item, index }: any) => {
        return (
           <UpcomingStoriesCard data={item} />
        )
    }

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>{t("upcoming_horror_story")}</Text>
            <FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item, index) => index + ''}
                contentContainerStyle={styles.listContainerStyle}
                style={{marginTop: 15}}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
        </View>
    )
}

export default UpcomingStories

const styles = StyleSheet.create({
    container: {
        marginTop: 15,
        paddingHorizontal: 15
    },
    heading: {
        fontWeight: 'bold',
        fontSize: 16,
        color: "#fff"
    },
    listContainerStyle: {
        flexGrow: 1,
    },
    separator:{
        marginTop: 15
    },
    
})