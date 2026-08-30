from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUT = Path("assets/Welmar-Batoto-Resume.docx")
NAVY = RGBColor(18, 42, 66)
INK = RGBColor(25, 25, 25)
MUTED = RGBColor(80, 88, 96)
RULE = "C9D2DC"


def font(run, size=9.6, bold=False, color=INK, italic=False):
    run.font.name = "Arial"
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Arial")
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Arial")
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return run


def add_bottom_rule(paragraph, color=RULE, size="8"):
    p_pr = paragraph._p.get_or_add_pPr()
    borders = p_pr.find(qn("w:pBdr"))
    if borders is None:
        borders = OxmlElement("w:pBdr")
        p_pr.append(borders)
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), "4")
    bottom.set(qn("w:color"), color)
    borders.append(bottom)


def section_heading(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    font(p.add_run(text.upper()), size=10.5, bold=True, color=NAVY)
    add_bottom_rule(p)
    return p


def role_heading(doc, title, org, date):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(1)
    p.paragraph_format.keep_with_next = True
    font(p.add_run(title), size=10, bold=True, color=INK)
    font(p.add_run(f" | {org}"), size=9.6, color=MUTED)
    font(p.add_run(f" | {date}"), size=9.4, bold=True, color=NAVY)


def bullet(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.left_indent = Inches(0.22)
    p.paragraph_format.first_line_indent = Inches(-0.16)
    p.paragraph_format.space_after = Pt(2.2)
    p.paragraph_format.line_spacing = 1.05
    if bold_prefix and text.startswith(bold_prefix):
        font(p.add_run(bold_prefix), size=9.4, bold=True)
        font(p.add_run(text[len(bold_prefix):]), size=9.4)
    else:
        font(p.add_run(text), size=9.4)


def skill_line(doc, label, values):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.02
    font(p.add_run(f"{label}: "), size=9.3, bold=True, color=NAVY)
    font(p.add_run(values), size=9.3)


doc = Document()
section = doc.sections[0]
section.page_width = Inches(8.5)
section.page_height = Inches(11)
section.top_margin = Inches(0.48)
section.bottom_margin = Inches(0.48)
section.left_margin = Inches(0.62)
section.right_margin = Inches(0.62)
section.header_distance = Inches(0.25)
section.footer_distance = Inches(0.25)

styles = doc.styles
normal = styles["Normal"]
normal.font.name = "Arial"
normal._element.rPr.rFonts.set(qn("w:ascii"), "Arial")
normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Arial")
normal.font.size = Pt(9.6)
normal.paragraph_format.space_after = Pt(3)
normal.paragraph_format.line_spacing = 1.05

list_style = styles["List Bullet"]
list_style.font.name = "Arial"
list_style.font.size = Pt(9.4)

title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
title.paragraph_format.space_after = Pt(1)
font(title.add_run("WELMAR V. BATOTO"), size=20, bold=True, color=NAVY)

tagline = doc.add_paragraph()
tagline.alignment = WD_ALIGN_PARAGRAPH.CENTER
tagline.paragraph_format.space_after = Pt(3)
font(tagline.add_run("FULL-STACK DEVELOPER | WEB, MOBILE, AND BUSINESS SYSTEMS"), size=10.2, bold=True, color=INK)

contact = doc.add_paragraph()
contact.alignment = WD_ALIGN_PARAGRAPH.CENTER
contact.paragraph_format.space_after = Pt(5)
font(contact.add_run("Matalom, Leyte | +63 930 237 4431 | welmarbatoto@gmail.com"), size=8.9, color=MUTED)
contact.add_run("\n")
font(contact.add_run("welmar-portfolio.vercel.app | linkedin.com/in/welmar-batoto-6a5824413 | github.com/Welmar6627 | github.com/nothhin"), size=8.7, color=MUTED)

section_heading(doc, "Professional Summary")
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(3)
p.paragraph_format.line_spacing = 1.06
font(p.add_run(
    "Full-stack developer and BS Information Technology student with hands-on experience delivering client-facing reservation, "
    "rental, property-management, billing, food-ordering, transit, and AI transcription systems. Builds secure, responsive "
    "applications using React, Next.js, TypeScript, Node.js, Supabase, PostgreSQL, and modern deployment workflows. "
    "Experienced across requirements, interface design, implementation, testing, production deployment, and operational support."
), size=9.5)

section_heading(doc, "Technical Skills")
skill_line(doc, "Languages", "TypeScript, JavaScript, Python, PHP, C#, Java, SQL, HTML, CSS")
skill_line(doc, "Front End", "React, Next.js, React Native, Expo Router, Tailwind CSS, responsive and accessible UI")
skill_line(doc, "Back End", "Node.js, Express, Flask, Laravel, REST APIs, Cloudflare Workers")
skill_line(doc, "Data and Security", "PostgreSQL, MySQL, Supabase, PostGIS, Redis, OAuth, Row Level Security, role-based access control")
skill_line(doc, "Delivery and Quality", "Git, GitHub Actions, CI/CD, ESLint, Vitest, Vercel, Netlify, Render, Northflank, Cloudflare")

section_heading(doc, "Client Systems Experience")
role_heading(doc, "Freelance Full-Stack Developer", "Client Projects", "2026 - Present")
bullet(doc, "SnowAZ Staycation: Delivered a direct-booking and property operations platform with live availability, automated pricing, deposits, guest self-service, admin workflows, parking fees, and booking notifications.", "SnowAZ Staycation:")
bullet(doc, "SnowAZ Car Rental: Built fleet availability, instant estimates, guided bookings, delivery-zone mapping, downpayments, extra-hour pricing, customer booking lookup, and mobile admin review tools.", "SnowAZ Car Rental:")
bullet(doc, "GCSU Boarding House Management: Developed tenant, room, lease, rent, electricity, petty cash, invoice, occupancy, and role-based administration workflows with React, Express, and Supabase.", "GCSU Boarding House Management:")
bullet(doc, "UncleWorks Kitchen: Implemented guest and account checkout, menu and cart flows, order tracking, walk-in operations, inventory-aware data access, and a responsive customer dashboard.", "UncleWorks Kitchen:")
bullet(doc, "Casa Marga Inn: Shipped a responsive hospitality website for room discovery, property content, booking inquiries, availability inputs, galleries, amenities, policies, and local destinations.", "Casa Marga Inn:")

section_heading(doc, "Selected Technical Projects")
role_heading(doc, "AbangBus", "Mobile Transit Tracking Application", "2026")
bullet(doc, "Built an Expo and React Native application for the Ormoc-Sogod pilot with driver GPS publishing, rider route discovery, live buses, estimated arrivals, favorite stops, and guest access.")
bullet(doc, "Implemented Supabase Auth and OAuth, PostgreSQL/PostGIS, Row Level Security, Realtime-ready positions, audited role changes, and validation-backed RPC workflows.")

role_heading(doc, "Apartment Bills", "Shared Billing and Payment Tracker", "2026")
bullet(doc, "Created a Next.js and TypeScript tenant billing portal with tenant administration, shared bills, cash overrides, GCash receipt uploads, image compression, optimistic UI, payment audit, and balance tracking.")

role_heading(doc, "VOIX Transcriber", "AI Audio Transcription Application", "2026")
bullet(doc, "Developed a Flask and Groq Whisper application supporting five audio formats, automatic language detection, long-file chunking, immediate file deletion, and TXT or PDF export; deployed on Render.")

section_heading(doc, "Education")
role_heading(doc, "Bachelor of Science in Information Technology", "Southern Leyte State University", "Aug 2024 - May 2028 (Expected)")
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(2)
font(p.add_run("Four-year degree program | Southern Leyte, Philippines"), size=9.3, color=MUTED)

footer = section.footer
fp = footer.paragraphs[0]
fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
font(fp.add_run("Welmar V. Batoto | Full-Stack Developer Resume"), size=7.8, color=MUTED)

doc.core_properties.title = "Welmar V. Batoto - Full-Stack Developer Resume"
doc.core_properties.subject = "ATS-friendly software developer resume"
doc.core_properties.author = "Welmar V. Batoto"
doc.core_properties.keywords = "Full-Stack Developer, React, Next.js, TypeScript, Node.js, Supabase, PostgreSQL"

OUT.parent.mkdir(parents=True, exist_ok=True)
doc.save(OUT)
print(OUT.resolve())
