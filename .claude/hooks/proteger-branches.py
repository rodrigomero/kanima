#!/usr/bin/env python3
"""Hook PreToolUse (Bash): impede commit e push direto nas branches `dev` e `main`.

Fluxo do Kanima: cada tarefa sai da `dev` numa branch `<nome-do-dev>/<assunto>` e
volta por pull request; a `main` só recebe a `dev` por PR. Saída 2 bloqueia o comando
e a mensagem em stderr volta para o Claude.
"""

import json
import os
import re
import shlex
import subprocess
import sys

PROTEGIDAS = {"dev", "main"}


def branch_atual(pasta: str) -> str:
    try:
        return subprocess.run(
            ["git", "-C", pasta, "branch", "--show-current"],
            capture_output=True, text=True, timeout=5,
        ).stdout.strip()
    except Exception:
        return ""


def args_do_git(trecho: str, sub: str):
    """(pasta do -C, argumentos depois de `git [opções] <sub>`), ou None se não é esse comando."""
    try:
        partes = shlex.split(trecho)
    except ValueError:
        partes = trecho.split()
    for i, p in enumerate(partes):
        if p == "git" or p.endswith("/git"):
            resto = partes[i + 1:]
            j, pasta = 0, None
            while j < len(resto) and resto[j].startswith("-"):
                if resto[j] == "-C" and j + 1 < len(resto):
                    pasta = resto[j + 1]
                j += 2 if resto[j] in ("-C", "-c") else 1
            if j < len(resto) and resto[j] == sub:
                return pasta, resto[j + 1:]
    return None


def destinos_do_push(args):
    """Branches de destino nomeadas no push (ignora opções e o nome do remoto)."""
    posicionais = [a for a in args if not a.startswith("-")]
    refspecs = posicionais[1:]  # o primeiro é o remoto
    return [r.lstrip("+").split(":")[-1].removeprefix("refs/heads/") for r in refspecs]


def motivo(comando: str, pasta: str):
    for trecho in re.split(r"&&|\|\||;|\||\n", comando):
        cd = re.match(r"\s*cd\s+(\S+)\s*$", trecho)
        if cd:  # acompanha os `cd` do comando para saber em que repositório ele roda
            pasta = os.path.join(pasta, os.path.expanduser(cd.group(1).strip("'\"")))
            continue
        achou = args_do_git(trecho, "commit")
        if achou is not None:
            branch = branch_atual(os.path.join(pasta, achou[0] or "."))
            if branch in PROTEGIDAS:
                return f"commit direto na `{branch}`"
        achou = args_do_git(trecho, "push")
        if achou is None:
            continue
        branch = branch_atual(os.path.join(pasta, achou[0] or "."))
        args = achou[1]
        destinos = destinos_do_push(args)
        if any(d in PROTEGIDAS for d in destinos):
            apagando = "--delete" in args or "-d" in args
            return "apagar a `dev` ou a `main`" if apagando else "push direto na `dev` ou na `main`"
        if not destinos and branch in PROTEGIDAS:
            return f"push direto na `{branch}`"
    return None


def main() -> int:
    try:
        dados = json.load(sys.stdin)
    except Exception:
        return 0
    comando = (dados.get("tool_input") or {}).get("command") or ""
    if "git" not in comando:
        return 0
    m = motivo(comando, dados.get("cwd") or os.getcwd())
    if m:
        print(
            f"Bloqueado pelo fluxo dev/main do Kanima: {m}. "
            "Crie uma branch `<nome-do-dev>/<assunto>` a partir da `dev` e abra um PR "
            "(para publicar, PR `dev` → `main`). Veja o CLAUDE.md.",
            file=sys.stderr,
        )
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
