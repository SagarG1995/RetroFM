import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Image, ScrollView, FlatList, TextInput, KeyboardAvoidingView } from 'react-native';
import { screenHeight, screenWidth } from '../../constant';
import Entypo from "react-native-vector-icons/Entypo"

interface CountryCode {
  name: string;
  code: string;
  image: string;
}

interface CountryCodeModalProps {
  visible: boolean;
  countryCodeList: CountryCode[];
  onClose: () => void;
  onCountryCodeSelected: (code: string, image: string, name: string, short_name: string) => void;
}

const CountryCodeModal: React.FC<CountryCodeModalProps> = ({
  visible,
  countryCodeList,
  onClose,
  onCountryCodeSelected,
}) => {

  const [list, setList] = useState<any>([])
  const [searchValue, setSearchValue] = useState("")

  useEffect(() => {
    setList(countryCodeList)    
  }, [countryCodeList])

  const handleCountryCodeSelected = (code: string, image: string, name: string, short_name: string) => {
    onCountryCodeSelected(code, image, name, short_name);
    onClose();
  };

  const _onTypeCountry = (e: any) => {
    const res = filterResults(e)
    setList(res)
    if (e === "") {
      setList(countryCodeList)
    }
    setSearchValue(e)
  }

  const filterResults = (keyword: string) => {
    let value = keyword?.toLowerCase()
    return list.filter(function (item: any) {
      return item.name.toLowerCase().indexOf(value) != -1; // returns true or false
    });
  }

  return (
    <Modal visible={visible} transparent={true} animationType="slide">
      <View style={styles.modalContainer}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Country</Text>
            <View style={styles.inputContainer}>
              <TextInput
                placeholder='Search your country'
                value={searchValue}
                onChangeText={_onTypeCountry}
                style={styles.input}
                placeholderTextColor={"#f2f2f2"}
              />
              <TouchableOpacity style={{ padding: 5 }} onPress={() => { setSearchValue(""); setList(countryCodeList) }}>
                <Entypo name='circle-with-cross' style={{}} size={20} color={"#fff"} />
              </TouchableOpacity>
            </View>
            <View style={{
              height: 200,
              maxHeight: screenHeight / 1.5,
              marginTop: 20
            }}>
              <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{}} >
                {
                  list.map((country: any, index: number) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.countryCodeItem}
                      onPress={() => handleCountryCodeSelected(country.code, country.image, country.name, country?.short_name)}
                    >
                      <View>
                        {/* <Image
                          source={{ uri: country?.image }}
                          style={{ width: 28, height: 28, borderRadius: 8 }}
                        /> */}
                        <Text style={{ borderRadius: 10, fontSize: 16 }}>{country?.image}</Text>
                      </View>
                      <Text style={styles.countryCodeText}>
                        {"   " + country.name} ({country.code})
                      </Text>
                    </TouchableOpacity>
                  ))
                }
              </ScrollView>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    // backgroundColor: 'red',
  },
  modalContent: {
    backgroundColor: '#474745',
    padding: 16,
    marginHorizontal: 50,
    borderRadius: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#FF0000',
    textAlign: 'center'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'red',
    borderRadius: 50,
    height: 50,
    marginTop: 20,
    paddingHorizontal: 10
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 13,
  },
  countryCodeItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    flexDirection: 'row',
    alignItems: 'center'
  },
  countryCodeText: {
    fontSize: 14,
    color: '#fff'
  },
  closeButton: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 15,
    alignSelf: 'flex-end',
    backgroundColor: '#FF0000',
    borderRadius: 30
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default CountryCodeModal;
