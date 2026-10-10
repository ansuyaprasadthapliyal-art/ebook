"""
Liréa E-Book Converter with Docling
Converts any PDF book into clean, structured Liréa reader JSON.
Removes headers, footers, page numbers, and parses true chapters and paragraphs.

Usage:
    python convert_book_with_docling.py "path/to/book.pdf" "books/book-custom.json"
"""

import sys
import os
import re
import json
from pathlib import Path

def convert_pdf_to_lirea_json(pdf_path, output_json_path, book_id=None, book_title=None, book_author=None):
    from docling.document_converter import DocumentConverter

    print(f"[*] Initializing Docling AI parser on: {pdf_path}")
    converter = DocumentConverter()
    result = converter.convert(pdf_path)

    print("[*] Extracting clean Markdown representation...")
    markdown_text = result.document.export_to_markdown()

    # Derive titles if not provided
    if not book_title:
        base_name = Path(pdf_path).stem.replace('_', ' ').replace('-', ' ')
        book_title = base_name.title()

    if not book_id:
        slug = re.sub(r'[^a-z0-9]+', '-', book_title.lower()).strip('-')
        book_id = f"book-{slug}"

    if not book_author:
        book_author = "Liréa Curated Edition"

    print(f"[*] Splitting chapters for: {book_title} (ID: {book_id})")
    
    # Split by Markdown headings (# or ##)
    heading_pattern = re.compile(r'^(#{1,3})\s+(.+)$', re.MULTILINE)
    matches = list(heading_pattern.finditer(markdown_text))

    chapters = []
    if not matches:
        # Fallback to single chapter or paragraph split
        raw_paras = [p.strip() for p in markdown_text.split('\n\n') if p.strip()]
        chapters.append({
            "id": "chap-1",
            "title": "Complete Edition",
            "paragraphs": raw_paras
        })
    else:
        for i, match in enumerate(matches):
            chap_title = match.group(2).strip()
            start_pos = match.end()
            end_pos = matches[i + 1].start() if i + 1 < len(matches) else len(markdown_text)
            chap_body = markdown_text[start_pos:end_pos].strip()

            paras = [p.strip() for p in chap_body.split('\n\n') if p.strip()]
            if not paras:
                paras = [f"Beginning of {chap_title}"]

            chapters.append({
                "id": f"chap-{i + 1}",
                "title": chap_title,
                "paragraphs": paras
            })

    book_data = {
        "id": book_id,
        "title": book_title,
        "author": book_author,
        "category": "Curated",
        "isPaid": False,
        "chapters": chapters
    }

    os.makedirs(os.path.dirname(os.path.abspath(output_json_path)), exist_ok=True)
    with open(output_json_path, 'w', encoding='utf-8') as f:
        json.dump(book_data, f, indent=2, ensure_ascii=False)

    print(f"[+] Successfully converted {len(chapters)} chapters to: {output_json_path}")
    return book_data

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python convert_book_with_docling.py <input.pdf> [output.json]")
        sys.exit(1)

    in_pdf = sys.argv[1]
    out_json = sys.argv[2] if len(sys.argv) > 2 else f"books/{Path(in_pdf).stem}.json"
    convert_pdf_to_lirea_json(in_pdf, out_json)
