import os
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib import colors

DOCS_DIR = os.path.join(os.path.dirname(__file__), "sample_docs")
os.makedirs(DOCS_DIR, exist_ok=True)


def build_academic_handbook():
    pdf_path = os.path.join(DOCS_DIR, "Academic_Regulations_and_Calendar_2026.pdf")
    doc = SimpleDocTemplate(pdf_path, pagesize=letter, leftMargin=54, rightMargin=54, topMargin=54, bottomMargin=54)
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle('TitleStyle', parent=styles['Heading1'], fontSize=18, leading=22, textColor=colors.HexColor('#1e3a8a'))
    h2_style = ParagraphStyle('H2Style', parent=styles['Heading2'], fontSize=14, leading=18, textColor=colors.HexColor('#2563eb'))
    body_style = ParagraphStyle('BodyStyle', parent=styles['Normal'], fontSize=10.5, leading=15, textColor=colors.HexColor('#1f2937'))

    story = []
    # Page 1: Academic Programs & Credit System
    story.append(Paragraph("<b>CAMPUSCONNECT UNIVERSITY</b><br/>Official Academic Regulations & Calendar 2026", title_style))
    story.append(Spacer(1, 15))
    story.append(Paragraph("<b>1. Degree Programs and Academic Structure</b>", h2_style))
    story.append(Paragraph(
        "CampusConnect University offers 4-year undergraduate B.Tech programs in Computer Science & Engineering, "
        "Electronics & Communication Engineering, Mechanical Engineering, and Civil Engineering. "
        "Each academic year comprises two semesters: Autumn Semester (August to December) and Spring Semester (January to May). "
        "To graduate, a student must successfully earn a minimum of 160 total academic credits with a minimum Cumulative Grade Point Average (CGPA) of 5.5 on a 10-point scale.",
        body_style
    ))
    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>2. Attendance Policy</b>", h2_style))
    story.append(Paragraph(
        "A minimum of 75% attendance in both lectures and laboratory sessions is strictly mandatory to be eligible to appear for the End-Semester Final Examinations. "
        "A condonation of up to 10% (lowering the requirement to 65%) may be granted by the Dean of Academic Affairs exclusively on medical grounds accompanied by a government hospital certificate or sanctioned university representation in sports/cultural events.",
        body_style
    ))
    story.append(PageBreak())

    # Page 2: Grading System and Examinations
    story.append(Paragraph("<b>3. Grading System and Evaluation Scheme</b>", h2_style))
    story.append(Paragraph(
        "Student academic performance is evaluated through continuous internal assessments (40% weightage) and End-Semester Final Examinations (60% weightage). "
        "Letter grades awarded are as follows: 'O' (Outstanding - 10 Grade Points), 'A+' (Excellent - 9 GP), 'A' (Very Good - 8 GP), 'B+' (Good - 7 GP), 'B' (Above Average - 6 GP), 'C' (Pass - 5 GP), and 'F' (Fail - 0 GP). "
        "Students obtaining an 'F' grade must register for the supplementary re-examination conducted during the summer term in July.",
        body_style
    ))
    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>4. Academic Calendar & Important Dates (2026)</b>", h2_style))
    story.append(Paragraph(
        "• <b>Semester Commencement:</b> Autumn Semester classes commence on August 10, 2026.<br/>"
        "• <b>Mid-Term Examinations:</b> Conducted from October 12 to October 17, 2026.<br/>"
        "• <b>Last Day of Instruction:</b> November 28, 2026.<br/>"
        "• <b>End-Semester Final Exams:</b> December 4 to December 19, 2026.<br/>"
        "• <b>Winter Vacation:</b> December 20, 2026 to January 10, 2027.<br/>"
        "• <b>Spring Semester Registration:</b> January 11, 2027.",
        body_style
    ))
    story.append(PageBreak())

    # Page 3: Library Rules & Timings
    story.append(Paragraph("<b>5. Central Library Regulations and Timings</b>", h2_style))
    story.append(Paragraph(
        "The Central Library is open to all enrolled students and faculty members. "
        "<b>Operating Hours:</b> Monday through Friday: 8:00 AM to 10:00 PM. Weekends and University Holidays: 9:00 AM to 6:00 PM. "
        "During Mid-term and Final Examination periods, the 24/7 Digital Reading Room remains open round the clock.<br/>"
        "<b>Borrowing Privileges:</b> Undergraduate students can borrow up to 4 books for a duration of 14 days. Renewal is permitted once if no other student has placed a hold. Overdue fines are charged at ₹5 per day per volume.",
        body_style
    ))

    doc.build(story)
    print(f"Generated {pdf_path}")


