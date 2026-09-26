import { View, Text, Modal, StyleSheet, TouchableOpacity, Alert, ToastAndroid } from 'react-native'
import React, { FC, useState } from 'react'
import DropdownComponent from './DropdownComponent';
import BankMode from './BankMode';
import Uniqui from './Uniqui';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { submitWithdrawl } from '../../Util';
import Ionicons from 'react-native-vector-icons/Ionicons'

interface WithdrawModalInterface {
    availableAmount?: number,
    onClose: () => void,
    options?: Array<string>
}

const WithdrawModal: FC<WithdrawModalInterface> = ({
    availableAmount = 0,
    onClose,
    options = []
}) => {

    const { t } = useTranslation();
    const [mode, setMode] = useState<number | null>(null)
    const [payId, setPayId] = useState('')
    const [amount, setAmount] = useState(0)
    const [bankData, setBankData] = useState({
        bank_name: '',
        ifsc_code: '',
        account_number: '',
        confirm_account_number: '',
        account_holder_name: '',
        amount: 0
    })


    const submit = async () => {


        if (mode === 0) {
            if (bankData?.bank_name === '') {
                Alert.alert(t('bank_name'))
                return
            }
            if (bankData?.ifsc_code === '') {
                Alert.alert(t('ifsc'))
                return
            }
            if (bankData?.account_number === '') {
                Alert.alert(t('account_num'))
                return
            }
            if (bankData?.confirm_account_number === '') {
                Alert.alert(t('conf_account_num'))
                return
            }
            if (bankData?.account_holder_name === '') {
                Alert.alert(t('holder_name'))
                return
            }
            if (bankData?.account_number !== bankData?.confirm_account_number) {
                Alert.alert(t('match_acc_num'))
                return
            }
        }

        if (payId === '') {
            if (mode === 1) {
                Alert.alert(t('upi_id'))
                return
            }
            if (mode === 2) {
                Alert.alert(t('paypal_id'))
                return
            }
        }

        const lang_id = await AsyncStorage.getItem('app_language_id')
        const { confirm_account_number, ...sanitizedBankData } = bankData;

        const param = {
            language: lang_id,
            withdraw_type: mode,
            ...sanitizedBankData,
            amount: mode === 0 ? sanitizedBankData?.amount : amount,
            upi_id: mode === 1 ? payId : '',
            paypal_id: mode === 2 ? payId : ''
        }

        console.log(param);
        // return


        submitWithdrawl(param).then((res: any) => {
            if (res?.data?.status) {
                ToastAndroid.show(res?.data?.message, 1500)
                onClose?.()
            } else {
                ToastAndroid.show(res?.data?.message, 1500)
            }
        }).catch((err) => {
            ToastAndroid.show("Something went wrong", 1500)
        })

    }

    return (
        <Modal
            transparent
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <View style={styles.content}>
                    <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                        <Ionicons name='close-circle' size={30} color={"#000"} />
                    </TouchableOpacity>
                    <Text style={styles.heading}>{t('withdraw_heading')}</Text>
                    <DropdownComponent
                        options={options}
                        onChooseMode={setMode}
                    />

                    {
                        mode == 0 &&
                        <BankMode
                            onChange={setBankData}
                            availableAmount={availableAmount}
                        />
                    }
                    {
                        (mode == 1 || mode == 2) &&
                        <Uniqui
                            type={mode}
                            onChangeId={setPayId}
                            onChangeAmount={setAmount}
                            availableAmount={availableAmount}
                        />
                    }

                    {
                        (typeof mode === 'number' && mode !== null) &&
                        <TouchableOpacity style={styles.button} onPress={submit}>
                            <Text style={styles.buttonLabel}>{t('submit_btn')}</Text>
                        </TouchableOpacity>
                    }
                </View>
            </View>
        </Modal>
    )
}

export default WithdrawModal


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center'
    },
    content: {
        padding: 10,
        paddingVertical: 50,
        backgroundColor: '#fff',
        marginHorizontal: 15
    },
    closeBtn: {
        position: 'absolute',
        right: 5,
        top: 0,
        padding: 10
    },
    heading: {
        fontSize: 14,
        color: '#000',
        fontWeight: 'bold',
        textAlign: 'center'
    },
    button: {
        backgroundColor: 'red',
        width: "80%",
        alignSelf: 'center',
        height: 50,
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 40
    },
    buttonLabel: {
        fontSize: 16,
        color: '#fff'
    }
})