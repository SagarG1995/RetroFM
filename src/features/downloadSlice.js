import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    downloads: [],
    lastPlayedAudio: null
}

export const downloadSlice = createSlice({
    name: 'downloadStore',
    initialState,
    reducers: {
        setAudioDownloads: (state, action) => {
            state.downloads = action.payload
        },
        setAudioMultipleDownloads: (state, action) => {            
            state.downloads = action.payload
        },
        setLastPlayedDownloadedAudio: (state, action) => {
            state.lastPlayedAudio = action.payload
        },
        clearDownloads: (state) => {
            state.downloads = []
            state.lastPlayedAudio = null
        }
    }

})

export const { setAudioDownloads, setAudioMultipleDownloads, setLastPlayedDownloadedAudio, clearDownloads } = downloadSlice.actions

export default downloadSlice.reducer