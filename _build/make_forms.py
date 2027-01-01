#!/usr/bin/env python3
"""Build the Submit pages, the thank-you pages, and add the contact form.

Run from the site root:  python3 _build/make_forms.py
Idempotent: re-running rewrites the generated pages and skips a contact page
that already carries the form.

Endpoint: the Apps Script relay on the Horus Hands Google account. Its web app
URL ends in /exec and goes into ENDPOINT below. Until it is set, FALLBACK stays
True and visitors get the email and WhatsApp panel instead of a form that has
nowhere to send.

States:
  FALLBACK True                      panel only (today)
  FALLBACK False, PANEL_ALONGSIDE    relay form plus the panel, until the live test passes
  FALLBACK False, panel off          relay form only, after the test passes
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://horus-hands-h2c.github.io"
ENDPOINT = "https://script.google.com/macros/s/AKfycbzxrZgJIvO5m7-2CIOa03UhVvetlG4UFCIY8Gu-u9axscXsQKZHpamn2pdIiTL7NywDqg/exec"  # her Apps Script web app URL, ends in /exec
FALLBACK = False  # endpoint wired; the panel stays alongside until the live test passes
PANEL_ALONGSIDE = True  # she has not finished checking the test herself: keep the email route visible
EMAIL = "horushands2025@gmail.com"

LANGS = {
    "en": dict(
        hlang="en", dir="ltr", contact="contact.html", submit="submit.html", thanks="submitted.html",
        title="Submit | Horus Hands (H2C)",
        desc="Send an article or a photograph to Horus Hands. Every piece we publish names its country, its civilization and its source.",
        eyebrow="Contribute", h1="Submit your work", sub="Articles and photographs",
        intro=["Send an article or a photograph to Horus Hands. Every piece we publish names its country, its civilization and its source.",
               "If a form does not suit you, email us at "],
        or_email=".",
        form_h="Contribution form",
        f_name="Your name", f_email="Email", f_country="Country", f_city="City",
        f_type="Contribution type", types=["History", "Photography"],
        f_title="Title", f_desc_sources="Description and sources",
        hint_desc_sources="Say what the work covers, and list its sources: books, papers, museum records, archives or sites.",
        f_credit="Credit name to show",
        hint_credit="The name we publish under, if your work is published.",
        f_file="Attach your file (optional)",
        hint_file="JPG, PNG, GIF, WebP, HEIC, PDF, DOCX or plain text, up to 10MB for one file. Old .doc files are not accepted: send them as a link or save them as DOCX.",
        f_link="Link to larger files (optional)",
        hint_link="For anything over 10MB, paste a Drive or WeTransfer link.",
        consent="I confirm this work is mine, or that I have permission from the person who made it. The credit stays with me as I name it above. Sending it does not transfer ownership: it lets Horus Hands publish the work with that credit.",
        privacy="Before you send: the details above and any file you attach go to the Horus Hands Google account. They are kept in a private Drive folder and delivered to the Horus Hands inbox. Sending is not publication: nothing is published unless we choose to publish it, and then under the credit name you gave.",
        btn="Send the contribution",
        subj="New contribution — Horus Hands",
        subj_contact="Message from the Horus Hands contact page",
        thanks_title="Thank you | Horus Hands (H2C)",
        thanks_h1="Thank you",
        thanks_text="Your contribution is on its way to Horus Hands. If we publish it, we will name its country, its civilization, its source and your credit.",
        thanks_back="Back to the site",
        contact_form_h="Send a message",
        f_message="Message", btn_contact="Send the message",
        email_label="Email",
        skip="Skip to content",
    ),
    "ar": dict(
        hlang="ar", dir="rtl", contact="ar-contact.html", submit="ar-submit.html", thanks="ar-submitted.html",
        title="أرسل عملك | حورس هاندز (H2C)",
        desc="أرسل مقالاً أو صورة إلى حورس هاندز. كل عمل ننشره يذكر بلده وحضارته ومصدره.",
        eyebrow="ساهم معنا", h1="أرسل عملك", sub="مقالات وصور",
        intro=["أرسل مقالاً أو صورة إلى حورس هاندز. كل عمل ننشره يذكر بلده وحضارته ومصدره.",
               "إن لم يناسبك النموذج، راسلنا على "],
        or_email=".",
        form_h="نموذج المساهمة",
        f_name="اسمك", f_email="البريد الإلكتروني", f_country="الدولة", f_city="المدينة",
        f_type="نوع المساهمة", types=["تاريخ", "تصوير"],
        f_title="العنوان", f_desc_sources="الوصف والمصادر",
        hint_desc_sources="اشرح ما يتناوله العمل، واذكر مصادره: الكتب والأبحاث وسجلات المتاحف والأرشيفات والمواقع.",
        f_credit="اسم النشر",
        hint_credit="الاسم الذي ننشر به العمل إن نُشر.",
        f_file="أرفق ملفك (اختياري)",
        hint_file="JPG أو PNG أو GIF أو WebP أو HEIC أو PDF أو DOCX أو نص عادي، حتى 10 ميجابايت للملف الواحد. ملفات .doc القديمة غير مقبولة: أرسلها كرابط أو احفظها بصيغة DOCX.",
        f_link="رابط الملفات الكبيرة (اختياري)",
        hint_link="لأي ملف يتجاوز 10 ميجابايت، ضع رابط درايف أو ويت رانزفير.",
        consent="أؤكد أن هذا العمل من عملي، أو أن لديّ إذن من صاحبه. ويبقى ذكر اسمي كما كتبته أعلاه. إرسال العمل لا ينقل ملكيته: بل يمنح حورس هاندز حق نشره مع ذكر هذا الاسم.",
        privacy="قبل الإرسال: البيانات أعلاه وأي ملف ترفقه تذهب إلى حساب حورس هاندز على جوجل. تُحفظ في مجلد خاص على درايف وتُسلَّم إلى بريد حورس هاندز. الإرسال ليس نشراً: لا يُنشر شيء إلا إذا اخترنا نشره، وحينها باسم النشر الذي كتبته.",
        btn="إرسال المساهمة",
        subj="مساهمة جديدة — حورس هاندز",
        subj_contact="رسالة من صفحة التواصل في حورس هاندز",
        thanks_title="شكراً لك | حورس هاندز (H2C)",
        thanks_h1="شكراً لك",
        thanks_text="وصلت مساهمتك إلى حورس هاندز. إن نشرناها فسنذكر بلدها وحضارتها ومصدرها واسمك.",
        thanks_back="العودة إلى الموقع",
        contact_form_h="أرسل رسالة",
        f_message="الرسالة", btn_contact="إرسال الرسالة",
        email_label="البريد الإلكتروني",
        skip="تجاوز إلى المحتوى",
    ),
    "fr": dict(
        hlang="fr", dir="ltr", contact="fr-contact.html", submit="fr-submit.html", thanks="fr-submitted.html",
        title="Proposer votre travail | Horus Hands (H2C)",
        desc="Envoyez un article ou une photographie à Horus Hands. Chaque publication indique son pays, sa civilisation et sa source.",
        eyebrow="Contribuer", h1="Proposez votre travail", sub="Articles et photographies",
        intro=["Envoyez un article ou une photographie à Horus Hands. Chaque publication indique son pays, sa civilisation et sa source.",
               "Si le formulaire ne vous convient pas, écrivez-nous à "],
        or_email=".",
        form_h="Formulaire de contribution",
        f_name="Votre nom", f_email="E-mail", f_country="Pays", f_city="Ville",
        f_type="Type de contribution", types=["Histoire", "Photographie"],
        f_title="Titre", f_desc_sources="Description et sources",
        hint_desc_sources="Dites ce que le travail couvre et citez ses sources : ouvrages, articles scientifiques, registres de musées, archives ou sites.",
        f_credit="Nom à afficher",
        hint_credit="Le nom sous lequel nous publions, si le travail est publié.",
        f_file="Joindre votre fichier (facultatif)",
        hint_file="JPG, PNG, GIF, WebP, HEIC, PDF, DOCX ou texte brut, jusqu'à 10 Mo pour un seul fichier. Les anciens fichiers .doc ne sont pas acceptés : envoyez-les en lien ou enregistrez-les en DOCX.",
        f_link="Lien vers des fichiers plus lourds (facultatif)",
        hint_link="Au-delà de 10 Mo, collez un lien Drive ou WeTransfer.",
        consent="Je confirme que ce travail est le mien, ou que j'ai l'autorisation de la personne qui l'a réalisé. Le crédit reste le mien, tel que je l'indique ci-dessus. L'envoi ne transfère pas la propriété : il permet à Horus Hands de publier le travail avec ce crédit.",
        privacy="Avant d'envoyer : les informations ci-dessus et tout fichier joint vont au compte Google de Horus Hands. Ils sont conservés dans un dossier privé de Drive et remis dans la boîte de Horus Hands. Envoyer n'est pas publier : rien n'est publié sauf si nous choisissons de le publier, et dans ce cas sous le nom de crédit que vous avez indiqué.",
        btn="Envoyer la contribution",
        subj="Nouvelle contribution — Horus Hands",
        subj_contact="Message depuis la page contact de Horus Hands",
        thanks_title="Merci | Horus Hands (H2C)",
        thanks_h1="Merci",
        thanks_text="Votre contribution est arrivée chez Horus Hands. Si nous la publions, nous indiquerons son pays, sa civilisation, sa source et votre crédit.",
        thanks_back="Retour au site",
        contact_form_h="Envoyez un message",
        f_message="Message", btn_contact="Envoyer le message",
        email_label="E-mail",
        skip="Aller au contenu",
    ),
    "zh": dict(
        hlang="zh-Hans", dir="ltr", contact="zh-contact.html", submit="zh-submit.html", thanks="zh-submitted.html",
        title="投稿 | 荷鲁斯之手（H2C）",
        desc="把文章或照片发送给荷鲁斯之手。我们发表的每一件作品都会注明其国家、文明与来源。",
        eyebrow="参与投稿", h1="提交您的作品", sub="文章与摄影",
        intro=["把文章或照片发送给荷鲁斯之手。我们发表的每一件作品都会注明其国家、文明与来源。",
               "如果表单不便，请发邮件至 "],
        or_email="。",
        form_h="投稿表单",
        f_name="您的姓名", f_email="电子邮箱", f_country="国家", f_city="城市",
        f_type="投稿类型", types=["历史", "摄影"],
        f_title="标题", f_desc_sources="说明与来源",
        hint_desc_sources="说明作品涵盖的内容，并列出其来源：书籍、论文、博物馆记录、档案或网站。",
        f_credit="署名",
        hint_credit="作品发表时使用的名字。",
        f_file="附上您的文件（可选）",
        hint_file="JPG、PNG、GIF、WebP、HEIC、PDF、DOCX 或纯文本，单个文件不超过 10MB。旧版 .doc 文件不予接收：请提供链接或另存为 DOCX。",
        f_link="较大文件的链接（可选）",
        hint_link="超过 10MB 的文件，请粘贴 Drive 或 WeTransfer 链接。",
        consent="我确认本作品为我本人创作，或已获得作者许可。署名权仍归我，按上方填写的名字署名。提交并不转让所有权：它授权荷鲁斯之手以该署名发表作品。",
        privacy="发送前请知悉：以上信息及所附文件会进入荷鲁斯之手的 Google 账户，保存在私密的 Drive 文件夹中，并送达荷鲁斯之手的收件箱。提交不等于发表：除非我们决定发表，否则不会公开；发表时使用您填写的署名。",
        btn="发送投稿",
        subj="新投稿 — 荷鲁斯之手",
        subj_contact="来自荷鲁斯之手联系页面的留言",
        thanks_title="谢谢 | 荷鲁斯之手（H2C）",
        thanks_h1="谢谢",
        thanks_text="您的投稿已送达荷鲁斯之手。如果我们发表，将注明其国家、文明、来源以及您的署名。",
        thanks_back="返回网站",
        contact_form_h="发送消息",
        f_message="留言", btn_contact="发送消息",
        email_label="电子邮箱",
        skip="跳到内容",
    ),
    "bn": dict(
        hlang="bn", dir="ltr", contact="bn-contact.html", submit="bn-submit.html", thanks="bn-submitted.html",
        title="আপনার কাজ জমা দিন | হোরাস হ্যান্ডস (H2C)",
        desc="হোরাস হ্যান্ডস-এ একটি নিবন্ধ বা ছবি পাঠান। আমরা যা প্রকাশ করি, তার প্রতিটিতে দেশ, সভ্যতা ও সূত্র উল্লেখ থাকে।",
        eyebrow="অবদান রাখুন", h1="আপনার কাজ জমা দিন", sub="নিবন্ধ ও ছবি",
        intro=["হোরাস হ্যান্ডস-এ একটি নিবন্ধ বা ছবি পাঠান। আমরা যা প্রকাশ করি, তার প্রতিটিতে দেশ, সভ্যতা ও সূত্র উল্লেখ থাকে।",
               "ফর্ম সুবিধাজনক না হলে ইমেইল করুন "],
        or_email="।",
        form_h="অবদান ফর্ম",
        f_name="আপনার নাম", f_email="ইমেইল", f_country="দেশ", f_city="শহর",
        f_type="অবদানের ধরন", types=["ইতিহাস", "ফটোগ্রাফি"],
        f_title="শিরোনাম", f_desc_sources="বিবরণ ও সূত্র",
        hint_desc_sources="কাজটি কী নিয়ে, তা লিখুন এবং তার সূত্র দিন: বই, গবেষণাপত্র, জাদুঘরের নথি, সংগ্রহশালা বা ওয়েবসাইট।",
        f_credit="যে নামে প্রকাশ হবে",
        hint_credit="কাজ প্রকাশিত হলে যে নামে আমরা তা প্রকাশ করব।",
        f_file="আপনার ফাইল সংযুক্ত করুন (ঐচ্ছিক)",
        hint_file="JPG, PNG, GIF, WebP, HEIC, PDF, DOCX বা সাধারণ টেক্সট, একটি ফাইলে সর্বোচ্চ ১০ মেগাবাইট। পুরোনো .doc ফাইল গ্রহণ করা হয় না: লিংক দিন বা DOCX হিসেবে সংরক্ষণ করুন।",
        f_link="বড় ফাইলের লিংক (ঐচ্ছিক)",
        hint_link="১০ মেগাবাইটের বেশি হলে Drive বা WeTransfer লিংক দিন।",
        consent="আমি নিশ্চিত করছি এই কাজটি আমার নিজের, অথবা যিনি এটি তৈরি করেছেন তাঁর অনুমতি আমার আছে। স্বীকৃতি উপরে লেখা নামেই থাকবে। জমা দিলে মালিকানা হস্তান্তর হয় না: এটি হোরাস হ্যান্ডস-কে সেই স্বীকৃতিসহ কাজটি প্রকাশের অনুমতি দেয়।",
        privacy="পাঠানোর আগে জেনে নিন: উপরের তথ্য এবং সংযুক্ত ফাইল হোরাস হ্যান্ডস-এর Google অ্যাকাউন্টে যায়। সেগুলো Drive-এর একটি ব্যক্তিগত ফোল্ডারে রাখা হয় এবং হোরাস হ্যান্ডস-এর ইনবক্সে পৌঁছে দেওয়া হয়। জমা দেওয়া মানে প্রকাশ নয়: আমরা প্রকাশ করার সিদ্ধান্ত নিলে তবেই প্রকাশিত হয়, এবং তখন আপনার দেওয়া নামেই।",
        btn="অবদান পাঠান",
        subj="নতুন অবদান — হোরাস হ্যান্ডস",
        subj_contact="হোরাস হ্যান্ডস যোগাযোগ পৃষ্ঠা থেকে বার্তা",
        thanks_title="ধন্যবাদ | হোরাস হ্যান্ডস (H2C)",
        thanks_h1="ধন্যবাদ",
        thanks_text="আপনার অবদান হোরাস হ্যান্ডস-এ পৌঁছেছে। প্রকাশ করলে আমরা তার দেশ, সভ্যতা, সূত্র ও আপনার নাম উল্লেখ করব।",
        thanks_back="সাইটে ফিরে যান",
        contact_form_h="বার্তা পাঠান",
        f_message="বার্তা", btn_contact="বার্তা পাঠান",
        email_label="ইমেইল",
        skip="বিষয়বস্তুতে যান",
    ),
}


FALLBACK_HEAD = {
    "en": "Send your contribution", "ar": "أرسل مساهمتك", "fr": "Envoyez votre contribution",
    "zh": "提交您的投稿", "bn": "আপনার অবদান পাঠান",
}

FALLBACK_TEXT = {
    "en": ("Send your work by email to horushands2025@gmail.com. The message opens with the details we need; attach your file there, or paste a Drive or WeTransfer link.",
           "Send by email", "Send a message by email to horushands2025@gmail.com."),
    "ar": ("أرسل عملك بالبريد إلى horushands2025@gmail.com. تُفتح الرسالة وفيها البيانات التي نحتاجها؛ أرفق ملفك هناك، أو ضع رابط درايف أو ويت رانزفير.",
           "أرسل بالبريد", "أرسل رسالة بالبريد إلى horushands2025@gmail.com."),
    "fr": ("Envoyez votre travail par e-mail à horushands2025@gmail.com. Le message s'ouvre avec les informations dont nous avons besoin ; joignez-y votre fichier ou collez un lien Drive ou WeTransfer.",
           "Envoyer par e-mail", "Envoyez un message par e-mail à horushands2025@gmail.com."),
    "zh": ("请把作品发到 horushands2025@gmail.com。邮件会带上我们需要的信息；请在邮件中附上文件，或粘贴 Drive 或 WeTransfer 链接。",
           "通过邮件发送", "请发邮件至 horushands2025@gmail.com。"),
    "bn": ("আপনার কাজ ইমেইলে পাঠান horushands2025@gmail.com ঠিকানায়। বার্তাটি আমাদের প্রয়োজনীয় তথ্যসহ খুলবে; সেখানে ফাইল সংযুক্ত করুন, অথবা Drive বা WeTransfer লিংক দিন।",
           "ইমেইলে পাঠান", "ইমেইলে বার্তা পাঠান horushands2025@gmail.com ঠিকানায়।"),
}

ORDER = ["en", "ar", "fr", "zh", "bn"]
HLANG = {"en": "en", "ar": "ar", "fr": "fr", "zh": "zh-Hans", "bn": "bn"}


def esc(t):
    return html.escape(t, quote=True)


def head(lang, s, kind):
    page = s["submit"] if kind == "submit" else s["thanks"]
    if kind == "submit":
        title, desc = s["title"], s["desc"]
        alts = [(HLANG[l], LANGS[l]["submit"]) for l in ORDER]
        xdef = LANGS["en"]["submit"]
    else:
        title, desc = s["thanks_title"], s["thanks_text"]
        alts = [(HLANG[l], LANGS[l]["thanks"]) for l in ORDER]
        xdef = LANGS["en"]["thanks"]
    alt_lines = "\n".join(f'<link rel="alternate" hreflang="{hl}" href="{BASE}/{f}">' for hl, f in alts)
    attrs = f'lang="{s["hlang"]}" dir="{s["dir"]}"'
    if kind == "submit" and ENDPOINT:
        attrs += f' data-thanks="{s["thanks"]}"'
    return f"""<!doctype html>
