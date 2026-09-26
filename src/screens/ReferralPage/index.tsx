import { View, Text, StyleSheet, ScrollView } from 'react-native'
import React, { useEffect, useState } from 'react'
import HomeHeader from '../../components/HomeHeader'
import ReferralHeader from '../../components/Referral/Header'
import Menus from '../../components/Referral/Menus'
import { getReferralData } from '../../Util'
import FooterTab from '../../components/FooterTab'

const ReferralPage = () => {

  const [refData, setRefData] = useState<any>(null)

  useEffect(() => {
    getData()
  }, [])

  const getData = () => {

    getReferralData().then((res: any) => {
      if (res?.data?.status) {
        setRefData(res?.data?.details)
      }
    })
  }

  // console.log(refData);


  return (
    <View style={styles.container}>
      <HomeHeader showBack />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ReferralHeader data={refData} />
        <Menus
          tabMenu={refData?.tab_details ?? []}
          withdrawOptions={refData?.withdraw_options ?? []}
          policy_url={refData?.terms_and_condition_url}
          minWithdraw={refData?.minimum_withdraw_amount}
          avaliableAmount={refData?.availablePoints}
          withdrawErrTxt={refData?.minimum_withdraw_err_text}
        />
      </ScrollView>
      <FooterTab />
    </View>
  )
}

export default ReferralPage

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000'
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 15
  }
})