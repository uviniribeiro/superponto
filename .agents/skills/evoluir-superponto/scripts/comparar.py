"""Compare dois conjuntos de capturas PNG de áreas que precisam permanecer idênticas."""
import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops


def capturas(raiz):
    if not raiz.is_dir():
        raise ValueError(f"Diretório ausente: {raiz}")
    return {p.relative_to(raiz) for p in raiz.rglob("*") if p.is_file() and p.suffix.lower() == ".png"}


def comparar(antes, depois):
    if antes.samefile(depois):
        raise ValueError("Use diretórios distintos.")
    base, atual = capturas(antes), capturas(depois)
    if not base or not atual:
        raise ValueError("Faltam capturas PNG.")
    erros = 0
    for nome in sorted(base | atual):
        if nome not in base or nome not in atual:
            print(f"{nome} sem par")
            erros += 1
            continue
        a, b = antes / nome, depois / nome
        if a.samefile(b):
            raise ValueError(f"{nome} aponta para o mesmo arquivo.")
        with Image.open(a, formats=["PNG"]) as img, Image.open(b, formats=["PNG"]) as nova:
            if img.n_frames != 1 or nova.n_frames != 1:
                raise ValueError(f"{nome} requer quadros estáticos separados.")
            if img.size != nova.size:
                print(f"{nome} dimensões {img.size} → {nova.size}")
                erros += 1
                continue
            delta = ImageChops.difference(img.convert("RGBA"), nova.convert("RGBA"))
            area = delta.getbbox(alpha_only=False)
            if area:
                print(f"{nome} diferença no retângulo {area}")
                erros += 1
    print(f"{len(base & atual)} pares comparados, {erros} divergências.")
    return int(erros > 0)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("antes", type=Path)
    parser.add_argument("depois", type=Path)
    args = parser.parse_args()
    try:
        sys.exit(comparar(args.antes, args.depois))
    except (OSError, ValueError, Image.DecompressionBombError) as erro:
        parser.error(str(erro))
