import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  banner: null,
  upcomingEvents: Object | null,
  isPlayingLive: false,
  payment_audio_file: "",
  payment_audio_image: "",
  payment_audio_file_time: "1:15:0",
}

export const saturdayNightSlice = createSlice({
  name: 'saturdayNight',
  initialState,
  reducers: {
    setBanner: (state, action) => {
      state.banner = action.payload;
    },
    setSaturdayNightPaymentAudioData: (state, action) => {
      state.payment_audio_file = action.payload.payment_audio_file
      state.payment_audio_image = action.payload.payment_audio_image
      state.payment_audio_file_time = action.payload.payment_audio_file_time
    },
    setUpcomingEvents: (state, action) => {
      state.upcomingEvents = action.payload;
    },
    setIsPlayingLive: (state, action) => {
      state.isPlayingLive = action.payload;
    }
  },
})

// Action creators are generated for each case reducer function
export const { setBanner, setSaturdayNightPaymentAudioData, setUpcomingEvents, setIsPlayingLive } = saturdayNightSlice.actions

export default saturdayNightSlice.reducer