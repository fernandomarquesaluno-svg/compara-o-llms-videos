"""Monta os insumos da rodada 01; não produz vídeos ou planos de edição."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import wave

from PIL import Image, ImageDraw, ImageFont
from piper_tts import PiperVoice, SynthesisConfig

HERE = Path(__file__).resolve().parent
MATERIALS = HERE.parent / "materials"
RATE = 48000
FPS = 30
SAMPLES_PER_FRAME = RATE // FPS
DURATION_FRAMES = 120 * FPS
PAUSE_FRAMES = 8
FIGURES = {
    "semente-cultivar": ("Da imagem ao rótulo", "Uma predição para cada imagem", [
        ("Imagem", "Uma semente"), ("Classificador", "CNN ou ViT"), ("Predição", "Cultivar"),
    ]),
    "arquiteturas": ("Duas estratégias de visão", "As representações são aprendidas no treinamento", [
        ("CNN", "Filtros locais"), ("ViT", "Regiões e atenção"),
    ]),
    "particoes": ("Treino, validação e teste", "Um grupo de imagens pertence a uma só partição", [
        ("Treino", "Aprender"), ("Validação", "Ajustar"), ("Teste", "Avaliar"),
    ]),
    "protocolo": ("Um protocolo para os dois modelos", "Registre as escolhas antes de avaliar no teste", [
        ("Partições", "As mesmas"), ("Configuração", "Documentada"), ("Avaliação", "Teste reservado"),
    ]),
    "metricas": ("Qualidade, variação e custo", "Métricas propostas para o experimento", [
        ("F1 macro", "Peso igual por classe"), ("Confusão", "Erros entre classes"), ("Custo", "Tempo de treino"),
    ]),
}


def draw_figures(assets):
    font_root = Path("/usr/share/fonts/truetype/dejavu")
    regular = lambda size: ImageFont.truetype(str(font_root / "DejaVuSans.ttf"), size)
    bold = lambda size: ImageFont.truetype(str(font_root / "DejaVuSans-Bold.ttf"), size)
    pages = []
    visuals = []
    for key, (title, subtitle, boxes) in FIGURES.items():
        image = Image.new("RGB", (1200, 720), "#f2f6f5")
        draw = ImageDraw.Draw(image)
        draw.text((62, 60), title, fill="#142c35", font=bold(47))
        draw.text((62, 134), subtitle, fill="#435d63", font=regular(28))
        gap = 38
        width = (1076 - gap * (len(boxes) - 1)) // len(boxes)
        for index, (label, caption) in enumerate(boxes):
            left = 62 + index * (width + gap)
            center = left + width // 2
            draw.rounded_rectangle((left, 230, left + width, 540), radius=24, fill="#d4ebe5")
            draw.text((center, 344), label, anchor="mm", fill="#142c35", font=bold(34))
            draw.text((center, 405), caption, anchor="mm", fill="#2f5157", font=regular(26))
        draw.line((62, 610, 1138, 610), fill="#93aca6", width=2)
        draw.text((62, 640), f"ID: {key}  •  Esquema conceitual", fill="#435d63", font=regular(22))
        image.save(assets / (key + ".png"), optimize=True)
        pages.append(image)
        visuals.append({"id": key, "file": key + ".png", "alt": f"{title}. {subtitle}.",
                        "credit": "Diagrama original do estudo"})
    pages[0].save(assets / "referencia-visual.pdf", save_all=True, append_images=pages[1:],
                  resolution=110, title="Referência visual da rodada 01")
    return visuals


def read_script():
    entries = []
    paragraphs = []
    for row in (HERE / "cenas.tsv").read_text().splitlines():
        title, visual, *sentences = row.split("\t")
        paragraphs.append(" ".join(sentences))
        entries.extend((title, visual, sentence) for sentence in sentences)
    script = (HERE / "roteiro.md").read_text()
    assert script.split("## Narração\n\n")[1].split("\n\n## Referências")[0].splitlines() == [
        f"{index}. {value}" for index, value in enumerate(paragraphs, 1)
    ], "O roteiro e o texto da narração divergem."
    return entries


def render_speech(entries, model, assets):
    voice = PiperVoice.load(model)
    settings = SynthesisConfig(noise_scale=0, noise_w_scale=0)
    cues = []
    with TemporaryDirectory() as directory:
        segments = []
        for index, (_, _, sentence) in enumerate(entries):
            segment = Path(directory) / f"{index}.wav"
            with wave.open(str(segment), "wb") as audio:
                voice.synthesize_wav(sentence, audio, syn_config=settings)
            with wave.open(str(segment), "rb") as audio:
                segments.append((segment, audio.getnframes() / audio.getframerate()))
        speech_budget = (DURATION_FRAMES - len(entries) * (PAUSE_FRAMES + 1) - FPS) / FPS
        speed = sum(seconds for _, seconds in segments) / speech_budget
        if not 0.80 <= speed <= 1.18:
            raise ValueError(f"Ritmo fora da faixa recomendada para os 120 s, velocidade necessária: {speed:.3f}x")

        with wave.open(str(assets / "narracao.wav"), "wb") as output:
            output.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
            start = 0
            for (title, visual, sentence), (segment, _) in zip(entries, segments, strict=True):
                pcm = subprocess.check_output([
                    "ffmpeg", "-v", "error", "-i", str(segment), "-af",
                    f"atempo={speed:.8f},aresample={RATE},volume=0.82",
                    "-f", "s16le", "-",
                ])
                speech_frames = (len(pcm) // 2 + SAMPLES_PER_FRAME - 1) // SAMPLES_PER_FRAME
                end = start + speech_frames + PAUSE_FRAMES
                caption = sentence.replace("Cê Ene Ene", "CNN").replace("Vit,", "ViT,").replace("F um", "F1")
                cues.append({"startFrame": start, "endFrame": end, "title": title,
                             "caption": caption, "visualId": visual})
                output.writeframesraw(pcm + bytes((end - start) * SAMPLES_PER_FRAME * 2 - len(pcm)))
                start = end
            remaining = DURATION_FRAMES - start
            if remaining < 0:
                raise ValueError("As frases excederam 120 s")
            if remaining:
                last_title, last_visual, _ = entries[-1]
                cues.append({"startFrame": start, "endFrame": DURATION_FRAMES,
                             "title": last_title, "caption": "", "visualId": last_visual})
                output.writeframesraw(bytes(remaining * SAMPLES_PER_FRAME * 2))
    print(f"Ritmo aplicado: {speed:.3f}x. Narração e pausas até {start / FPS:.2f} s.")
    return cues


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, required=True)
    options = parser.parse_args()
    assets = MATERIALS / "assets"
    assets.mkdir(exist_ok=True)
    entries = read_script()
    visuals = draw_figures(assets)
    cues = render_speech(entries, options.model, assets)
    (MATERIALS / "brief.json").write_text(
        json.dumps({"visuals": visuals, "cues": cues}, ensure_ascii=False, indent=2) + "\n"
    )
    shutil.copyfile(HERE / "roteiro.md", MATERIALS / "script.md")


if __name__ == "__main__":
    main()
