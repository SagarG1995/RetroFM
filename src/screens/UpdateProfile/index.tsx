import { View, Text, StyleSheet, ImageBackground, ScrollView, Image, TouchableOpacity, TextInput, Alert, ToastAndroid } from 'react-native'
import React, { useEffect, useState } from 'react'
import BackGroundImage from "../../../assets/images/background-image.png";
import LoaderComponent from '../../components/Loader/loaderComponent';
import Header from '../../components/Header/header';
import { useNavigation } from '@react-navigation/native';
import AntDesign from 'react-native-vector-icons/AntDesign'
import { useDispatch, useSelector } from 'react-redux';
import RNDateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import moment from 'moment';
import profileBackground from "../../../assets/images/profile-background.png";
import GenderModal from '../../components/GenderModal';
import ImagePicker from 'react-native-image-crop-picker';
import { setUser } from '../../features/userSlice';
import { updateProfile } from '../../Util';
import Entypo from 'react-native-vector-icons/Entypo'
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'
import FooterTab from '../../components/FooterTab';
import { useTranslation } from 'react-i18next';
import { logCustomEvent } from '../../helpers/analyticsHelper';


const UpdateProfile = () => {

    const navigation = useNavigation<any>()
    const { token, user } = useSelector((state: any) => state.userauth);

    const dispatch = useDispatch();

    const { t } = useTranslation()

    const [image, setImage] = useState(user?.image ?? null);
    const [loader, setLoader] = useState(false)
    const [dob, setDob] = useState('Choose');
    const [date, setDate] = useState(new Date());
    const [openDOB, setOpenDOB] = useState(false)
    const [gender, setGender] = useState('Choose');
    const [openGender, setOpenGender] = useState(false)

    const onChangeDate = (event: DateTimePickerEvent, date: Date) => {
        const {
            type,
            nativeEvent: { timestamp, utcOffset },
        } = event;

        if (type === 'dismissed') {
            setOpenDOB(false)
        }
        if (type === "set") {
            setDob(moment(date).format("YYYY-MM-DD"))
            setDate(new Date(date))
            setOpenDOB(false)
        }

    }

    const openImagePicker = () => {
        Alert.alert("Select options", "Please select a upload options.", [
            {
                text: 'Exit',
                onPress: () => { }
            },
            {
                text: 'Gallery',
                onPress: () => openGallery(),
            },
            {
                text: 'Camera',
                onPress: () => openCamera(),
            },
        ])
    }

    const openGallery = () => {
        ImagePicker.openPicker({
            width: 300,
            height: 400,
            cropping: false
        }).then((imageObj: any) => {
            console.log("imageObj ", imageObj);
            setImage(imageObj)
        }, err => {
            console.log(err);
        })
    }

    const openCamera = () => {
        // console.log(1);
        
        ImagePicker.openCamera({
            width: 300,
            height: 400,
            cropping: false
        }).then((imageObj: any) => {
            console.log("imageObj ", imageObj);
            setImage(imageObj)
        }, err => {
            console.log(err);
        })
    }

    useEffect(() => {
        // updateProfilePhoto()
        setImage(user?.image)
        setGender(user?.gender)
        if (user?.dob !== "") {
            setDob(moment(new Date(user?.dob)).format("YYYY-MM-DD"))
            setDate(new Date(user?.dob))
        } else {
            setDate(new Date())
        }
    }, [])

    const updateProfileInfo = async () => {


        if (dob === "Choose") {
            ToastAndroid.show("Please choose date of birth", ToastAndroid.SHORT);
            return
        }

        if (gender === "Choose") {
            ToastAndroid.show("Please choose gender", ToastAndroid.SHORT);
            return
        }

        setLoader(true)

        const file_name = user.name.replace(" ", "")
        const frmdata = new FormData();

        if (image?.path) {
            frmdata.append('profile_image', {
                uri: image.path,
                type: 'image/jpg',
                name: file_name + '.jpg',
            });
        }

        frmdata.append('gender', gender)
        frmdata.append('dob', dob)

        console.log('frmdata ====> ', JSON.stringify(frmdata));


        try {
            const response: any = await updateProfile(frmdata);

            const resStatus = response?.data?.status;
            if (resStatus) {
                console.log("response ===> ", response?.data?.details);

                logCustomEvent("PROFILE_UPDATED", {
                    mobile: user?.phone
                })

                dispatch(setUser(response?.data?.details))
                ToastAndroid.show("Profile Updated", ToastAndroid.SHORT);
            }
        } catch (error) {
            console.log(error);
            Alert.alert(JSON.stringify(error))
        } finally {
            setLoader(false)
        }
    }

    return (
        <View style={styles.mainContainer}>
            <ImageBackground source={BackGroundImage} resizeMode="cover" style={styles.image}>
                {loader &&
                    <LoaderComponent />
                }
                <View>
                    <Header categoryEvent={false} backEvent={true} onBackPress={() => navigation.goBack()} />
                </View>
                <ScrollView contentContainerStyle={{ paddingBottom: 180 }}>

                    <ImageBackground source={profileBackground} style={styles.wrapperImage}>
                        <View style={styles.profileImageContainer}>
                            <Image
                                source={{ uri: image?.path ?? user.image }}
                                style={styles.profileImage}
                            />
                            <TouchableOpacity style={styles.editIcon} onPress={openImagePicker} >
                                <AntDesign name="camerao" size={20} color={"#fff"} />
                            </TouchableOpacity>
                        </View>
                    </ImageBackground>

                    <View style={{ marginHorizontal: 22, marginTop: 80, }}>
                        <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>{t("edit_profile_label1")}</Text></View>
                        <TextInput
                            style={styles.input}
                            placeholderTextColor="#3C3C3C"
                            value={user?.name}
                            placeholder={t("edit_profile_field1")}
                            keyboardType="default"
                            editable={false}
                        />
                    </View>


                    <View style={{ marginHorizontal: 22, marginTop: 30, }}>
                        <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>{t("edit_profile_label2")}</Text></View>
                        <TextInput
                            style={[styles.input, { backgroundColor: "#0f0f00", }]}
                            placeholderTextColor="#3C3C3C"
                            value={user?.email}
                            placeholder={t("edit_profile_field2")}
                            keyboardType="default"
                            editable={false}
                        />
                    </View>

                    <View style={{ marginHorizontal: 22, marginTop: 30, }}>
                        <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>{t("edit_profile_label3")}</Text></View>
                        <TextInput
                            style={[styles.input, { backgroundColor: "#0f0f00", }]}
                            value={user?.phone}
                            placeholder={t("edit_profile_field3")}
                            keyboardType="default"
                            editable={false}
                        />
                    </View>

                    <View style={{
                        flexDirection: 'row',
                        marginTop: 30
                    }}>

                        <View style={{ flex: 1, marginLeft: 22, }}>
                            <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>{t("edit_profile_label4")}*</Text></View>

                            <TouchableOpacity style={[styles.input, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 10 }]} onPress={() => setOpenDOB(true)}>
                                <Text style={{ color: dob !== "Choose" ? '#FFFFFF' : "#7E5D5D", fontSize: 15 }}>{dob}</Text>
                                <Entypo name='calendar' color={'#fff'} size={20} />
                            </TouchableOpacity>
                        </View>

                        <View style={{ flex: 1, marginHorizontal: 22, }}>
                            <View style={{ marginBottom: 14, }}><Text style={{ color: '#FFFFFF', fontSize: 15 }}>{t("edit_profile_label5")}*</Text></View>
                            <TouchableOpacity style={[styles.input, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]} onPress={() => setOpenGender(true)}>
                                <Text style={{ color: gender !== "Choose" ? '#FFFFFF' : "#7E5D5D", fontSize: 15, textTransform: "capitalize" }}>{gender}</Text>
                                <MaterialIcons name='arrow-drop-down' color={'red'} size={40} />
                            </TouchableOpacity>
                        </View>

                    </View>



                    <TouchableOpacity style={styles.btn} onPress={updateProfileInfo}>
                        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>{t("edit_profile_button")}</Text>
                    </TouchableOpacity>

                </ScrollView>
                {
                    openDOB &&
                    <RNDateTimePicker
                        value={date}
                        mode="date"
                        maximumDate={new Date()}
                        onChange={onChangeDate}
                        minimumDate={new Date(1900, 0, 1)}
                    />
                }
                {
                    openGender &&
                    <GenderModal
                        onChooseGender={(gender: string) => {
                            setGender(gender)
                            setOpenGender(false)
                        }}
                        onCancel={() => setOpenGender(false)}
                    />
                }
            </ImageBackground>
            <FooterTab />
        </View>
    )
}

export default UpdateProfile


const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
    },
    image: {
        flex: 1,
    },
    wrapperImage: {
        width: '100%',
        height: 125,
    },
    profileImageContainer: {
        // alignSelf: 'center',
        position: 'absolute',
        bottom: -50,
        left: 20
    },
    profileImage: {
        width: 100,
        height: 100,
        borderColor: '#3C3C3C',
        borderWidth: 4,
        borderRadius: 50
    },
    editIcon: {
        position: 'absolute',
        right: -12,
        bottom: 5,
        backgroundColor: '#3C3C3C',
        padding: 5,
        borderRadius: 20,
        borderColor: '#1A1A1A',
        borderWidth: 4,
        zIndex: 9999
    },
    input: {
        height: 53,
        justifyContent: 'center',
        color: '#fff',
        fontSize: 16,
        backgroundColor: '#1A1A1A',
        borderRadius: 30,
        overflow: 'hidden',
        borderTopWidth: 0.6,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: '#57575745',
        paddingLeft: 10
    },
    btn: {
        marginHorizontal: 22, marginTop: 33, height: 53, backgroundColor: '#FF0000',
        borderRadius: 30, alignItems: 'center', justifyContent: 'center'
    }
})