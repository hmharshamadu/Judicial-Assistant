import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface ChatThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface ChatState {
  threads: ChatThread[];
  activeThreadId: string | null;
  isThinking: boolean;
}

const seedThreads: ChatThread[] = [
  {
    id: "t1",
    title: "Analyze Why First-Time Users Drop Off During Onboarding",
    updatedAt: Date.now() - 1000 * 60 * 60 * 2,
    messages: [],
  },
  {
    id: "t2",
    title: "Identify Core User Pain Points from Interviews",
    updatedAt: Date.now() - 1000 * 60 * 60 * 24,
    messages: [],
  },
  {
    id: "t3",
    title: "Translate Raw User Feedback into Actionable Insights",
    updatedAt: Date.now() - 1000 * 60 * 60 * 48,
    messages: [],
  },
];

const initialState: ChatState = {
  threads: seedThreads,
  activeThreadId: null,
  isThinking: false,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    selectThread(state, action: PayloadAction<string>) {
      state.activeThreadId = action.payload;
    },
    newThread(state) {
      const id = crypto.randomUUID();
      state.threads.unshift({
        id,
        title: "New conversation",
        updatedAt: Date.now(),
        messages: [],
      });
      state.activeThreadId = id;
    },
    sendMessage(state, action: PayloadAction<{ threadId?: string; content: string }>) {
      let threadId = action.payload.threadId ?? state.activeThreadId;

      // Lazily create a thread if none is active
      if (!threadId) {
        threadId = crypto.randomUUID();
        state.threads.unshift({
          id: threadId,
          title: action.payload.content.slice(0, 60),
          updatedAt: Date.now(),
          messages: [],
        });
        state.activeThreadId = threadId;
      }

      const thread = state.threads.find((t) => t.id === threadId);
      if (!thread) return;

      thread.messages.push({
        id: crypto.randomUUID(),
        role: "user",
        content: action.payload.content,
        timestamp: Date.now(),
      });

      // Show thinking state
      state.isThinking = true;

      thread.updatedAt = Date.now();

      // Bump first-message thread title to the user prompt
      if (thread.title === "New conversation" || !thread.title) {
        thread.title = action.payload.content.slice(0, 60);
      }
    },
    resolveThinking(state, action: PayloadAction<{ threadId: string; content: string }>) {
      // Use provided threadId or fall back to the currently active thread
      const threadId = action.payload.threadId || state.activeThreadId;
      const thread = state.threads.find((t) => t.id === threadId);
      if (!thread) {
        state.isThinking = false;
        return;
      }

      thread.messages.push({
        id: crypto.randomUUID(),
        role: "assistant",
        content: action.payload.content,
        timestamp: Date.now(),
      });

      state.isThinking = false;
      thread.updatedAt = Date.now();
    },
  },
});

export const { selectThread, newThread, sendMessage, resolveThinking } = chatSlice.actions;
export default chatSlice.reducer;