def build_hostel_rules():
    pdf_path = os.path.join(DOCS_DIR, "Hostel_Rules_and_Campus_Facilities.pdf")
    doc = SimpleDocTemplate(pdf_path, pagesize=letter, leftMargin=54, rightMargin=54, topMargin=54, bottomMargin=54)
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle('TitleStyle', parent=styles['Heading1'], fontSize=18, leading=22, textColor=colors.HexColor('#065f46'))
    h2_style = ParagraphStyle('H2Style', parent=styles['Heading2'], fontSize=14, leading=18, textColor=colors.HexColor('#059669'))
    body_style = ParagraphStyle('BodyStyle', parent=styles['Normal'], fontSize=10.5, leading=15, textColor=colors.HexColor('#1f2937'))

    story = []
    # Page 1: Hostel Allotment, Curfew, and Mess
    story.append(Paragraph("<b>CAMPUSCONNECT UNIVERSITY</b><br/>Hostel Guidelines & Campus Facilities Manual", title_style))
    story.append(Spacer(1, 15))
    story.append(Paragraph("<b>1. Hostel Admission & Curfew Timings</b>", h2_style))
    story.append(Paragraph(
        "On-campus residential facilities are available in 6 blocks (3 Boys' Hostels: Nilgiri, Aravali, Shivalik; and 3 Girls' Hostels: Ganga, Yamuna, Saraswati). "
        "Rooms are allotted on double and triple occupancy basis. "
        "<b>Hostel Curfew & Entry Timings:</b> All hostellers must return to their respective hostel premises by 9:30 PM on weekdays and 10:30 PM on Saturdays and Sundays. Late entry requires prior written approval from the Chief Warden via the Student Portal.",
        body_style
    ))
    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>2. Mess Facilities & Dining Schedule</b>", h2_style))
    story.append(Paragraph(
        "The centralized student mess provides hygienic vegetarian and non-vegetarian meals 4 times a day.<br/>"
        "• <b>Breakfast:</b> 7:30 AM to 9:15 AM<br/>"
        "• <b>Lunch:</b> 12:15 PM to 2:15 PM<br/>"
        "• <b>Evening Snacks & Tea:</b> 5:00 PM to 6:15 PM<br/>"
        "• <b>Dinner:</b> 7:45 PM to 9:30 PM<br/>"
        "Special dietary meals are provided upon recommendation by the Campus Medical Officer.",
        body_style
    ))
    story.append(PageBreak())

    # Page 2: Campus Amenities, Health Center, & Gym
    story.append(Paragraph("<b>3. Health Center and Medical Emergency</b>", h2_style))
    story.append(Paragraph(
        "The Campus Health Center operates 24/7 with two resident medical doctors, qualified nurses, and a 24-hour dedicated emergency ambulance service (Emergency Helpline Ext: 108 / +91-9876543210). "
        "Consultation and basic generic medications are provided free of cost to all registered students.",
        body_style
    ))
    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>4. Sports Complex & Gymnasium</b>", h2_style))
    story.append(Paragraph(
        "The multi-sport indoor stadium features badminton courts, table tennis tables, and a modern air-conditioned fitness gymnasium. "
        "Outdoor facilities include a 400m synthetic athletic track, football ground, basketball court, and floodlit cricket nets. "
        "<b>Gym Timings:</b> Morning Session: 6:00 AM to 9:00 AM; Evening Session: 4:30 PM to 8:30 PM (Certified trainers available for male and female students).",
        body_style
    ))

    doc.build(story)
    print(f"Generated {pdf_path}")


