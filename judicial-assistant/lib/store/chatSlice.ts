import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Highlight {
  page: number;
  /** Normalised 0-1 coords (optional – computed at render time from `text` if omitted) */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  label?: string;
  /** The exact text to search for in the PDF text layer */
  text?: string;
}

export interface PdfAttachment {
  url: string;
  filename: string;
  pageCount: number;
  highlights?: Highlight[];
  thumbnailUrl?: string;
  /** Total number of highlight rects actually found in the PDF (set after rendering) */
  resolvedMatchCount?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  attachment?: PdfAttachment;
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
  previewAttachment: PdfAttachment | null;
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
  previewAttachment: null,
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
    resolveThinking(state, action: PayloadAction<{ threadId: string; content: string; attachment?: PdfAttachment }>) {
      // Use provided threadId or fall back to the currently active thread
      const threadId = action.payload.threadId || state.activeThreadId;
      const thread = state.threads.find((t) => t.id === threadId);
      if (!thread) {
        state.isThinking = false;
        return;
      }

      const message: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: action.payload.content,
        timestamp: Date.now(),
      };

      if (action.payload.attachment !== undefined) {
        message.attachment = action.payload.attachment;
      }

      thread.messages.push(message);

      state.isThinking = false;
      thread.updatedAt = Date.now();
    },
    openPreview(state, action: PayloadAction<PdfAttachment>) {
      state.previewAttachment = action.payload;
    },
    closePreview(state) {
      state.previewAttachment = null;
    },
    setResolvedMatchCount(
      state,
      action: PayloadAction<{ url: string; count: number }>
    ) {
      const { url, count } = action.payload;
      // Update every message attachment with this URL
      for (const thread of state.threads) {
        for (const msg of thread.messages) {
          if (msg.attachment?.url === url) {
            msg.attachment.resolvedMatchCount = count;
          }
        }
      }
      // Also update the open preview if it matches
      if (state.previewAttachment?.url === url) {
        state.previewAttachment.resolvedMatchCount = count;
      }
    },
  },
});

export const { selectThread, newThread, sendMessage, resolveThinking, openPreview, closePreview, setResolvedMatchCount } = chatSlice.actions;
export default chatSlice.reducer;
