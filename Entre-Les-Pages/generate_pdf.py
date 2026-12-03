from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer


OUTPUT = Path(__file__).with_name("entre-les-pages.pdf")
PAPER = colors.HexColor("#f2efe6")
INK = colors.HexColor("#24231f")
MUTED = colors.HexColor("#77746b")
ACCENT = colors.HexColor("#9c5e43")
LINE = colors.HexColor("#d4d0c4")


class ReadingDocument(BaseDocTemplate):
    def __init__(self, filename):
        super().__init__(
            filename,
            pagesize=A4,
            leftMargin=28 * mm,
            rightMargin=28 * mm,
            topMargin=36 * mm,
            bottomMargin=28 * mm,
            title="Entre les pages",
            author="",
        )
        frame = Frame(
            self.leftMargin,
            self.bottomMargin,
            self.width,
            self.height,
            id="reading",
        )
        self.addPageTemplates([PageTemplate(id="reading", frames=frame, onPage=draw_page)])


def draw_page(canvas, document):
    width, height = A4
    canvas.saveState()
    canvas.setFillColor(PAPER)
    canvas.rect(0, 0, width, height, fill=1, stroke=0)
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.5)
    canvas.line(28 * mm, height - 23 * mm, width - 28 * mm, height - 23 * mm)
    canvas.setFillColor(MUTED)
    canvas.setFont("Courier", 7)
    canvas.drawString(28 * mm, height - 18 * mm, "ARCHIVE / LECTURE CONTINUE")
    canvas.drawRightString(width - 28 * mm, height - 18 * mm, "ENTRE LES PAGES")
    canvas.setStrokeColor(ACCENT)
    canvas.setLineWidth(1.2)
    canvas.line(28 * mm, 18 * mm, 42 * mm, 18 * mm)
    canvas.setFillColor(MUTED)
    canvas.setFont("Courier", 7)
    canvas.drawRightString(width - 28 * mm, 16 * mm, f"{document.page:02d}")
    canvas.restoreState()


def build_pdf():
    styles = getSampleStyleSheet()
    title = ParagraphStyle(
        "Title",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=30,
        leading=30,
        textColor=INK,
        alignment=TA_LEFT,
        spaceAfter=8 * mm,
    )
    lot = ParagraphStyle(
        "Lot",
        parent=styles["Normal"],
        fontName="Courier",
        fontSize=7.5,
        leading=10,
        textColor=ACCENT,
        spaceAfter=15 * mm,
    )
    body = ParagraphStyle(
        "Body",
        parent=styles["BodyText"],
        fontName="Times-Roman",
        fontSize=13.5,
        leading=20,
        textColor=INK,
        spaceAfter=7 * mm,
    )
    closing = ParagraphStyle(
        "Closing",
        parent=body,
        fontName="Times-Italic",
        textColor=ACCENT,
        spaceBefore=2 * mm,
    )

    paragraphs = [
        "Le livre est tombé de l’étagère un mardi de novembre, alors que je rangeais la librairie de ma grand-mère. Il s’est ouvert tout seul, comme on ouvre les bras. Entre deux pages, une feuille de <b>sauge</b> séchée, grise et fragile, avait gardé la forme exacte de sa main.",
        "Elle en glissait partout. Dans les romans, dans les carnets, dans les poches de ses tabliers. « Pour que les livres respirent », disait-elle. Je croyais à une manie. Je comprends aujourd’hui qu’elle posait des repères, des petites balises végétales pour retrouver son chemin dans sa propre vie.",
        "J’ai approché la feuille de mon visage. Le parfum était intact, poivré, un peu amer, et il a fait ce que seules les odeurs savent faire : il a ouvert une porte que je croyais murée. J’ai revu la cuisine aux carreaux jaunes, le thé qui fumait, sa voix qui lisait à haute voix pendant que la pluie battait les vitres. Les <b>souvenirs</b> ne sont pas arrivés en file ordonnée. Ils sont montés d’un bloc, comme une marée, et je me suis assis par terre au milieu des cartons.",
        "Alors la <b>mélancolie</b> est entrée. Je l’ai reconnue sans peine, c’est une vieille cliente. Elle ne frappe jamais, elle s’installe au fond de la boutique et feuillette les rayons sans rien acheter. Longtemps, j’ai voulu la mettre dehors. Ce soir-là, j’ai compris qu’elle n’était pas la contraire de la joie, seulement sa mémoire : ce qui reste de la lumière quand le soleil est passé de l’autre côté de la maison.",
        "Sur la page, face à la feuille, un vers que grand-mère avait souligné au crayon, d’une main tremblante. Je n’ai pas osé le recopier ici. Il disait en substance que ce qui a été aimé ne disparaît pas, et qu’il change simplement de saison. C’est cela, sans doute, la <b>poésie</b> : un endroit où l’on peut déposer ce qui ne tient nulle part ailleurs.",
        "J’ai refermé le livre avec précaution, en remettant la sauge à sa place. Puis j’ai posé le livre en vitrine, sous la lampe, avec une petite étiquette de ma main.",
    ]

    story = ReadingDocument(str(OUTPUT))
    flowables = [
        Spacer(1, 10 * mm),
        Paragraph("ENTRE<br/><font color='#9c5e43'>LES PAGES</font>", title),
        Paragraph("LOT 3  /  MÉLANCOLIE · POÉSIE · SOUVENIRS · SAUGE", lot),
    ]
    flowables.extend(Paragraph(paragraph, body) for paragraph in paragraphs)
    flowables.append(Paragraph("Ne pas vendre.<br/>À lire un jour de pluie.", closing))
    story.build(flowables)


if __name__ == "__main__":
    build_pdf()
