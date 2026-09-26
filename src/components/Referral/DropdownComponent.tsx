import { View, Text, StyleSheet } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import { Dropdown } from 'react-native-element-dropdown';

interface DropdownComponentInterface {
    options?: Array<any>,
    onChooseMode: (mode: number) => void
}

const DropdownComponent: FC<DropdownComponentInterface> = ({
    options = [],
    onChooseMode
}) => {

    const [data, setData] = useState<Array<any>>([])
    const [value, setValue] = useState(null);


    useEffect(() => {
        if (options.length > 0) {
            const arr = options.map((item) => {
                return {
                    label: item.type,
                    value: item.id
                }
            })
            setData(arr)
        }
    }, [options])

    if (!options.length) return null
    return (
        <View style={styles.container}>
            <Dropdown
                style={[styles.dropdown]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                iconStyle={styles.iconStyle}
                itemTextStyle={styles.itemTextStyle}
                data={data}
                maxHeight={300}
                labelField="label"
                valueField="value"
                placeholder={ 'Select mode'}
                value={value}
                onChange={item => {
                    setValue(item.value);
                    onChooseMode?.(item?.value)
                }}
            />
        </View>
    )
}

export default DropdownComponent

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        marginTop: 25
    },
    dropdown: {
        height: 40,
        borderColor: '#323232',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 8,
    },
    placeholderStyle: {
        fontSize: 14,
        color: '#4c4141'
    },
    selectedTextStyle: {
        fontSize: 14,
        color: '#000'
    },
    iconStyle: {
        width: 20,
        height: 20,
    },
    itemTextStyle: {
        fontSize: 14,
        color: '#000'
    },
});