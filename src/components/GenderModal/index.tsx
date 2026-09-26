import { View, Text, Modal, StyleSheet, TouchableOpacity } from 'react-native'
import React, { FC } from 'react'

const GenderModal:FC<any> = ({
    onChooseGender,
    onCancel
}) => {
    return (
        <Modal
            animationType="fade"
            transparent={true}
        >
            <View style={styles.container}>
                <View style={styles.content}>
                    <TouchableOpacity style={styles.btn} onPress={() => onChooseGender('male')}>
                        <Text style={styles.btnText}>Male</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.btn} onPress={() => onChooseGender('female')}>
                        <Text style={styles.btnText}>Female</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.btn} onPress={() => onChooseGender('others')}>
                        <Text style={styles.btnText}>Others</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn,{
                        backgroundColor: 'red',
                    }]} onPress={() => onCancel()}>
                        <Text style={[styles.btnText,{
                            color: '#fff'
                        }]}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>

        </Modal>
    )
}

export default GenderModal

const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end'
    },
    content:{
        paddingVertical: 10,
        backgroundColor: 'white',
        paddingHorizontal: 10,
        borderTopEndRadius: 20,
        borderTopStartRadius: 20
    },
    btn:{
        paddingVertical: 15,
        borderRadius: 10,
        borderColor: 'grey',
        borderWidth: 0.5,
        marginTop: 15
    },
    btnText:{
        color: 'black',
        fontSize: 15,
        textAlign: 'center'
    }
})