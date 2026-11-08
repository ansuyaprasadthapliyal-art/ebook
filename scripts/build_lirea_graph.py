import os
import sys
import json
from pathlib import Path

from graphify.extract import extract
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json, to_html

def main():
    root = Path('.').resolve()
    out_dir = root / 'graphify-out'
    out_dir.mkdir(parents=True, exist_ok=True)

    print("🔍 Discovering Liréa application source files...")
    
    # Target core code architecture files (excluding huge text book catalog data)
    code_files = []
    
    # Root source files
    for root_file in ['app.js', 'cover_engine.js', 'vite.config.js']:
        p = root / root_file
        if p.exists():
            code_files.append(p)
            
    # Modular application directory (src/)
    src_dir = root / 'src'
    if src_dir.exists():
        for ext in ['*.js', '*.mjs']:
            code_files.extend(list(src_dir.rglob(ext)))

    # Scripts directory
    scripts_dir = root / 'scripts'
    if scripts_dir.exists():
        for ext in ['*.js', '*.mjs', '*.py']:
            code_files.extend(list(scripts_dir.glob(ext)))

    # Deduplicate & sort
    code_files = sorted(list(set(code_files)))
    print(f"📦 Collected {len(code_files)} architectural code files across Liréa:")
    for f in code_files[:10]:
        print(f"   • {f.relative_to(root)}")
    if len(code_files) > 10:
        print(f"   ... and {len(code_files) - 10} more files")

    print("\n⚡ Extracting AST (Abstract Syntax Tree) relationships via Tree-sitter...")
    ast_result = extract(code_files, cache_root=root, root=root)
    ast_path = out_dir / '.graphify_ast.json'
    ast_path.write_text(json.dumps(ast_result, indent=2, ensure_ascii=False), encoding='utf-8')
    
    node_count = len(ast_result.get('nodes', []))
    edge_count = len(ast_result.get('edges', []))
    print(f"✅ AST Extracted: {node_count:,} nodes and {edge_count:,} edges.")

    extract_data = {
        'nodes': ast_result.get('nodes', []),
        'edges': ast_result.get('edges', []),
        'hyperedges': [],
        'input_tokens': 0,
        'output_tokens': 0
    }
    (out_dir / '.graphify_extract.json').write_text(json.dumps(extract_data, indent=2, ensure_ascii=False), encoding='utf-8')

    print("\n🧠 Building NetworkX Graph & resolving connections...")
    G = build_from_json(extract_data, root=str(root), directed=False)
    if G.number_of_nodes() == 0:
        print("❌ Error: Graph is empty.")
        sys.exit(1)

    print(f"   Graph populated with {G.number_of_nodes():,} nodes, {G.number_of_edges():,} connections.")

    print("\n🧩 Running Leiden Community Detection & Subsystem Partitioning...")
    communities = cluster(G)
    cohesion = score_all(G, communities)
    print(f"   Detected {len(communities)} architectural communities/subsystems.")

    print("\n🌟 Identifying God Nodes & Key Structural Bridges...")
    gods = god_nodes(G)
    surprises = surprising_connections(G, communities)
    labels = {cid: f"Subsystem {cid}" for cid in communities}
    questions = suggest_questions(G, communities, labels)

    print(f"   Found {len(gods)} central god nodes.")
    for g in gods[:5]:
        print(f"     ⭐ {g.get('name', g.get('id'))} (degree: {g.get('degree', 0)})")

    # Export graph.json
    json_path = out_dir / 'graph.json'
    to_json(G, communities, str(json_path), force=True)
    print(f"\n💾 Saved Knowledge Graph: {json_path}")

    # Generate GRAPH_REPORT.md
    detection_summary = {
        'total_files': len(code_files),
        'files': {'code': [str(f.relative_to(root)) for f in code_files]}
    }
    tokens = {'input': 0, 'output': 0}
    report = generate(G, communities, cohesion, labels, gods, surprises, detection_summary, tokens, str(root), suggested_questions=questions)
    report_path = out_dir / 'GRAPH_REPORT.md'
    report_path.write_text(report, encoding='utf-8')
    print(f"📄 Generated Architecture Report: {report_path}")

    # Export interactive graph.html
    html_path = out_dir / 'graph.html'
    to_html(G, communities, str(html_path), community_labels=labels)
    print(f"🌐 Generated Interactive Visualizer: {html_path}")

    # Save python runtime pointer for subsequent query calls
    utf8_no_bom = sys.executable
    (out_dir / '.graphify_python').write_text(utf8_no_bom, encoding='utf-8')
    (out_dir / '.graphify_root').write_text(str(root), encoding='utf-8')

    print("\n🎉 Liréa Codebase Knowledge Graph successfully built!")

if __name__ == '__main__':
    main()
