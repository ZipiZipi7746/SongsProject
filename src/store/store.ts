import { configureStore } from "@reduxjs/toolkit";
import songsReducer from "./songsSlice";
import recommendationsReducer from "./recommendationsSlice";
import historyReducer from "./historySlice";
import userReducer from "./userSlice";


export const store = configureStore({
  reducer: {
    songs: songsReducer,
    recommendations: recommendationsReducer,
    history: historyReducer,
    user: userReducer,
  },
});


export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;