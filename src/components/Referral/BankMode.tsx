import { View, TextInput, StyleSheet, Alert } from 'react-native';
import React, { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface BankModeInterface {
  onChange?: (data: any) => void;
  availableAmount: number
}

const BankMode: FC<BankModeInterface> = ({ onChange, availableAmount = 0 }) => {
  const { t } = useTranslation();

  const [bankData, setBankData] = useState({
    bank_name: '',
    ifsc_code: '',
    account_number: '',
    confirm_account_number: '',
    account_holder_name: '',
    amount: 0
  });

  const _onChange = (key: string, value: string) => {

    if(key === 'amount'){
      if(+value > +availableAmount){
        Alert.alert("Your available amount is "+availableAmount)
        return
      }
    }
    const updated = {
      ...bankData,
      [key]: value,
    };

    setBankData(updated);
    // console.log('Updated full object:', updated);
    onChange?.(updated);
  };

  return (
    <View style={styles.container}>
      <TextInput
        value={bankData.bank_name}
        style={styles.input}
        placeholder={t('bank_name')}
        placeholderTextColor="#3C3C3C"
        onChangeText={(text) => _onChange('bank_name', text)}
      />
      <TextInput
        value={bankData.ifsc_code}
        style={styles.input}
        placeholder={t('ifsc')}
        placeholderTextColor="#3C3C3C"
        onChangeText={(text) => _onChange('ifsc_code', text)}
      />
      <TextInput
        value={bankData.account_number}
        style={styles.input}
        placeholder={t('account_num')}
        maxLength={16}
        keyboardType="number-pad"
        placeholderTextColor="#3C3C3C"
        onChangeText={(text) => _onChange('account_number', text)}
      />
      <TextInput
        value={bankData.confirm_account_number}
        style={styles.input}
        keyboardType="number-pad"
        placeholder={t('conf_account_num')}
        placeholderTextColor="#3C3C3C"
        onChangeText={(text) => _onChange('confirm_account_number', text)}
      />
      <TextInput
        value={bankData.account_holder_name}
        style={styles.input}
        placeholder={t('holder_name')}
        placeholderTextColor="#3C3C3C"
        onChangeText={(text) => _onChange('account_holder_name', text)}
      />

      <TextInput
        value={(bankData.amount != null && bankData?.amount !== 0) ? String(bankData.amount) : ""}
        style={styles.input}
        keyboardType='number-pad'
        placeholder={t('withdraw_amount')}
        placeholderTextColor="#3C3C3C"
        onChangeText={(text) => _onChange('amount', text)}
      />
    </View>
  );
};

export default BankMode;

const styles = StyleSheet.create({
  container: {
    // paddingVertical: 15
  },
  input: {
    height: 40,
    borderColor: '#323232',
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 10,
    paddingHorizontal: 15,
    color: '#000',
  },
});
