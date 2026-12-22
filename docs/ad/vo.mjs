import { EdgeTTS } from 'node-edge-tts';
const lines = [
 "Planning a trip shouldn't feel like filling out a tax form.",
 "So we made it simple. Just... say it.",
 "Six friends. Goa. Three nights. A pool, near the beach. Under five thousand a night.",
 "StayAI finds the stays that actually fit... and tells you why.",
 "Rules rank them. A I explains. Nothing made up.",
 "StayAI. Describe the trip. Get the stay."
];
for (let i = 0; i < lines.length; i++) {
  const t = new EdgeTTS({ voice: 'en-US-AndrewMultilingualNeural', lang: 'en-US', outputFormat: 'audio-24khz-96kbitrate-mono-mp3', rate: '-4%', pitch: '-2Hz', timeout: 30000 });
  await t.ttsPromise(lines[i], `audio/vo${i + 1}.mp3`);
  console.log('ok', i + 1);
}
