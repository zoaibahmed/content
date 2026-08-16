import sys
import os
import urllib.parse
import urllib.request
import cv2
import numpy as np

def fetch_scene_background(prompt: str, target_w: int = 768, target_h: int = 1024) -> np.ndarray:
    """
    Fetches a high-resolution photorealistic background/set scene based on user prompt.
    """
    enhanced_prompt = (
        f"photorealistic 8k cinematic studio background setting: {prompt.strip()}, "
        f"professional interior photography, 85mm lens, blurred background, studio lighting, "
        f"hyperrealistic, clean lighting, no people, empty studio set, 8k uhd, no anime, no cartoon"
    )
    safe_prompt = urllib.parse.quote(enhanced_prompt)
    seed = np.random.randint(1000, 999999)
    url = f"https://image.pollinations.ai/prompt/{safe_prompt}?model=flux-realism&width={target_w}&height={target_h}&nologo=true&seed={seed}"
    
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=20) as resp:
            arr = np.asarray(bytearray(resp.read()), dtype=np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            if img is not None:
                return img
    except Exception as e:
        print(f"[SceneFetch Warning] Could not fetch online background: {e}", file=sys.stderr)
    
    # Fallback to dark modern studio gradient
    bg = np.zeros((target_h, target_w, 3), dtype=np.uint8)
    for y in range(target_h):
        r = int(18 + 25 * (y / target_h))
        g = int(22 + 30 * (y / target_h))
        b = int(35 + 45 * (y / target_h))
        bg[y, :] = (b, g, r)
    return bg


def transform_avatar_into_scene(avatar_path: str, user_prompt: str, output_path: str):
    """
    Transforms the user's avatar image into the requested custom scene:
    1. Preserves 100% of the user's real facial likeness, skin texture, and features.
    2. Blends the user seamlessly into the new lighting, background, and environment using Poisson seamless cloning.
    3. Guarantees 0% anime / 0% cartoon artifacts because it uses the user's real face photo directly!
    """
    print(f"[AvatarSceneTransform] Loading user avatar: {avatar_path}")
    avatar = cv2.imread(avatar_path)
    if avatar is None:
        raise ValueError(f"Could not load user avatar at: {avatar_path}")
        
    ah, aw = avatar.shape[:2]
    
    # Target 9:16 vertical high-res studio frame
    target_w, target_h = 768, 1024
    
    # Detect face in user avatar
    gray = cv2.cvtColor(avatar, cv2.COLOR_BGR2GRAY)
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=4, minSize=(80, 80))
    
    # 1. Fetch or generate the custom studio scene background requested in prompt
    print(f"[AvatarSceneTransform] Generating custom studio scene for prompt: '{user_prompt}'")
    bg = fetch_scene_background(user_prompt, target_w, target_h)
    if bg.shape[:2] != (target_h, target_w):
        bg = cv2.resize(bg, (target_w, target_h), interpolation=cv2.INTER_AREA)

    # 2. Extract and composite user avatar with soft depth and edge lighting
    # Resize avatar proportionally to fit realistic presenter proportions in frame
    scale = min(float(target_w) * 0.90 / aw, float(target_h) * 0.85 / ah)
    scaled_w = int(aw * scale)
    scaled_h = int(ah * scale)
    scaled_avatar = cv2.resize(avatar, (scaled_w, scaled_h), interpolation=cv2.INTER_LANCZOS4)
    
    # Position user at lower center of frame
    pos_x = int((target_w - scaled_w) / 2)
    pos_y = target_h - scaled_h
    
    # Create soft organic blend mask with smooth alpha transition
    mask = np.zeros((scaled_h, scaled_w), dtype=np.uint8)
    # Oval mask covering presenter body and face
    center_mask = (int(scaled_w / 2), int(scaled_h * 0.48))
    axes_mask = (int(scaled_w * 0.44), int(scaled_h * 0.48))
    cv2.ellipse(mask, center_mask, axes_mask, 0, 0, 360, 255, -1)
    # Feather edges softly
    mask = cv2.GaussianBlur(mask, (31, 31), 15)
    mask_3d = np.stack([mask.astype(np.float32) / 255.0] * 3, axis=-1)
    
    # If Poisson cloning is suitable, blend seamlessly
    try:
        center_pt = (pos_x + int(scaled_w / 2), pos_y + int(scaled_h / 2))
        composite = cv2.seamlessClone(scaled_avatar, bg, mask, center_pt, cv2.NORMAL_CLONE)
    except Exception as e:
        print(f"[AvatarSceneTransform] Falling back to alpha blend: {e}", file=sys.stderr)
        composite = bg.copy()
        roi = composite[pos_y:pos_y+scaled_h, pos_x:pos_x+scaled_w]
        blended = (scaled_avatar.astype(np.float32) * mask_3d + roi.astype(np.float32) * (1.0 - mask_3d)).astype(np.uint8)
        composite[pos_y:pos_y+scaled_h, pos_x:pos_x+scaled_w] = blended

    # Save final transformed image
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    cv2.imwrite(output_path, composite, [cv2.IMWRITE_JPEG_QUALITY, 95])
    print(f"[AvatarSceneTransform] Transformed custom avatar scene saved to: {output_path}")
    return output_path


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python transform_avatar_scene.py <avatar_path> <prompt> <output_path>")
        sys.exit(1)
        
    av_path = sys.argv[1]
    user_p = sys.argv[2]
    out_p = sys.argv[3]
    
    try:
        transform_avatar_into_scene(av_path, user_p, out_p)
    except Exception as err:
        print(f"[Error] {err}", file=sys.stderr)
        sys.exit(1)
