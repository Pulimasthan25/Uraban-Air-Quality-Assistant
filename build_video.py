import os
import subprocess
from moviepy import ImageClip, AudioFileClip, concatenate_videoclips

SCENES = [
    {
        "id": "scene1",
        "image": "screenshot_dashboard.png",
        "text": "Welcome to AeroShield AI, an intelligent GenAI assistant designed to help families and communities navigate severe winter smog and urban air pollution."
    },
    {
        "id": "scene2",
        "image": "screenshot_dashboard.png",
        "text": "Severe smog peaks during morning and evening thermal ground inversions. AeroShield tracks the 24-hour diurnal cycle, identifying the safe midday solar mixing window when the atmosphere opens up."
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

def generate_voice_clips():
    os.makedirs("audio_temp", exist_ok=True)
    audio_paths = []
    for s in SCENES:
        out_wav = os.path.abspath(f"audio_temp/{s['id']}.wav").replace("\\", "/")
        text_clean = s["text"].replace('"', '\\"')
        ps_cmd = (
            f"Add-Type -AssemblyName System.Speech; "
            f"$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
            f"$synth.Rate = 0; "
            f"$synth.SetOutputToWaveFile('{out_wav}'); "
            f"$synth.Speak('{text_clean}'); "
            f"$synth.Dispose()"
        )
        print(f"Synthesizing voice for {s['id']}...")
        subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], check=True)
        audio_paths.append(out_wav)
    return audio_paths

def create_video(audio_paths):
    clips = []
    for i, s in enumerate(SCENES):
        wav_path = audio_paths[i]
        audio = AudioFileClip(wav_path)
        dur = audio.duration + 0.5
        
        # Load screenshot
        img = ImageClip(s["image"]).with_duration(dur).with_audio(audio)
        img = img.resized(width=1920)
        clips.append(img)
        print(f"Scene {i+1} duration: {dur:.2f}s")
        
    final = concatenate_videoclips(clips, method="compose")
    output_mp4 = "AeroShield_AI_Demo_Video.mp4"
    print("Writing MP4 video...")
    final.write_videofile(
        output_mp4,
        fps=24,
        codec="libx264",
        audio_codec="aac",
        preset="fast"
    )
    print("Video rendered successfully!")

if __name__ == "__main__":
    audio_files = generate_voice_clips()
    create_video(audio_files)
