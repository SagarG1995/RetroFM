import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native'
import React, { useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getAuthors } from '../../Util'
import HomeHeader from '../../components/HomeHeader'
import FastImage from '@d11/react-native-fast-image'
import LoaderComponent from '../../components/Loader'
import { useNavigation } from '@react-navigation/native'
import FooterTab from '../../components/FooterTab'

const AllAuthors = () => {

     const navigation = useNavigation<any>()

    const [authorData, setAuthorData] = React.useState<Array<any>>([])
    const [loader, setLoader] = React.useState<boolean>(false)

    useEffect(() => {
        getData()
    }, [])


    const getData = async () => {

        const lang_id = await AsyncStorage.getItem('app_language_id')

        const param = {
            page: 100,
            language: lang_id || '1'
        }
        setLoader(true)
        getAuthors(param).then((res: any) => {
            if (res.data?.status) {
                setAuthorData(res.data?.details || [])
            } else {

            }
        }).finally(() => {
            setLoader(false)
        })
    }

    const renderItem = ({ item, index }: any) => {
        return (
            <TouchableOpacity style={styles.circle} onPress={() => navigation.navigate('AuthorScreen', { authorId: item?.id }) } >
                <FastImage
                    source={{
                        uri: item.image,
                        priority: FastImage.priority.normal,
                        cache: FastImage.cacheControl.immutable
                    }}
                    style={styles.image}
                    resizeMode='contain'
                />
                <Text style={styles.authorName} numberOfLines={5}>{item?.name}</Text>
            </TouchableOpacity>
        )
    }

    return (
        <View style={styles.container}>
            <HomeHeader title="Author" showBack showSearch={false} />
            <FlatList
                data={authorData}
                keyExtractor={(item, index) => index.toString()}
                numColumns={2}
                // columnWrapperStyle={{ justifyContent: 'space-evenly' }}
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 30, paddingHorizontal: 15}}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={{marginTop: 20}} />}
            />
            {
                loader &&
                <LoaderComponent />
            }
            <FooterTab />
        </View>
    )
}

export default AllAuthors

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    circle: {
        // marginRight: 18,
        // backgroundColor: 'red',
        width: "50%",
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 100 / 2,
        borderColor: "#3C3C3C",
        borderWidth: 3
    },
    authorName: {
        color: '#fff',
        fontSize: 12,
        maxWidth: '100%',
        textAlign: 'center',
    }
})