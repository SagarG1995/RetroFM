import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import React, { FC, memo, useCallback, useEffect, useState } from 'react'
import MenuContent from './MenuContent'
import WithdrawModal from './WithdrawModal'
import { useTranslation } from 'react-i18next';
import Ionicons from 'react-native-vector-icons/Ionicons'
import { useNavigation } from '@react-navigation/native';

interface MenusInterface {
    tabMenu?: Array<any>;
    withdrawOptions?: Array<any>,
    policy_url?: string,
    minWithdraw: number,
    avaliableAmount: number,
    withdrawErrTxt: string
}

const Menus: FC<MenusInterface> = ({
    tabMenu = [],
    withdrawOptions = [],
    policy_url = '',
    minWithdraw = 0,
    avaliableAmount = 0,
    withdrawErrTxt = ''
}) => {

    const navigation = useNavigation<any>()
    const { t } = useTranslation()
    const [activeMenu, setActiveMenu] = useState(0)
    const [openModal, setOpenModal] = useState(false)
    // const [availableAmount, setAvailableAmount] = useState('')
    const [checked, setChecked] = useState(false);

    // useEffect(() => {
    //     let amt = tabMenu.filter((item) => item?.label === 'Details')?.[0]?.menu.filter((item: any) => item?.label === 'Available')?.[0]?.value ?? 0
    //     if (amt !== 0) {
    //         amt = amt.substring(1, amt.length)
    //     }
    //     setAvailableAmount(amt)

    // }, [])


    const renderMenus = useCallback((item: any, index: number) => {
        return (
            <TouchableOpacity style={[styles.menu, index === activeMenu && styles.activeMenu]} key={item?.label} onPress={() => setActiveMenu(index)} >
                <Text style={[styles.menuLabel, index === activeMenu && styles.activeLabel]}>{item?.label}</Text>
            </TouchableOpacity>
        )
    }, [activeMenu])

    const toggleCheckbox = () => setChecked(!checked);

    const onPressWithdraw = () => {
        if (+avaliableAmount === 0) {
            Alert.alert(withdrawErrTxt)
            return
        }
        
        if (+avaliableAmount < +minWithdraw) {
            Alert.alert(withdrawErrTxt)
            return
        }
        setOpenModal(true)
    }

    if (!tabMenu.length) return null
    return (
        <View style={styles.container}>
            <View style={styles.menuContainer}>
                {
                    tabMenu?.map((item, index) => renderMenus(item, index))
                }
            </View>
            <MenuContent data={tabMenu[activeMenu]?.menu} />
            {
                activeMenu === 0 &&
                <View style={[styles.row, { marginTop: 30 }]}>
                    <TouchableOpacity style={styles.checkbox} onPress={toggleCheckbox}>
                        {checked && <Ionicons name="checkmark-sharp" color={"#fff"} />}
                    </TouchableOpacity>

                    <View style={styles.textContainer}>
                        <Text style={styles.link1}>{t('ref_privacy1')}  </Text>
                        <TouchableOpacity onPress={() => navigation.navigate("Policy", { url: policy_url })}>
                            <Text style={styles.link2}>{t('ref_privacy2')}</Text>
                        </TouchableOpacity>
                        <Text style={styles.link1}>  {t('ref_privacy3')}</Text>
                    </View>
                </View>
            }
            {
                activeMenu === 0 &&
                <TouchableOpacity style={[styles.button, !checked && { backgroundColor: '#F08B8B' }]} disabled={!checked} onPress={onPressWithdraw}>
                    <Text style={styles.buttonLabel}>{t('withdraw_btn')}</Text>
                </TouchableOpacity>
            }
            {
                openModal &&
                <WithdrawModal
                    options={withdrawOptions}
                    availableAmount={avaliableAmount}
                    onClose={() => setOpenModal(false)}
                />
            }
        </View>
    )
}

export default memo(Menus)

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 40,
        paddingBottom: 50
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    menuContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly'
    },
    menu: {
        backgroundColor: '#191919',
        width: '45%',
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 100
    },
    menuLabel: {
        fontSize: 14,
        color: '#3C3C3C'
    },
    activeMenu: {
        backgroundColor: 'red'
    },
    activeLabel: {
        color: '#fff'
    },
    button: {
        backgroundColor: 'red',
        marginTop: 30,
        marginBottom: 20,
        height: 53,
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center'
    },
    buttonLabel: {
        fontSize: 16,
        color: '#fff'
    },
    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 2,
        borderColor: '#555',
        borderRadius: 4,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkedBox: {
        width: 12,
        height: 12,
        backgroundColor: '#000', // your theme primary color
        borderRadius: 2,
    },
    textContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        flex: 1,
        marginLeft: 10
    },
    link1: {
        color: '#fff',
        fontSize: 14,
    },
    link2: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 13,
        textDecorationLine: 'underline',
    },
})