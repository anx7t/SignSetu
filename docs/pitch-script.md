# SignSetu: 5-minute pitch script

**Design for Bharat finals · Kolkata · Dec 10–12, 2026**
Speakers: **Sayan** (story, product, close) · **Ankit** (live demo as the counter staff, tech)
Props: one Android phone on a stand, facing the "patient". Laptop mirroring the phone screen on the projector.

> Pace: about 130 words a minute. Spoken parts total ~560 words, which leaves ~40 s of slack for the live demo.
> **[Brackets]** are stage directions, not spoken. ⚠️ marks a claim Ankit must confirm before the finals.

---

## 0:00 – 0:30 · Hook (Sayan)

**[Sayan stands at the phone. Silence for two seconds. Then Sayan signs "I need a doctor" in ISL, slowly, to the audience.]**

> What did I just say?
>
> Most of you don't know. And neither does the person at the hospital counter.
> I said: *"I need a doctor."*
> For a Deaf patient, that one sentence can take twenty minutes, a notepad, and a relative who had to take the day off.

## 0:30 – 1:10 · Problem (Sayan)

> More than **50 lakh Indians** live with a hearing disability. That's the 2011 Census.
> Many of them use **Indian Sign Language** every day.
>
> But walk up to an OPD registration desk, a bank counter, or a government office, and there is no interpreter. Certified ISL interpreters are rare, and none of them is sitting at counter number three.
>
> So the conversation falls back to gestures and scribbled notes. Symptoms get misunderstood. And people lose the dignity of handling their own visit.

## 1:10 – 1:40 · Solution (Sayan)

> This is **SignSetu**. *Setu* means bridge.
>
> **Every sign heard. Every word seen.**
>
> SignSetu turns **any phone on a counter** into a live, two-way interpreter.
> The patient signs, and the phone **speaks** it for the staff.
> The staff talks, and the phone **shows** it to the patient as text and a sign.
> One phone. Both directions. In English, Hindi, or Bengali.

## 1:40 – 3:30 · Live demo (Ankit at the counter, Sayan as the patient)

**[Sayan hands over. The projector shows the phone screen.]**

**Ankit:**
> I'm the registration clerk. I set the phone up once: Hospital OPD, staff language Hindi.

**[Tap Hospital → हिन्दी → tap 🔊 so the room hears the Hindi voice → "Start interpreting".]**

**Sayan (patient) signs "I have fever".**
**[Frame turns green. "Sign detected". The phone speaks the Hindi.]**

**Ankit:**
> I don't know ISL, but I just heard it. And I can see how sure the app is. If it isn't sure, it asks the patient to sign again instead of guessing.

**[Tap "Reply". Ankit speaks: "Please sit and wait." The sign card appears.]**

> And now the patient sees my reply, as text and as a sign.

**[Sayan signs "I need medicine". The phone speaks it.]**
*[Uses a phrase that already has training samples. Switch back to "Thank you" only once thank_you is recorded and recognises reliably.]*

**Ankit:**
> If the room is too noisy to speak, I tap a quick reply. Nothing ever gets stuck.

> **If anything fails on stage:** don't debug. Ankit says *"Let me show you the full visit"* and taps **Play demo instead** (or opens `/demo`). The camera screen now offers that button by itself if the model is slow to load or fails. The scripted 30-second visit runs by itself.

## 3:30 – 4:15 · How it works (Ankit)

> Three things make this work at a real counter.
>
> **One: the signs are read on the phone.** We track the hands with MediaPipe, turn the landmarks into a fingerprint of the sign, and match it with a lightweight classifier. No video ever leaves the phone. ⚠️ *[Ankit: add the real accuracy you measured, e.g. "X % on Y test signs", or leave numbers out.]*
>
> **Two: it runs on cheap phones and keeps working without a network.** The app, the hand-tracking model and the sign clips are cached on the phone after the first load, so the patient-to-staff direction works with no internet at all.
> ⚠️ *Be honest here: the staff's speech recognition uses Chrome's speech service, which normally needs internet. If a judge asks, say: "Sign to voice is fully offline. Voice to sign uses the phone's speech service; offline speech recognition is on our roadmap. Until then, staff use the one-tap replies."*
>
> **Three: it's built for the counter.** Big buttons, one-hand use, the screen never sleeps, and 20 sentences that matter most at registration: 15 patient signs and 5 staff replies.

## 4:15 – 4:45 · Impact and next steps (Sayan)

> We started where the stakes are highest: **the hospital OPD**.
> Next come **bank branches and government offices**, with the same phone and new phrase packs.
>
> Our sign clips are recorded with **Deaf ISL signers from Kolkata** ⚠️ *[only say this once the recordings are actually done]*, because a bridge should be built from both sides.
>
> The cost to a hospital is **one phone it already owns**.

## 4:45 – 5:00 · Close (Sayan)

> Today, a Deaf patient needs someone else to speak for them.
> With SignSetu, they speak for themselves.
>
> **Every sign heard. Every word seen.** Thank you.

---

## Judges' questions: prepared answers

| Likely question | Answer (short, true) |
|---|---|
| How accurate is it? | ⚠️ Ankit gives the real number and test setup. Never guess a number on stage. |
| Only 20 phrases? | "On purpose. We picked the sentences that cover a registration visit. More phrases is more training data, not new code." |
| Does it work offline? | "Sign to voice: yes, fully on the phone. Voice to sign uses the phone's speech service, so staff have one-tap replies as the offline path." |
| What about privacy? | "Camera frames are processed on the phone. No video is stored or uploaded." |
| Why not just use text? | "Many Deaf adults are more fluent in ISL than in written English or Hindi. Text alone shuts them out." |
| Who made the sign clips? | Only answer once true: name the signer or association, with their permission. |
| What does it cost? | "Nothing beyond a phone the counter already has. It runs in the browser and installs like an app." |

## Before the finals: checklist

- [ ] Ankit confirms every ⚠️ claim (accuracy, offline, privacy)
- [x] Fix the landing hero line "no internet" so it matches the offline answer above
- [ ] Sign clips recorded and cached; test once in airplane mode
- [ ] Demo phone: Hindi and Bengali voices installed (setup screen warns if missing)
- [ ] Rehearse the demo three times with a stopwatch; it must finish by 3:30
- [ ] Record the backup video of demo mode on the phone