def build_scholarships_guide():
    pdf_path = os.path.join(DOCS_DIR, "Scholarships_and_Financial_Aid_Guide.pdf")
    doc = SimpleDocTemplate(pdf_path, pagesize=letter, leftMargin=54, rightMargin=54, topMargin=54, bottomMargin=54)
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle('TitleStyle', parent=styles['Heading1'], fontSize=18, leading=22, textColor=colors.HexColor('#7c2d12'))
    h2_style = ParagraphStyle('H2Style', parent=styles['Heading2'], fontSize=14, leading=18, textColor=colors.HexColor('#ea580c'))
    body_style = ParagraphStyle('BodyStyle', parent=styles['Normal'], fontSize=10.5, leading=15, textColor=colors.HexColor('#1f2937'))

    story = []
    # Page 1: Merit & Need-based Scholarships
    story.append(Paragraph("<b>CAMPUSCONNECT UNIVERSITY</b><br/>Scholarships & Financial Aid Policy Guide", title_style))
    story.append(Spacer(1, 15))
    story.append(Paragraph("<b>1. Merit Scholarship Scheme (Chancellor's Merit Award)</b>", h2_style))
    story.append(Paragraph(
        "To reward academic excellence, the University provides full and partial tuition fee waivers to meritorious students:<br/>"
        "• <b>Category A (Top 1% in Entrance Exam or CGPA ≥ 9.5):</b> 100% Tuition Fee Waiver.<br/>"
        "• <b>Category B (CGPA between 9.0 and 9.49):</b> 50% Tuition Fee Waiver.<br/>"
        "• <b>Category C (CGPA between 8.5 and 8.99):</b> 25% Tuition Fee Waiver.<br/>"
        "Merit scholarships are renewed annually contingent upon maintaining minimum CGPA and clean disciplinary record.",
        body_style
    ))
    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>2. Need-Based Financial Assistance (EWS Grant)</b>", h2_style))
    story.append(Paragraph(
        "Students with total family annual income less than ₹3,00,000 are eligible for up to 75% tuition assistance and subsidized hostel mess charges. "
        "Applicants must submit an authenticated Income Certificate issued by the Revenue Officer / Tahsildar along with previous academic marksheets during the semester registration window.",
        body_style
    ))
    story.append(PageBreak())

    # Page 2: Application Procedure and Deadlines
    story.append(Paragraph("<b>3. Scholarship Application Procedure</b>", h2_style))
    story.append(Paragraph(
        "Step 1: Log in to the CampusConnect Student Portal and navigate to the 'Financial Aid & Scholarships' section.<br/>"
        "Step 2: Complete the online application form and upload PDF copies of required documents (Income Certificate, Marksheets, Bank Passbook, ID Proof).<br/>"
        "Step 3: Submit application by the deadline of September 15 for the Autumn Semester and February 10 for the Spring Semester.<br/>"
        "Step 4: The Scholarship Committee reviews applications within 21 working days and disburses funds directly to the registered student bank account via direct bank transfer.",
        body_style
    ))

    doc.build(story)
    print(f"Generated {pdf_path}")


def build_placement_handbook():
    pdf_path = os.path.join(DOCS_DIR, "Placement_and_Career_Cell_Handbook.pdf")
    doc = SimpleDocTemplate(pdf_path, pagesize=letter, leftMargin=54, rightMargin=54, topMargin=54, bottomMargin=54)
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle('TitleStyle', parent=styles['Heading1'], fontSize=18, leading=22, textColor=colors.HexColor('#581c87'))
    h2_style = ParagraphStyle('H2Style', parent=styles['Heading2'], fontSize=14, leading=18, textColor=colors.HexColor('#9333ea'))
    body_style = ParagraphStyle('BodyStyle', parent=styles['Normal'], fontSize=10.5, leading=15, textColor=colors.HexColor('#1f2937'))

    story = []
    # Page 1: Placement Eligibility & Statistics
    story.append(Paragraph("<b>CAMPUSCONNECT UNIVERSITY</b><br/>Training & Placement Cell (T&P) Handbook", title_style))
    story.append(Spacer(1, 15))
    story.append(Paragraph("<b>1. Placement Eligibility Criteria</b>", h2_style))
    story.append(Paragraph(
        "All 7th and 8th-semester undergraduate students who fulfill the following criteria are eligible to register for campus placement drives:<br/>"
        "• Minimum Cumulative Grade Point Average (CGPA) of 6.5 across all completed semesters.<br/>"
        "• No active standing backlogs (arrears) at the time of company registration.<br/>"
        "• Minimum 80% attendance in Pre-Placement Soft Skills, Aptitude, and Technical Training Workshops conducted by the T&P Cell.",
        body_style
    ))
    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>2. Top Recruiters and Compensation Packages</b>", h2_style))
    story.append(Paragraph(
        "Over 120+ top tier technology and core engineering companies participate in campus hiring drives annually, including Google, Microsoft, Amazon, Infosys, TCS, Larsen & Toubro, Texas Instruments, and Deloitte.<br/>"
        "• <b>Highest International Package (2025-26):</b> ₹54.0 LPA<br/>"
        "• <b>Highest Domestic Package:</b> ₹44.5 LPA<br/>"
        "• <b>Average Package:</b> ₹11.2 LPA<br/>"
        "• <b>Placement Percentage:</b> 94.6% eligible students placed.",
        body_style
    ))
    story.append(PageBreak())

    # Page 2: Internship Rules & One-Offer Policy
    story.append(Paragraph("<b>3. 'One Student, One Offer' Policy</b>", h2_style))
    story.append(Paragraph(
        "To ensure equitable opportunities for all candidates, once a student receives an on-campus placement offer of ₹6.0 LPA or above, they are automatically placed in the 'Selected' pool. "
        "A student is permitted to upgrade their offer only once for a 'Dream Company' drive offering at least 1.75x higher compensation than their initial offer.<br/>"
        "Summer internships of 8 to 12 weeks during the pre-final year summer break are mandatory and carry 4 academic credits.",
        body_style
    ))

    doc.build(story)
    print(f"Generated {pdf_path}")


if __name__ == "__main__":
    build_academic_handbook()
    build_hostel_rules()
    build_scholarships_guide()
    build_placement_handbook()
    print("All sample college PDFs successfully created in backend/sample_docs/")
