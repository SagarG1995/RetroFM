import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    isConnected: false,
    products: null
}

export const inAppSlice = createSlice({
    name: "inApp",
    initialState,
    reducers:{
        setStoreConnection: (state, action) => {
            state.isConnected = action.payload;
        },
        setStoreProducts: (state, action) => {
            state.products = action.payload;
        }
    }
})

export const {setStoreConnection, setStoreProducts} = inAppSlice.actions

export default inAppSlice.reducer