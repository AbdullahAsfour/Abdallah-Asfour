import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { CHARACTERS } from '@/lib/egyptology/gameLogic';
import type { CharacterId } from '@/lib/egyptology/types';

// Dedicated v1beta client for Gemini 3.8 TTS speechMetadata & speechConfig
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured on the server.' },
        { status: 503 }
      );
    }

    const body = (await req.json()) as {
      text?: unknown;
      characterId?: unknown;
    };

    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    if (!rawText || rawText.length > 1200) {
      return NextResponse.json(
        { error: 'Invalid narration text length.' },
        { status: 400 }
      );
    }

    const charId: CharacterId =
      typeof body.characterId === 'string' && body.characterId in CHARACTERS
        ? (body.characterId as CharacterId)
        : 'imhotep';
    const profile = CHARACTERS[charId];

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: rawText,
              speechMetadata: {
                style: profile.voiceStyle,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: profile.voiceName,
            },
          },
        },
      },
    });

    const inlineData =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;

    if (!base64Audio) {
      return NextResponse.json(
        { error: 'No audio payload returned from Gemini TTS.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      audioBase64: base64Audio,
      mimeType: inlineData?.mimeType || 'audio/wav',
      voiceName: profile.voiceName,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to synthesize narration audio.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
