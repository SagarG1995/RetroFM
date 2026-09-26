import { View, Text, StyleSheet, TextInput, Alert } from 'react-native'
import React, { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface UniquiInterface {
    type: number,
    onChangeId?: (test: string) => void,
    availableAmount: number,
    onChangeAmount:(e) => void
}

const Uniqui: FC<UniquiInterface> = ({
    type = 1,
    availableAmount = 0,
    onChangeId,
    onChangeAmount
}) => {

    const { t } = useTranslation()
    const [id, setId] = useState('')
    const [amount, setAmount] = useState('')

    const _onChangeAmount = e => {
        if (e > availableAmount) {
            Alert.alert("Your available amount is " + availableAmount)
            return
        }

        setAmount(e)
        onChangeAmount?.(e)
    }

    return (
        <View style={styles.container}>
            <TextInput
                value={id}
                style={styles.input}
                placeholder={type === 2 ? t("paypal_id") : t("upi_id")}
                placeholderTextColor={"#3C3C3C"}
                onChangeText={(e) => { setId(e); onChangeId?.(e) }}
            />
            <TextInput
                value={amount}
                style={styles.input}
                keyboardType='number-pad'
                placeholder={t('withdraw_amount')}
                placeholderTextColor="#3C3C3C"
                onChangeText={_onChangeAmount}
            />
        </View>
    )
}

export default Uniqui

const styles = StyleSheet.create({
    container: {

    },
    input: {
        height: 40,
        borderColor: "#323232",
        borderWidth: 1,
        borderRadius: 8,
        marginTop: 20,
        paddingHorizontal: 15,
        color: '#000'
    }
})