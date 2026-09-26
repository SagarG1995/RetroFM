import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    // currentSongIndex: 0,
    // currentSongData: null,
    isPlayingAudioOrTrailer: null,  // audio, trailer ,null
    currentAudioData: {
        currentSongIndex: "",
        currentSongData: null,
        currentStoryId: "",
        currentEpisodes: []
    },
    episodes: [],
    trailerAudioData: null
}

/**
 * currentAudioData - 
 * currentSongIndex
 * currentSongData
 * episodes
 * currentStoryId 
 */

export const audioSlice = createSlice({
    name: 'audioStore',
    initialState,
    reducers: {
        setCurrentAudioData: (state, action) => {
            state.currentAudioData = action.payload
        },
        setIsPlayingAudioOrTrailer: (state, action) => {
            state.isPlayingAudioOrTrailer = action.payload
        },
        setEpisodes: (state, action) => {
            state.episodes = action.payload
        },
        setTrailerAudioData: (state, action) => {
            state.trailerAudioData = action.payload
        },
        clearCurrentSongData: (state) => {
            state.currentAudioData = {
                currentSongIndex: "",
                currentSongData: null,
                currentStoryId: "",
                currentEpisodes: []
            }
        }
    },
})

// Action creators are generated for each case reducer function
export const { setCurrentAudioData,setIsPlayingAudioOrTrailer, setEpisodes, setTrailerAudioData, clearCurrentSongData } = audioSlice.actions

export default audioSlice.reducer