import { View, Text, StyleSheet, ImageBackground, Dimensions, TouchableOpacity } from 'react-native'
import React from 'react'
import LinearGradient from 'react-native-linear-gradient'

const { width, height } = Dimensions.get("window")


const PlanCard = ({ data, onPress, containerStyle }: any) => {
    // console.log('data ',data);

    return (
        <TouchableOpacity onPress={() => onPress(data)}>
            <LinearGradient colors={['#FFA34F', '#FFA34F', '#CA5D2E']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 0 }} style={[styles.container, containerStyle]}>

                <View style={styles.planPeriod}>
                    <Text style={styles.period}>{data.title}</Text>
                </View>

                <View style={{ paddingHorizontal: 10 }}>
                    <View style={[styles.row]}>
                        {
                            data?.discount_allowed === '1' ?
                                <>
                                    <Text style={styles.price}>₹{data.originalPrice}</Text>
                                    <Text style={styles.originalprice}>₹{data.discountedPrice}</Text>
                                    <Text style={styles.offer}>{data.discount}</Text>
                                </>
                                :
                                <Text style={[styles.originalprice, { marginLeft: 0 }]}>₹{data.discountedPrice}</Text>

                        }
                    </View>
                    <Text style={styles.duration}>Validation: <Text style={styles.durationText}>{data.duration_text} Day(s)</Text> </Text>
                    <View style={{ marginTop: 5 }}>
                        <Text style={styles.description}>
                            {data.descriptions}
                        </Text>
                    </View>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    )
}

export default PlanCard

const styles = StyleSheet.create({
    container: {
        // paddingHorizontal: 15,
        paddingBottom: 15,
        paddingVertical: 10,
        borderRadius: 20
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    planPeriod: {
        right: 0,
        alignSelf: 'flex-end',
        backgroundColor: '#000',
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderTopLeftRadius: 30,
        borderBottomLeftRadius: 30,
    },
    period: {
        color: '#fff'
    },
    duration: {
        fontSize: 14,
        color: '#fff',
        marginTop: 5
    },
    durationText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: 'bold'
    },
    originalprice: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginLeft: 10
    },
    offer: {
        fontSize: 15,
        color: '#fff',
        fontWeight: 'bold',
        marginLeft: 10
    },
    price: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#fff',
        textDecorationLine: 'line-through',
    },
    description: {
        color: '#fff',
        fontSize: 14,
        letterSpacing: 0.3,
    },
    button: {
        paddingVertical: 15,
        backgroundColor: '#ff0000',
        borderRadius: 50,
        marginTop: 30
    },
    buttonLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: '#fff',
        textAlign: 'center',
        textTransform: 'uppercase'
    }
})