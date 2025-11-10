import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  id: number | null;
  username: string;
  email: string;
  isAuthenticated: boolean;
}

const initialState: UserState = {
  id: null,
  username: '',
  email: '',
  isAuthenticated: false,
};

interface SetUserPayload {
  id: number;
  username: string;
  email: string;
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<SetUserPayload>) {
      const { id, username, email } = action.payload;
      state.id = id;
      state.username = username;
      state.email = email;
      state.isAuthenticated = true;
    },
    clearUser(state) {
      state.id = null;
      state.username = '';
      state.email = '';
      state.isAuthenticated = false;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
