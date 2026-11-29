import os
import subprocess
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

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

def generate_voice():
    os.makedirs("audio_temp", exist_ok=True)
    os.makedirs("video_parts", exist_ok=True)
    for s in SCENES:
        wav_path = os.path.abspath(f"audio_temp/{s['id']}.wav").replace("\\", "/")
        if not os.path.exists(wav_path):
            text_clean = s["text"].replace('"', '\\"')
            ps_cmd = (
                f"Add-Type -AssemblyName System.Speech; "
                f"$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
                f"$synth.Rate = 0; "
                f"$synth.SetOutputToWaveFile('{wav_path}'); "
                f"$synth.Speak('{text_clean}'); "
                f"$synth.Dispose()"
            )
            subprocess.run(["powershell", "-NoProfile", "-Command", ps_cmd], check=True)
    print("Voice files ready.")

def render_scene_clips():
    concat_list = []
    for s in SCENES:
        img = s["image"]
        wav = f"audio_temp/{s['id']}.wav"
        part_mp4 = f"video_parts/{s['id']}.mp4"
        
        # Native ffmpeg command to create video from still image + audio
        cmd = [
            FFMPEG,
            "-loop", "1",
            "-i", img,
            "-i", wav,
            "-c:v", "libx264",
            "-tune", "stillimage",
            "-c:a", "aac",
            "-b:a", "192k",
            "-pix_fmt", "yuv420p",
            "-vf", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2",
            "-shortest",
            "-y",
            part_mp4
        ]
        print(f"Rendering {part_mp4} with native ffmpeg...")
        subprocess.run(cmd, check=True)
        concat_list.append(f"file '{os.path.abspath(part_mp4).replace(os.sep, '/')}'")

    list_txt = "video_parts/concat_list.txt"
    with open(list_txt, "w") as f:
        f.write("\n".join(concat_list))

    final_mp4 = "AeroShield_AI_Demo_Video.mp4"
    print("Merging into final AeroShield_AI_Demo_Video.mp4...")
    merge_cmd = [
        FFMPEG,
        "-f", "concat",
        "-safe", "0",
        "-i", list_txt,
        "-c", "copy",
        "-y",
        final_mp4
    ]
    subprocess.run(merge_cmd, check=True)
    print("FINISHED! Video saved at:", os.path.abspath(final_mp4))

if __name__ == "__main__":
    generate_voice()
    render_scene_clips()