<html {attrs}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#2e3a26">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{BASE}/hero-khufu-wide.jpg">
<meta property="og:url" content="{BASE}/{page}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{BASE}/{page}">
{alt_lines}
<link rel="alternate" hreflang="x-default" href="{BASE}/{xdef}">
<link rel="icon" href="favicon.png">
<link rel="apple-touch-icon" href="logo.png">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="lang-menu.css">
<link rel="stylesheet" href="ask-horus.css">
</head>"""


def shell(lang, s, main_html, kind):
    contact = (ROOT / s["contact"]).read_text(encoding="utf-8")
    body_tag = re.search(r"<body[^>]*>", contact).group(0)
    header = re.search(r"<header class=\"site-header\">.*?</header>", contact, re.S).group(0)
    footer = re.search(r"<footer class=\"site-footer\">.*?</footer>", contact, re.S).group(0)

    # rewrite only the language switcher, never the site menu
    targets = {LANGS[l]["contact"]: (LANGS[l]["submit"] if kind == "submit" else LANGS[l]["thanks"]) for l in ORDER}
    lm = re.search(r'<ul class="langmenu__list".*?</ul>', header, re.S)
    block = lm.group(0)
    for old, new in targets.items():
        block = block.replace(f'href="{old}"', f'href="{new}"')
    page = s["submit"] if kind == "submit" else s["thanks"]
    block = block.replace(' aria-current="page"', "")
    block = re.sub(rf'(<a href="{re.escape(page)}")', r'\1 aria-current="page"', block, count=1)
    header = header[:lm.start()] + block + header[lm.end():]

    return "\n".join([
        head(lang, s, kind),
        body_tag,
        f'<a class="skip" href="#main">{esc(s["skip"])}</a>',
        header,
        '<main id="main">',
        main_html,
        "</main>",
        footer,
        *relay_scripts(kind),
        '<script src="lang-menu.js" defer></script>',
        '<script src="ask-horus.js?v=20261231" defer></script>',
        "</body>",
        "</html>",
        "",
    ])


def row(label, field_id, name, typ="text", required=True, hint=None):
    req = ' <span class="form__req">*</span>' if required else ""
    r = ' required' if required else ""
    out = (f'      <div class="form__row">\n'
           f'        <label for="{field_id}">{esc(label)}{req}</label>\n'
           f'        <input id="{field_id}" type="{typ}" name="{name}"{r}>\n')
    if hint:
        out += f'        <p class="form__hint">{esc(hint)}</p>\n'
    out += "      </div>\n"
    return out


def area(label, field_id, name, required=True, hint=None, rows=6):
    req = ' <span class="form__req">*</span>' if required else ""
    r = ' required' if required else ""
    out = (f'      <div class="form__row">\n'
           f'        <label for="{field_id}">{esc(label)}{req}</label>\n'
           f'        <textarea id="{field_id}" name="{name}" rows="{rows}"{r}></textarea>\n')
    if hint:
        out += f'        <p class="form__hint">{esc(hint)}</p>\n'
    out += "      </div>\n"
    return out


def relay_scripts(kind):
    """The endpoint and the sender, only on a submit page that has an endpoint."""
    if kind != "submit" or not ENDPOINT:
        return []
    return [f'<script>window.HORUS_SUBMIT_ENDPOINT = "{ENDPOINT}";</script>',
            '<script src="form-submit.js" defer></script>']


def hidden_fields(s, subject):
    return '      <input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">'


def mailto_panel(s):
    import urllib.parse
    lines = [f"{s['f_name']}: ", f"{s['f_email']}: ", f"{s['f_country']}: ", f"{s['f_city']}: ",
             f"{s['f_type']}: ", f"{s['f_title']}: ", f"{s['f_desc_sources']}: ",
             f"{s['f_credit']}: ", f"{s['f_link']}: "]
    body = "\n".join(lines)
    href = ("mailto:" + EMAIL + "?subject=" + urllib.parse.quote(s["subj"]) +
            "&body=" + urllib.parse.quote(body))
    wa = "https://wa.me/201200773801"
    return f'''    <div class="form form-card">
      <p class="form__hint">{esc(s["fallback_note"])}</p>
      <div class="form__actions">
        <a class="btn" href="{href}">{esc(s["fallback_btn"])}</a>
        <a class="btn" href="{wa}">WhatsApp</a>
      </div>
    </div>'''


def submit_main(lang, s):
    f = []
    heading = FALLBACK_HEAD[lang] if FALLBACK else s["form_h"]
    f.append(f'    <h2 class="title">{esc(heading)}</h2>\n    <div class="rule"></div>')
    if FALLBACK:
        f.append(mailto_panel(s))
    else:
        f.append(f'''    <form class="form form-card" data-relay novalidate>
{hidden_fields(s, s['subj'])}''')
        f.append(row(s["f_name"], "s-name", "Name"))
        f.append(row(s["f_email"], "s-email", "Email", typ="email"))
        f.append('      <div class="form__row form__row--two">')
        f.append(row(s["f_country"], "s-country", "Country", required=False).replace("\n      ", "\n        "))
        f.append(row(s["f_city"], "s-city", "City", required=False).replace("\n      ", "\n        "))
        f.append('      </div>')
        opts = "\n".join(f'          <option value="{esc(c)}">{esc(c)}</option>' for c in s["types"])
        f.append(f'''      <div class="form__row">
        <label for="s-type">{esc(s['f_type'])}</label>
        <select id="s-type" name="Contribution type">
          <option value="">—</option>
{opts}
        </select>
      </div>''')
        f.append(row(s["f_title"], "s-title", "Title"))
        f.append(area(s["f_desc_sources"], "s-desc", "Description and sources", rows=8, hint=s["hint_desc_sources"]))
        f.append(row(s["f_credit"], "s-credit", "Credit name", required=False, hint=s["hint_credit"]))
        f.append(row(s["f_file"], "s-file", "Attachment", typ="file", required=False, hint=s["hint_file"]))
        f.append(row(s["f_link"], "s-link", "File link", typ="url", required=False, hint=s["hint_link"]))
        f.append(f'''      <label class="form__check">
        <input type="checkbox" name="Consent" value="confirmed" required>
        <span>{esc(s['consent'])}</span>
      </label>
      <p class="form__privacy">{esc(s['privacy'])}</p>
      <p class="form__note" id="relay-note" hidden></p>
      <div class="form__actions">
        <button class="btn" type="submit">{esc(s['btn'])}</button>
      </div>
    </form>''')
        if PANEL_ALONGSIDE:
            f.append(mailto_panel(s))

    intro = s["intro"][0] if FALLBACK else (s["intro"][0] + " " + s["intro"][1] + f'<a href="mailto:{EMAIL}">{EMAIL}</a>' + s["or_email"])
    return "\n".join([
        '<section class="page-hero">',
        '<div class="wrap">',
        f'<p class="eyebrow">{esc(s["eyebrow"])}</p><h1>{esc(s["h1"])}</h1>',
        f'<p class="page-hero__sub">{esc(s["sub"])}</p>',
        '<div class="rule"></div>',
        '</div>',
        '</section>',
        '<section class="page-section page-section--olive">',
        '<div class="wrap">',
        f'<div class="prose"><p>{intro}</p></div>',
        *f,
        '</div>',
        '</section>',
    ])


def thanks_main(lang, s):
    return "\n".join([
        '<section class="page-hero">',
        '<div class="wrap">',
        f'<h1>{esc(s["thanks_h1"])}</h1>',
        '<div class="rule"></div>',
        '</div>',
        '</section>',
        '<section class="page-section page-section--olive">',
        '<div class="wrap">',
        f'<div class="prose"><p>{esc(s["thanks_text"])}</p>'
        f'<p><a class="btn" href="index.html">{esc(s["thanks_back"])}</a></p></div>',
        '</div>',
        '</section>',
    ])


def contact_form(lang, s):
    """The contact page keeps the email route in every state.

    The relay takes a contribution: name, email, title, description, consent.
    A contact message has no title or sources, so it would be refused there.
    Her rule for contact is the project email, with WhatsApp for a quick word.
    """
    import urllib.parse
    href = "mailto:" + EMAIL + "?subject=" + urllib.parse.quote(s["subj_contact"])
    return "\n".join([
        f'<h2 class="title">{esc(s["contact_form_h"])}</h2>', '<div class="rule"></div>',
        '<div class="form form-card">',
        f'  <p class="form__hint">{esc(s["fallback_contact"])}</p>',
        f'  <div class="form__actions"><a class="btn" href="{href}">{esc(s["fallback_btn"])}</a>'
        f'<a class="btn" href="https://wa.me/201200773801">WhatsApp</a></div>',
        '</div>',
    ])


def fix_contact_cards(h):
    """The three contact cards are siblings, never nested inside one another.

    A hand edit once left the email card inside the Instagram card, which draws
    it as a box within a box. This rebuilds the row the way it is meant to read.
    """
    m = re.search(r'<div class="contact-cards">.*?</div></div></div>', h, re.S)
    if not m:
        return h
    block = m.group(0)
    if '</a><div class="contact-card">' in block:
        block = block.replace('</a><div class="contact-card">', '</a></div><div class="contact-card">', 1)
        block = block[: -len('</div></div></div>')] + '</div></div>'
    return h[: m.start()] + block + h[m.end():]


def patch_contact(lang, s):
    path = ROOT / s["contact"]
    h = path.read_text(encoding="utf-8")
    before = h
    h = fix_contact_cards(h)

    card = (f'<div class="contact-card"><h3>{esc(s["email_label"])}</h3>'
            f'<a href="mailto:{EMAIL}">{EMAIL}</a></div>')
    if f'mailto:{EMAIL}' not in h:
        h = h.replace('</div></div><div class="prose">', card + '</div></div><div class="prose">', 1)

    # Exactly one "send a message" block: drop every copy, then place one.
    block = contact_form(lang, s)
    head = f'<h2 class="title">{esc(s["contact_form_h"])}</h2>\n<div class="rule"></div>\n'
    panel = re.search(r'<div class="form form-card">.*?</div>\n</div>', block, re.S)
    h = h.replace(head, "")
    if panel:
        h = h.replace(panel.group(0), "")
    anchor = '</div>\n\n</div>\n</section>'
    main_end = h.find('</main>')
    if main_end == -1:
        main_end = len(h)
    sec = h.rfind('</section>', 0, main_end)
    if sec != -1:
        close = h.rfind('</div>', 0, sec)
        if close != -1:
            h = h[:close].rstrip('\n') + '\n' + block + '\n\n' + h[close:]

    if h != before:
        path.write_text(h, encoding="utf-8")
        return True
    return False


def main():
    for lang in ORDER:
        s = LANGS[lang]
        s["fallback_note"], s["fallback_btn"], s["fallback_contact"] = FALLBACK_TEXT[lang]
        (ROOT / s["submit"]).write_text(shell(lang, s, submit_main(lang, s), "submit"), encoding="utf-8")
        (ROOT / s["thanks"]).write_text(shell(lang, s, thanks_main(lang, s), "thanks"), encoding="utf-8")
        print("built", s["submit"], "and", s["thanks"])
        print("  contact patched:", patch_contact(lang, s))


if __name__ == "__main__":
    main()
