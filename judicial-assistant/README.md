# Judicial Assistant

AI-powered legal research, case briefs, and document drafting — built with Next.js 14, React 18, TypeScript, Redux Toolkit, Tailwind CSS, and shadcn/ui.

## ✨ Features

- 🔐 **Login screen** — two-column layout with feature highlights, holographic orb, and Google sign-in.
- 📂 **Cases dashboard** — open by case number or pick from recent cases (color-coded folders + category tags).
- 💬 **Chat workspace** — collapsible sidebar with recent chats, model picker, attach + deep research, and a holographic welcome state.
- 🎨 **Live theme customization** — open the right-side **Theme Panel** to change:
  - Light / dark mode
  - 5 color presets (Navy, Indigo, Emerald, Rose, Amber)
  - 6 font families (Plus Jakarta, Inter, Poppins, Manrope, DM Sans, Playfair)
  - Base font size (12 – 20 px)
  - Border radius (0 – 1.5 rem)
- 💾 **Persisted preferences** — theme + auth state survive reloads via `redux-persist`.

## 🛠 Tech Stack

- Next.js 14 (App Router)
- React 18 + TypeScript
- Redux Toolkit + redux-persist
- Tailwind CSS with CSS-variable-driven theming
- shadcn/ui primitives (Button, Input, Card, Sheet, Slider, Tooltip, Dropdown Menu)
- lucide-react icons

## 🚀 Getting Started

```bash
# install dependencies
npm install

# run the dev server
npm run dev
```

Then open <http://localhost:3000>. You'll be redirected to `/login` — enter any email/password to continue.

## 📁 Project Structure

```
judicial-assistant/
├── app/
│   ├── globals.css           # Tailwind + theme variables
│   ├── layout.tsx            # Root layout (loads Google fonts)
│   ├── page.tsx              # Auth-aware redirect
│   ├── providers.tsx         # Redux + ThemeProvider + ThemePanel
│   ├── login/page.tsx        # Login screen (image 1)
│   ├── cases/page.tsx        # Cases dashboard (image 3)
│   └── chat/[id]/page.tsx    # Chat workspace (image 2)
├── components/
│   ├── ui/                   # shadcn primitives
│   ├── common/               # Logo, Orb
│   ├── layout/               # ChatSidebar, Toolbar
│   ├── theme/                # ThemeProvider, ThemePanel
│   ├── login/                # LoginForm
│   ├── cases/                # CaseList
│   └── chat/                 # ChatInput, WelcomeScreen, ChatThreadView
├── lib/
│   ├── utils.ts              # cn() helper
│   └── store/                # Redux slices: theme, auth, cases, chat
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## 🎨 Theme Customization

Click the **palette icon** in the toolbar (visible on every page) to open the right-side panel. All changes apply instantly via CSS custom properties on `:root`, and your selections are persisted across sessions.

You can extend the available presets in `lib/store/themeSlice.ts` — add entries to `colorPresets` or `fontFamilyOptions` and they'll show up in the panel automatically.

## 📝 Notes

The login flow is mocked — any email/password combination will sign you in (the auth state is stored in Redux). To wire it up to a real backend, replace the mock dispatch in `components/login/LoginForm.tsx` with your auth API call.
