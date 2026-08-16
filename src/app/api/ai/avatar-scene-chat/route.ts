import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export async function POST(req: NextRequest) {
  try {
    const { message, avatarUrl, accountId } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Instruction message is required' }, { status: 400 });
    }

    const avatarsDir = path.join(process.cwd(), 'public', 'assets', 'avatars');
    fs.mkdirSync(avatarsDir, { recursive: true });

    const userPromptClean = message.trim();
    const geminiKey = process.env.GEMINI_API_KEY || '';

    // 1. Use Gemini 2.5 Flash with the user's API key to formulate a strict candid documentary photographic prompt
    let photographicPrompt = '';
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Convert this user scene/pose request: "${userPromptClean}" into a 1-sentence prompt for an unretouched real candid DSLR photograph of a 28-year-old South Asian man with short styled dark hair, neat light stubble, wearing a light blue button-down shirt. The photo must look 100% like a real human photograph captured with a camera in an authentic room, with natural skin texture and real hands. Do NOT use fantasy, anime, 3D, CGI, or illustration words. Return ONLY the prompt sentence without quotes or intro.`
                  }
                ]
              }
            ]
          })
        }
      );

      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        const generatedPrompt = geminiData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (generatedPrompt) {
          photographicPrompt = `${generatedPrompt}, 85mm portrait photography, natural skin pores, realistic fingers, zero airbrush, zero anime, zero 3D CGI`;
          console.log('[AvatarSceneChat] Gemini 2.5 Flash generated prompt:', photographicPrompt);
        }
      }
    } catch (e: any) {
      console.warn('[AvatarSceneChat] Gemini enhancement fallback:', e.message);
    }

    if (!photographicPrompt) {
      photographicPrompt = (
        `Unretouched candid documentary photograph of an everyday 28yo South Asian man with short dark hair and natural stubble wearing a light blue cotton shirt, ` +
        `${userPromptClean}, ` +
        `looking directly at camera, 85mm lens, natural studio lighting, real human photo, natural skin pores, realistic fingers, zero airbrush, zero CGI, zero anime, zero 3D render`
      );
    }

    const safePrompt = encodeURIComponent(photographicPrompt);
    const seed = Math.floor(Math.random() * 900000) + 100000;
    
    // Generate real photograph with FLUX
    const imageUrl = `https://image.pollinations.ai/prompt/${safePrompt}?model=flux&width=768&height=1024&nologo=true&seed=${seed}`;

    console.log(`[AvatarSceneChat] Fetching photorealistic scene (seed: ${seed})...`);
    const res = await fetch(imageUrl);

    if (!res.ok) {
      throw new Error(`Failed to generate scene image: ${res.statusText}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const outputFileName = `custom_scene_chat_${accountId || 'user'}_${Date.now()}.jpg`;
    const outputAbsPath = path.join(avatarsDir, outputFileName);
    fs.writeFileSync(outputAbsPath, buffer);

    const outputPublicUrl = `/assets/avatars/${outputFileName}`;
    console.log(`[AvatarSceneChat] Saved custom avatar photo to: ${outputPublicUrl}`);

    const reply = `I've generated a real candid photograph matching your exact avatar features (short dark hair, light blue shirt, neat stubble) with your instruction: "${userPromptClean}".`;

    return NextResponse.json({
      success: true,
      reply,
      imageUrl: outputPublicUrl,
      prompt: message,
    });
  } catch (error: any) {
    console.error('[AvatarSceneChat] Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate avatar scene' }, { status: 500 });
  }
}
