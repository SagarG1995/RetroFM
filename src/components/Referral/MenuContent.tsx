import { View, Text, StyleSheet } from 'react-native'
import React, { FC, useCallback } from 'react'

interface MenuContentInterface {
    data?: Array<{ [key: string]: any }>
}

const MenuContent: FC<MenuContentInterface> = ({
    data = []
}) => {


    const renderItem = useCallback((item: any, index: number) => {
        return (
            <View style={[styles.dataRow, (index === data.length - 1) && { borderBottomWidth: 0 }]} key={(index) + "_MC"}>
                <View>
                    <Text style={styles.dataLabel}>{item?.label}</Text>
                    {
                        item?.date &&
                        <Text style={styles.date}>{item?.date}</Text>
                    }
                </View>

                <View style={{alignItems: 'flex-end'}}>
                    <Text style={{fontSize: 10, color: item?.colorCode, marginBottom: 2}}>{item?.status}</Text>
                    {
                        item?.isHighlight ?
                            <View style={[styles.highlight]}>
                                <Text style={styles.highlightLabel}adjustsFontSizeToFit >{item?.value}</Text>
                            </View>
                            :
                            <Text style={styles.dataValue}>{item?.value || 0}</Text>
                    }

                </View>
            </View>
        )
    }, [data.length])

    if (!data.length) return null
    return (
        <View style={styles.container}>
            {
                data?.map((item, index) => renderItem(item, index))
            }
        </View>
    )
}

export default MenuContent

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#191919',
        paddingHorizontal: 20,
        borderRadius: 20,
        marginTop: 30
    },
    dataRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 25,
        borderBottomColor: "#262626",
        borderBottomWidth: 1,
        justifyContent: 'space-between'
    },
    dataLabel: {
        fontSize: 12,
        color: '#fff'
    },
    date: {
        color: '#706F6F',
        fontSize: 10,
        marginTop: 5
    },
    dataValue: {
        fontSize: 12,
        color: 'red'
    },
    highlight: {
        backgroundColor: 'red',
        height: 25,
        width: 25,
        borderRadius: 30 / 2,
        justifyContent: 'center',
        alignItems: 'center'
    },
    highlightLabel: {
        color: '#fff',
        fontSize: 12,
    }
})