---
title: Voice calls
description: Talk with Nod live in the app, keep talking while it works, and hear its results as they arrive.
sidebar:
  order: 1
---

Select the phone button in the chat to talk with Nod live. A fast voice model answers right away and hands your requests to Nod, which works on them in the same conversation as your typed messages.

## Before you start

- **An OpenAI API key.** Calls use OpenAI GPT-Live, even when another provider runs Nod. Add a key in **Settings → Models**. A ChatGPT plan doesn't include GPT-Live. Without a key the phone button is hidden, and **Settings → Voice & audio** says what a call needs.
- **The Nod app.** Calls work in the desktop and web app, not in Telegram or WhatsApp.
- **Spending.** OpenAI bills each call by the second, at $0.05 a minute for GPT-Live. Nod prices each call from the seconds OpenAI reports and counts it toward the monthly spending limit. **Usage** shows this month's calls, minutes and cost. Once the limit is reached, a new call doesn't start; a call in progress keeps going.

## Make a call

1. Select the phone button beside the microphone and allow microphone access. The call uses the microphone you chose for audio messages.
2. When the call connects, the chat shows that you're on a call and the voice says hello in your browser's or system's language.
3. Talk. The voice answers in the language you speak. If you chose the OpenAI **Marin** or **Cedar** voice in **Settings → Voice & audio**, the call uses it; otherwise it uses Marin.
4. Select the button again to hang up. Leaving the chat also ends the call.

While you're on a call:

- **Ask anything.** The voice keeps the conversation going and hands Nod anything that needs facts, your data, an app, the web or an action.
- **Start a task and keep talking.** When Nod replies, or a task posts a question, update or result, the voice tells you in a sentence or two and says the details are in the app. It skips a reply that only repeats what it already told you. It doesn't read out links, codes, files or long text.
- **Interrupt the voice** by talking over it. That only stops what the voice is saying.
- **Say "stop"** to stop Nod's work. Your words reach Nod as a message, and Nod stops its work as it does for a typed request. The **Stop** button keeps working during a call.

## What the chat keeps

Each request the voice hands to Nod shows in the chat as your message: what you said, as OpenAI transcribed it, not the voice's summary. Nod's replies show as usual. The voice's own small talk isn't saved, so a call never creates a second history.

## Answer confirmations by voice

When Nod needs your yes, the voice asks you its question in a few words, and your spoken answer goes to Nod like a typed reply. Nod reads it as a yes, a no or something else, as it does in [chat](/trust/approvals/#the-confirmation). The card in the app still works, and you can check the exact action there before you answer.

Your answer counts only for the newest question Nod had passed to the call before you finished speaking. A question that was waiting before the call started, or that the call never received, stays in the app. Payments need the **Approve payment** form in the app, and a spoken security code is never taken: enter codes in the app.

Speech can be misheard. For an action you can't undo, such as a permanent deletion, check the card in the app or answer there.

## How it works

```mermaid
flowchart LR
  you([You]) <-- live audio --> live[OpenAI GPT-Live]:::accent
  live -- hand-off --> server[Nod server]
  server -- your words as a message --> chat[Conversation]
  chat --> nod[Chat and tasks]
  nod -- posted replies --> server
  server -- updates as data --> live
```

The app sends your audio straight to OpenAI. The Nod server starts each call with your OpenAI key and gives the app only what it needs to connect. The key never reaches the app. If the server loses its connection to the call, it hangs the call up, so the voice doesn't keep listening while Nod can't receive your requests.

When the voice hands a request to Nod, the server takes OpenAI's transcript of what you said since the previous hand-off and posts it as your message in the app's conversation. It counts as typed: it steers work Nod is already doing, and the [trust check](/trust/approvals/) reads it as your words. Nothing the voice model says becomes your words.

While you're on a call, Nod keeps the chat's [prompt cache](/how-it-works/agent-runtime/) warm when the model supports it, so requests during the call start faster. The refreshes are recorded in **Usage**.

When a call starts, the server gives the voice up to the last 20 messages of this conversation, about 6,000 characters, so it understands what you refer to. They're sent as [untrusted data](/trust/untrusted-content/), with links removed, and code-like messages, hidden messages and messages from before you cleared the chat are left out. The voice is told they can be out of date, so it still hands Nod anything that needs current facts.

The server watches the conversation and passes each new message from Nod to the call as [untrusted data](/trust/untrusted-content/), with links removed and long text cut short.

## Related resources

- [Chat with Nod](/use/chat/)
- [Approvals and the trust check](/trust/approvals/)
- [Threads and turns](/how-it-works/threads-and-turns/)
