import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import React, { memo } from 'react'
import FastImage from '@d11/react-native-fast-image'
import { useNavigation } from '@react-navigation/native'
import { useTranslation } from 'react-i18next'

const StoryAuthorSection = ({
    storyData = null
}: any) => {

    const {t} = useTranslation()
    const navigation = useNavigation<any>()

    if (!storyData) {
        return null
    }
    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('AuthorScreen', { authorId: storyData?.author_id }) } >
                <FastImage source={{ uri: storyData?.author_image, priority: FastImage.priority.high }} style={styles.authorImage} />
                <View style={{ paddingLeft: 10 }}>
                    <Text style={styles.authorname}>{storyData?.author_name}</Text>
                    <Text style={styles.followers}>{storyData?.author_followers} Follower{storyData?.author_followers > 1 ? 's' : ''}</Text>
                </View>
            </TouchableOpacity>
            <View style={styles.episodeContainer}>
                <Text style={styles.episodeLabel}>{t("story_page_episodes")} ({storyData?.total_episode})</Text>
            </View>
        </View>
    )
}

export default memo(StoryAuthorSection)

const styles = StyleSheet.create({
    container: {
        marginTop: 20,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    authorImage: {
        width: 40,
        height: 40,
        borderRadius: 30
    },
    authorname: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500'
    },
    followers: {
        color: '#706F6F',
        fontSize: 12,
        fontWeight: '500',
        marginTop: 4
    },
    episodeContainer: {
        width: '32%',
        alignItems: 'center',
        backgroundColor: '#FF0000',
        paddingVertical: 8,
        borderRadius: 30,
        marginTop: 20
    },
    episodeLabel: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500',
    }
})