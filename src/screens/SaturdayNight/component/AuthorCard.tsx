import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import FastImage from '@d11/react-native-fast-image'
import { useSelector } from 'react-redux'
import { useNavigation } from '@react-navigation/native'

const AuthorCard:FC<{data?: any}> = ({
    data = null
}) => {

    const navigation = useNavigation<any>()
    const { upcomingEvents } = useSelector((state: any) => state?.saturdayNight)

    const [authorData , setAuthorData] = useState<any>(null)

    useEffect(() => {        
        if(data){
            setAuthorData(data)
        }else{
            setAuthorData(upcomingEvents)
        }
    },[data])
    
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Author</Text>
            <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('AuthorScreen', { authorId: authorData?.author_id })}>
                <FastImage
                    source={{ uri: authorData?.author_image }}
                    style={styles.image}
                    resizeMode="cover"
                />
                <View>
                    <Text style={styles.authorName}>{authorData?.author_name}</Text>
                </View>
            </TouchableOpacity>
        </View>
    )
}

export default AuthorCard

const styles = StyleSheet.create({
    container: {
        marginTop: 20
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 10
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    image: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'pink',
    },
    authorName: {
        fontSize: 14,
        color: '#fff',
        marginLeft: 15
    }
})