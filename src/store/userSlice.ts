import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface User {
  token: string;
  role: string;
  username: string;
  userId: string;
}

interface UserState {
  user: User | null;
}

const userSlice = createSlice({
  name: "user",
  initialState: {
    user: null,
  } as UserState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;