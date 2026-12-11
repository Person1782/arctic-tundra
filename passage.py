"""Wrap the two field photographs with independently scrolling landscapes."""

def passage(file, figure):
    scene, anchor = {
        'eroding-coast.webp': ('coast', 'coastal-bluff'),
        'rainbow.webp': ('range', 'brooks-range'),
    }[file]
    return f'<div class="passage" id="{anchor}" data-landscape="{scene}">{figure}</div>'
