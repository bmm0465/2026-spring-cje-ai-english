#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
모든 주차 MD 파일을 HTML로 변환하는 스크립트 (이미지 지원 포함)
"""

import re
import os

def parse_md_to_slides(md_content):
    """MD 파일을 슬라이드 리스트로 파싱"""
    slides = []
    
    # 헤더 제거
    lines = md_content.split('\n')
    content_start = 0
    header_end = 0
    
    # 첫 번째 --- 찾기
    for i, line in enumerate(lines):
        if line.strip() == '---':
            header_end = i
            break
    
    # 두 번째 --- 찾기
    for i in range(header_end + 1, len(lines)):
        if lines[i].strip() == '---':
            content_start = i + 1
            break
    
    # 슬라이드 파싱
    current_slide = []
    for i in range(content_start, len(lines)):
        line = lines[i]
        
        # 슬라이드 구분자
        if line.strip() == '---':
            if current_slide:
                slide_text = '\n'.join(current_slide).strip()
                if slide_text:
                    slides.append(slide_text)
            current_slide = []
        else:
            current_slide.append(line)
    
    # 마지막 슬라이드
    if current_slide:
        slide_text = '\n'.join(current_slide).strip()
        if slide_text:
            slides.append(slide_text)
    
    return slides

def md_to_html(md_text):
    """마크다운을 HTML로 변환 (이미지 지원 포함)"""
    if not md_text.strip():
        return ""
    
    lines = md_text.split('\n')
    result = []
    in_list = False
    list_type = None
    list_items = []
    
    for line in lines:
        stripped = line.strip()
        
        if not stripped:
            if in_list:
                result.append(f'<{list_type}>')
                result.extend(list_items)
                result.append(f'</{list_type}>')
                list_items = []
                in_list = False
                list_type = None
            continue
        
        # 이미지 처리 (마크다운 이미지 문법: ![alt](src))
        if re.match(r'^!\[.*?\]\(.*?\)', stripped):
            if in_list:
                result.append(f'<{list_type}>')
                result.extend(list_items)
                result.append(f'</{list_type}>')
                list_items = []
                in_list = False
                list_type = None
            
            img_match = re.match(r'^!\[(.*?)\]\((.*?)\)', stripped)
            if img_match:
                alt_text = img_match.group(1)
                img_src = img_match.group(2)
                result.append(f'<img src="{img_src}" alt="{alt_text}" class="slide-image">')
            continue
        
        # 제목 변환
        if stripped.startswith('### '):
            if in_list:
                result.append(f'<{list_type}>')
                result.extend(list_items)
                result.append(f'</{list_type}>')
                list_items = []
                in_list = False
                list_type = None
            content = stripped[4:]
            # 볼드체 처리
            content = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', content)
            result.append(f'<h3>{content}</h3>')
        
        elif stripped.startswith('## '):
            if in_list:
                result.append(f'<{list_type}>')
                result.extend(list_items)
                result.append(f'</{list_type}>')
                list_items = []
                in_list = False
                list_type = None
            content = stripped[3:]
            # 볼드체 처리
            content = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', content)
            result.append(f'<h2>{content}</h2>')
        
        elif stripped.startswith('# '):
            if in_list:
                result.append(f'<{list_type}>')
                result.extend(list_items)
                result.append(f'</{list_type}>')
                list_items = []
                in_list = False
                list_type = None
            content = stripped[2:]
            # 볼드체 처리
            content = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', content)
            result.append(f'<h1 class="slide-title">{content}</h1>')
        
        # 순서 없는 리스트
        elif stripped.startswith('- '):
            if not in_list or list_type != 'ul':
                if in_list:
                    result.append(f'<{list_type}>')
                    result.extend(list_items)
                    result.append(f'</{list_type}>')
                    list_items = []
                in_list = True
                list_type = 'ul'
            content = stripped[2:]
            # 볼드체 처리
            content = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', content)
            list_items.append(f'<li>{content}</li>')
        
        # 순서 있는 리스트
        elif re.match(r'^\d+\.\s+', stripped):
            if not in_list or list_type != 'ol':
                if in_list:
                    result.append(f'<{list_type}>')
                    result.extend(list_items)
                    result.append(f'</{list_type}>')
                    list_items = []
                in_list = True
                list_type = 'ol'
            content = re.sub(r'^\d+\.\s+', '', stripped)
            # 볼드체 처리
            content = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', content)
            list_items.append(f'<li>{content}</li>')
        
        # 일반 텍스트
        else:
            if in_list:
                result.append(f'<{list_type}>')
                result.extend(list_items)
                result.append(f'</{list_type}>')
                list_items = []
                in_list = False
                list_type = None
            
            # 볼드체 처리
            content = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', stripped)
            if content:
                result.append(f'<p>{content}</p>')
    
    # 마지막 리스트 처리
    if in_list:
        result.append(f'<{list_type}>')
        result.extend(list_items)
        result.append(f'</{list_type}>')
    
    return '\n            '.join(result)

def create_html_file(week_num, title, subtitle, slides):
    """HTML 파일 생성 (이미지 지원 포함)"""
    
    # 슬라이드 HTML 생성
    slides_html = []
    
    # 제목 슬라이드
    slides_html.append(f'''        <!-- Slide 1: Title -->
        <section class="slide active title-slide">
            <h1 class="slide-title">{title}</h1>
            <p class="slide-subtitle">{subtitle}</p>
        </section>''')
    
    # 나머지 슬라이드
    for i, slide_content in enumerate(slides[1:], start=2):
        is_summary = '요약' in slide_content
        html_content = md_to_html(slide_content)
        slide_class = 'summary-slide' if is_summary else ''
        
        slides_html.append(f'''        <!-- Slide {i} -->
        <section class="slide {slide_class}">
            {html_content}
        </section>''')
    
    total_slides = len(slides)
    
    # 전체 HTML 템플릿 (이미지 스타일 추가)
    html_template = f'''<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title} - 초등영어와AI에듀테크</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&family=Inter:wght@300;400;500;700&display=swap" rel="stylesheet">
    <style>
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}

        body {{
            font-family: 'Noto Sans KR', 'Inter', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #333;
            overflow: hidden;
        }}

        .presentation-container {{
            width: 100vw;
            height: 100vh;
            position: relative;
            overflow: hidden;
        }}

        .slide {{
            display: none;
            width: 100%;
            height: 100%;
            padding: 60px 80px;
            background: white;
            position: absolute;
            top: 0;
            left: 0;
            overflow-y: auto;
            animation: fadeIn 0.5s ease-in-out;
        }}

        .slide.active {{
            display: flex;
            flex-direction: column;
            justify-content: center;
        }}

        .slide-title {{
            font-size: 3.5rem;
            font-weight: 700;
            color: #667eea;
            margin-bottom: 1rem;
            line-height: 1.2;
        }}

        .slide-subtitle {{
            font-size: 1.8rem;
            color: #764ba2;
            margin-bottom: 3rem;
            font-weight: 400;
        }}

        .slide h2 {{
            font-size: 2.5rem;
            font-weight: 700;
            color: #667eea;
            margin-bottom: 2rem;
            border-bottom: 3px solid #667eea;
            padding-bottom: 0.5rem;
        }}

        .slide h3 {{
            font-size: 1.8rem;
            font-weight: 600;
            color: #555;
            margin-top: 2rem;
            margin-bottom: 1rem;
        }}

        .slide ul, .slide ol {{
            font-size: 1.4rem;
            line-height: 2;
            margin-left: 2rem;
            margin-bottom: 1.5rem;
        }}

        .slide li {{
            margin-bottom: 0.8rem;
        }}

        .slide p {{
            font-size: 1.4rem;
            line-height: 2;
            margin-bottom: 1.5rem;
        }}

        .slide strong {{
            color: #667eea;
            font-weight: 700;
        }}

        .slide code {{
            background: #f5f5f5;
            padding: 2px 8px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            font-size: 1.2rem;
        }}

        .slide-image {{
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            margin: 2rem 0;
            display: block;
        }}

        .slide-image.center {{
            margin: 2rem auto;
        }}

        .slide-image.full-width {{
            width: 100%;
        }}

        .slide-image.medium {{
            max-width: 70%;
            margin: 2rem auto;
        }}

        .slide-image.small {{
            max-width: 50%;
            margin: 2rem auto;
        }}

        .title-slide {{
            text-align: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }}

        .title-slide .slide-title {{
            color: white;
            font-size: 4rem;
            margin-bottom: 2rem;
        }}

        .title-slide .slide-subtitle {{
            color: rgba(255, 255, 255, 0.9);
            font-size: 2rem;
        }}

        .summary-slide {{
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            color: white;
        }}

        .summary-slide h2 {{
            color: white;
            border-bottom-color: white;
        }}

        .summary-slide h3 {{
            color: rgba(255, 255, 255, 0.95);
        }}

        .summary-slide strong {{
            color: white;
        }}

        .nav-controls {{
            position: fixed;
            bottom: 30px;
            right: 30px;
            z-index: 1000;
            display: flex;
            gap: 10px;
        }}

        .nav-btn {{
            background: rgba(102, 126, 234, 0.9);
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 1rem;
            font-weight: 500;
            transition: all 0.3s;
            font-family: 'Noto Sans KR', sans-serif;
        }}

        .nav-btn:hover {{
            background: rgba(102, 126, 234, 1);
            transform: translateY(-2px);
        }}

        .nav-btn:active {{
            transform: translateY(0);
        }}

        .slide-indicator {{
            position: fixed;
            bottom: 30px;
            left: 30px;
            z-index: 1000;
            background: rgba(255, 255, 255, 0.9);
            padding: 10px 20px;
            border-radius: 20px;
            font-size: 1rem;
            font-weight: 500;
            color: #667eea;
        }}

        @keyframes fadeIn {{
            from {{
                opacity: 0;
                transform: translateX(20px);
            }}
            to {{
                opacity: 1;
                transform: translateX(0);
            }}
        }}

        @media print {{
            body {{
                background: white;
            }}
            .slide {{
                display: block !important;
                page-break-after: always;
                position: relative;
            }}
            .nav-controls, .slide-indicator {{
                display: none;
            }}
        }}

        @media (max-width: 768px) {{
            .slide {{
                padding: 40px 30px;
            }}
            .slide-title {{
                font-size: 2.5rem;
            }}
            .slide h2 {{
                font-size: 2rem;
            }}
            .slide h3 {{
                font-size: 1.5rem;
            }}
            .slide ul, .slide ol, .slide p {{
                font-size: 1.2rem;
            }}
            .slide-image {{
                max-width: 100%;
            }}
        }}
    </style>
</head>
<body>
    <div class="presentation-container">
{chr(10).join(slides_html)}
    </div>

    <div class="slide-indicator">
        <span id="current-slide">1</span> / <span id="total-slides">{total_slides}</span>
    </div>

    <div class="nav-controls">
        <button class="nav-btn" onclick="previousSlide()">이전</button>
        <button class="nav-btn" onclick="nextSlide()">다음</button>
    </div>

    <script>
        let currentSlideIndex = 0;
        const slides = document.querySelectorAll('.slide');
        const totalSlides = slides.length;

        document.getElementById('total-slides').textContent = totalSlides;

        function showSlide(index) {{
            if (index < 0) {{
                currentSlideIndex = totalSlides - 1;
            }} else if (index >= totalSlides) {{
                currentSlideIndex = 0;
            }} else {{
                currentSlideIndex = index;
            }}

            slides.forEach((slide, i) => {{
                slide.classList.remove('active');
                if (i === currentSlideIndex) {{
                    slide.classList.add('active');
                }}
            }});

            document.getElementById('current-slide').textContent = currentSlideIndex + 1;
        }}

        function nextSlide() {{
            showSlide(currentSlideIndex + 1);
        }}

        function previousSlide() {{
            showSlide(currentSlideIndex - 1);
        }}

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {{
            if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {{
                e.preventDefault();
                nextSlide();
            }} else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {{
                e.preventDefault();
                previousSlide();
            }} else if (e.key === 'Home') {{
                e.preventDefault();
                showSlide(0);
            }} else if (e.key === 'End') {{
                e.preventDefault();
                showSlide(totalSlides - 1);
            }}
        }});

        // Touch gestures for mobile
        let touchStartX = 0;
        let touchEndX = 0;

        document.addEventListener('touchstart', (e) => {{
            touchStartX = e.changedTouches[0].screenX;
        }});

        document.addEventListener('touchend', (e) => {{
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }});

        function handleSwipe() {{
            if (touchEndX < touchStartX - 50) {{
                nextSlide();
            }}
            if (touchEndX > touchStartX + 50) {{
                previousSlide();
            }}
        }}

        // Initialize
        showSlide(0);
    </script>
</body>
</html>'''
    
    return html_template

def convert_week(week_num):
    """특정 주차 변환"""
    md_file = f'slides/week{week_num:02d}.md'
    html_file = f'slides/week{week_num:02d}.html'
    
    if not os.path.exists(md_file):
        print(f"파일 없음: {md_file}")
        return
    
    with open(md_file, 'r', encoding='utf-8') as f:
        md_content = f.read()
    
    slides = parse_md_to_slides(md_content)
    
    if not slides:
        print(f"슬라이드 없음: {md_file}")
        return
    
    # 제목 추출
    first_slide = slides[0]
    title_match = re.search(r'^# (.+)$', first_slide, re.MULTILINE)
    title = title_match.group(1) if title_match else f"{week_num}주차"
    
    subtitle = "초등영어와AI에듀테크"
    
    # HTML 생성
    html_content = create_html_file(week_num, title, subtitle, slides)
    
    with open(html_file, 'w', encoding='utf-8') as f:
        f.write(html_content)
    
    print(f"[OK] {html_file} 생성 완료 ({len(slides)}개 슬라이드)")

if __name__ == '__main__':
    # 모든 주차 변환 (1-15주차)
    for week in range(1, 16):
        convert_week(week)
    print("\n모든 파일 생성 완료! (이미지 지원 포함)")
