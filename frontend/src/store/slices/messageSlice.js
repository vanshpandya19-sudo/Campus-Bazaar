import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchConversations = createAsyncThunk('messages/conversations', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/messages/conversations');
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const fetchMessages = createAsyncThunk('messages/fetch', async (userId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/messages/${userId}`);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

export const sendMessage = createAsyncThunk('messages/send', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/messages', data);
    return res.data;
  } catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const messageSlice = createSlice({
  name: 'messages',
  initialState: { conversations: [], messages: [], unreadCount: 0, loading: false, activeConversation: null },
  reducers: {
    setActiveConversation: (state, action) => { state.activeConversation = action.payload; },
    addMessage: (state, action) => { state.messages.push(action.payload); },
    setUnreadCount: (state, action) => { state.unreadCount = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.fulfilled, (state, action) => { state.conversations = action.payload.conversations; })
      .addCase(fetchMessages.pending, (state) => { state.loading = true; })
      .addCase(fetchMessages.fulfilled, (state, action) => { state.loading = false; state.messages = action.payload.messages; })
      .addCase(sendMessage.fulfilled, (state, action) => { state.messages.push(action.payload.message); });
  },
});

export const { setActiveConversation, addMessage, setUnreadCount } = messageSlice.actions;
export default messageSlice.reducer;
