import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    isConnected: false,
    details: null
}

export const netInfoSlice = createSlice({
    name: "netInfo",
    initialState,
    reducers:{
        setNetConnection: (state, action) => {
            state.isConnected = action.payload;
        }
    }
})

export const {setNetConnection} = netInfoSlice.actions

export default netInfoSlice.reducer