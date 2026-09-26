import { View, Text, ImageBackground, StyleSheet, Dimensions, TouchableOpacity } from 'react-native'
import React from 'react'
import AntDesign from 'react-native-vector-icons/AntDesign'

const { width, height } = Dimensions.get("window")


const GoogleSubscriptionPlanCard = ({
    data = null,
    onPress
}: any) => {


    let originalPriceObj = data?.subscriptionOfferDetails[data?.subscriptionOfferDetails?.length - 1]?.pricingPhases?.pricingPhaseList ?? null

    const offertoken = data?.subscriptionOfferDetails[data?.subscriptionOfferDetails?.length - 1]?.offerToken

    originalPriceObj = originalPriceObj[originalPriceObj.length - 1] ?? null

    // console.log(offertoken);


    if (!data) {
        return null
    }

    return (
        <TouchableOpacity style={styles.container} onPress={() => onPress( data?.productId,offertoken)}>
            <Text style={styles.cardHeading}>{data.name}</Text>
            <Text style={styles.price}>{originalPriceObj.formattedPrice}</Text>

            <View style={styles.info}>
                <Text style={styles.infoText}>Unlimited access to all series for
                    {
                        originalPriceObj?.billingPeriod === "P1M" ? " 1 month" :
                            originalPriceObj?.billingPeriod === "P3M" ? " quaterly" :
                                originalPriceObj?.billingPeriod === "P12M" && "12 months"
                    }
                </Text>
            </View>
            <Text style={styles.terms}>Auto renew . Cancel anytime</Text>
        </TouchableOpacity>
    )

}

export default GoogleSubscriptionPlanCard

const styles = StyleSheet.create({
    container: {
        paddingVertical: 15,
        paddingHorizontal: 15,
        backgroundColor: '#6b625e',
        marginTop: 20,
        borderRadius: 8
    },
    cardHeading: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
    },
    price: {
        color: '#fff',
        fontSize: 20,
        marginTop: 6,
        fontWeight: 'bold'
    },
    info: {
        backgroundColor: "#caf96b",
        borderRadius: 5,
        paddingVertical: 3,
        paddingHorizontal: 5,
        marginTop: 10
    },
    infoText: {
        color: '#000',
        fontSize: 12,
    },
    terms:{
        color: '#c4b4b4',
        fontSize: 10,
        marginTop: 10
    }
})