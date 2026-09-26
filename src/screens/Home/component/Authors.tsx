import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { getAuthorData, getAuthors } from '../../../Util'
import AsyncStorage from '@react-native-async-storage/async-storage'
import FastImage from '@d11/react-native-fast-image'
import { useNavigation } from '@react-navigation/native'

const Authors = () => {

    const { t } = useTranslation()
    const navigation = useNavigation<any>()
    const [authorData, setAuthorData] = React.useState<Array<any>>([])

    useEffect(() => {
        getData()
    }, [])


    const getData = async () => {

        const lang_id = await AsyncStorage.getItem('app_language_id')
        const param = {
            page: 1,
            language: lang_id || '1'
        }
        getAuthors(param).then((res: any) => {
            if (res.data?.status) {
                setAuthorData(res.data?.details || [])
            } else {

            }
        })
    }

    return (
        <View style={styles.container}>
            <View style={styles.row}>
                <Text style={styles.heading}>{t('author_page_author')}</Text>
                <TouchableOpacity onPress={() => navigation.navigate("AllAuthors")}>
                    <Text style={{ color: '#FF0000', fontSize: 12, fontWeight: '500' }}>{t("home_see_more")}</Text>
                </TouchableOpacity>
            </View>
            <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} style={{ marginTop: 15 }}>
                {
                    authorData.length > 0 && authorData.slice(0,5).map((item, index) => {
                        return (
                            <TouchableOpacity style={styles.circle} onPress={() => navigation.navigate('AuthorScreen', { authorId: item?.id }) } key={index+''} >
                                <FastImage
                                    source={{
                                        uri: item.image,
                                        priority: FastImage.priority.normal,
                                        cache: FastImage.cacheControl.immutable
                                    }}
                                    style={styles.image}
                                    resizeMode='cover'
                                />
                                {/* <Text style={styles.authorName}>{item?.name}</Text> */}
                            </TouchableOpacity>
                        )
                    })
                }
            </ScrollView>
        </View>
    )
}

export default Authors

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 20,
        marginVertical: 17
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    heading: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '700',
    },
    circle: {
        marginRight: 18
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: 60 / 2,
        borderColor: "#3C3C3C",
        borderWidth: 3
    },
    authorName: {
        color: '#fff',
        fontSize: 12,
    }
})