import asyncio
import os
import edge_tts
from moviepy import ImageClip, AudioFileClip, concatenate_videoclips

VOICE = "en-US-AndrewMultilingualNeural"

SCENES = [
    {
        "id": "scene1",
        "image": "screenshot_dashboard.png",
        "text": "Welcome to AeroShield AI, an intelligent GenAI assistant designed to help families and communities navigate severe winter smog and urban air pollution."
    },
    {
        "id": "scene2",
        "image": "screenshot_dashboard.png",
        "text": "Severe smog peaks during morning and evening thermal inversions. AeroShield AI tracks the 24-hour diurnal cycle, identifying the safe midday solar mixing window when the atmosphere opens up."
    },
    {
        "id": "scene3",
        "image": "screenshot_routines.png",
        "text": "Using Google Gemini structured JSON schemas, AeroShield generates hour-by-hour inversion-safe routines, with customized safeguards for infants, asthmatics, and seniors."
    },
    {
        "id": "scene4",
        "image": "screenshot_iaq_lab.png",
        "text": "Our Indoor Air Quality Lab features an interactive Corsi-Rosenthal box calculator, proving how a 45-dollar DIY filter delivers hospital-grade clean air delivery, saving hundreds over commercial purifiers."
    },
    {
        "id": "scene5",
        "image": "screenshot_vision.png",
        "text": "With multimodal Gemini Computer Vision, users simply upload photos of window frames or filter saturation to diagnose draft leaks and get instant physical sealing hacks."
    },
    {
        "id": "scene6",
        "image": "screenshot_impact.png",
        "text": "The Direct Impact Engine quantifies every choice: micrograms of deep-lung PM2.5 spared, equivalent cigarettes avoided, and annual carbon emissions saved through low-emission transit."
    },
    {
        "id": "scene7",
        "image": "screenshot_dashboard.png",
        "text": "AeroShield AI transforms climate anxiety into clear, daily agency. Try the live deployed application today. Thank you!"
    }
]

async def generate_speech():
    os.makedirs("audio_temp", exist_ok=True)
    audio_files = []
    for scene in SCENES:
        audio_path = f"audio_temp/{scene['id']}.mp3"
        communicate = edge_tts.Communicate(scene["text"], VOICE, rate="+3%")
        await communicate.save(audio_path)
        audio_files.append(audio_path)
        print(f"Generated audio: {audio_path}")
    return audio_files

def build_video(audio_files):
    video_clips = []
    for i, scene in enumerate(SCENES):
        audio_path = audio_files[i]
        audio_clip = AudioFileClip(audio_path)
        duration = audio_clip.duration + 0.6  # slight buffer
        
        # Create image clip matching audio length
        img_clip = ImageClip(scene["image"]).with_duration(duration).with_audio(audio_clip)
        # Resize to standard 1080p width
        img_clip = img_clip.resized(width=1920)
        video_clips.append(img_clip)
        print(f"Built video clip for {scene['id']}, duration: {duration:.2f}s")

    final_video = concatenate_videoclips(video_clips, method="compose")
    output_path = "AeroShield_AI_Demo_Video.mp4"
    print("Rendering final MP4 demo video...")
    final_video.write_videofile(
        output_path,
        fps=24,
        codec="libx264",
        audio_codec="aac",
        preset="fast"
    )
    print(f"Demo video rendered successfully: {output_path}")

async def main():
    audio_files = await generate_speech()
    build_video(audio_files)

if __name__ == "__main__":
    asyncio.run(main())
