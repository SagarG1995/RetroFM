import { createSlice } from '@reduxjs/toolkit'
const initialState = {
  token: null,
  user: {},
  services:{},
  emailMatch: 0,
  phoneMatch: 0,
  firstNameRedux: '',
  lastNameRedux: '',
  emailId: '',
  phoneNo: '',
  app_version: "",
  update_title: "",
  update_description : "",
  update_btn_title: "",
  payment_audio_file: "",
  payment_audio_image: "",
  payment_audio_file_time: "1:15:0",
  selectedAppLanguage: "en",
  loginOtp: ""
}

export const userSlice = createSlice({
  name: 'userauth',
  initialState,
  reducers: {
    setLoginOtp:(state, action) => {     
      state.loginOtp = action.payload
    },
    setSelectedAppLanguage: (state, action) => {
      // console.log('selected language ', action.payload);
      
      state.selectedAppLanguage = action.payload
    },
    setPaymentAudioData:(state, action) => {
      state.payment_audio_file = action.payload.payment_audio_file
      state.payment_audio_image = action.payload.payment_audio_image
      state.payment_audio_file_time = action.payload.payment_audio_file_time
    },
    setToken: (state,action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    setUser: (state,action) => {
      state.user = action.payload;
    },   
    setOnlyToken: (state,action) => {
      state.token = action.payload;
    },
    logout: (state) => {
        state.token = null;
        state.user = {};
        state.selectedAppLanguage = 'en'
    },
    setFirstStep: (state,action) => {
      state.firstName = action.payload.firstName;
      state.lastName = action.payload.lastName;
    },
    setEmailVerify: (state,action) => {
      state.emailId = action.payload.emailId;
      state.emailMatch = action.payload.emailMatch;
    },
    setPhoneVerify: (state,action) => {
      state.phoneNo = action.payload.phoneNo;
      state.phoneMatch = action.payload.phoneMatch;
    },
    setFirstNameRedux: (state,action) => {
      state.firstNameRedux = action.payload.firstNameRedux;
    },
    setLastNameRedux: (state,action) => {
      state.lastNameRedux = action.payload.lastNameRedux;
    },
    setAppVersion: (state, action) => {
      state.app_version = action.payload.app_version;
      state.update_title = action.payload.update_title;
      state.update_description = action.payload.update_description;
      state.update_btn_title = action.payload.update_btn_title;
    }
    
  },
})

// Action creators are generated for each case reducer function
export const { setLoginOtp, setPaymentAudioData , setToken, logout, setUser, setOnlyToken, setEmailVerify, setPhoneVerify, setFirstNameRedux, setLastNameRedux, setAppVersion , setSelectedAppLanguage} = userSlice.actions

export default userSlice.reducer