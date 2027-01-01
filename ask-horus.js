/* =========================================================
   Ask Horus — the assistant panel for the H2C site.
   Talks to the same Worker the Ask Horus app uses
   (askhorus.horushands.workers.dev). No key lives in the page;
   the daily cap is counted on the server, per visitor.
   ========================================================= */
(function () {
  'use strict';

  /* The website endpoint: per-visitor-IP daily cap plus a global daily ceiling,
     counted on the server, origin-locked to this site. */
  var ENDPOINT = window.AH_ENDPOINT || 'https://askhorus.horushands.workers.dev/ask-web';
  var ICON = 'ask-horus-icon.png';          /* her logo: nav size */
  var MARK = 'ask-horus-mark.png';          /* her logo: panel header size */
  var LANGS = ['ar', 'en', 'de', 'fr', 'zh', 'bn'];
  var PAGE = {
    ar: 'ask-ar.html', en: 'ask.html', de: 'ask-de.html',
    fr: 'ask-fr.html', zh: 'ask-zh.html', bn: 'ask-bn.html'
  };

  var T = {
    en: {
      sub: 'YOUR GUIDE TO EGYPT\u2019S HISTORY', dir: 'ltr',
      welcome: 'Ask about Egypt\u2019s history, monuments, museums, and the people and places behind them. Every answer comes with its sources.',
      ph: 'Ask Horus anything about Egypt...', send: 'Send',
      thinking: 'Horus is thinking...', sources: 'SOURCES',
      copy: 'Copy', copied: 'Copied', noSource: 'No source was cited for this answer.',
      conf: { established: 'Confirmed', disputed: 'Disputed', unverified: 'Unverified' },
      errLimit: 'You have used today\u2019s questions. Come back tomorrow.',
      errBusy: 'The assistant is at its limit right now. Try again in a little while.',
      errNet: 'No connection. Check your network and try again.',
      errGeneric: 'Something went wrong. Try again.',
      retry: 'Try again', updated: 'Updated', close: 'Close',
      left: '{n} of {m} questions left today',
      nav: ['Home', 'History', 'Photography', 'Ask'],
      home: 'index.html', history: 'history.html', photography: 'photography.html'
    },
    ar: {
      sub: '\u062f\u0644\u064a\u0644\u0643 \u0644\u062a\u0627\u0631\u064a\u062e \u0645\u0635\u0631', dir: 'rtl',
      welcome: '\u0627\u0633\u0623\u0644 \u0639\u0646 \u062a\u0627\u0631\u064a\u062e \u0645\u0635\u0631 \u0648\u0622\u062b\u0627\u0631\u0647\u0627 \u0648\u0645\u062a\u0627\u062d\u0641\u0647\u0627\u060c \u0648\u0627\u0644\u0646\u0627\u0633 \u0648\u0627\u0644\u0623\u0645\u0627\u0643\u0646 \u0627\u0644\u0644\u064a \u0648\u0631\u0627\u0647\u0627. \u0643\u0644 \u0625\u062c\u0627\u0628\u0629 \u0645\u0639\u0627\u0647\u0627 \u0645\u0635\u0627\u062f\u0631\u0647\u0627.',
      ph: 'اسأل حورس عن أي حاجة في مصر...', send: 'إرسال',
      thinking: 'حورس بيفكر...', sources: 'المصادر',
      copy: 'نسخ', copied: 'اتنسخ', noSource: 'الإجابة دي من غير مصدر مذكور.',
      conf: { established: 'مؤكد', disputed: 'متنازع عليه', unverified: 'غير مؤكد' },
      errLimit: 'خلصت أسئلة النهاردة. ارجع بكرة.',
      errBusy: 'المساعد على آخره دلوقتي. حاول تاني بعد شوية.',
      errNet: 'مفيش اتصال. اتأكد من النت وحاول تاني.',
      errGeneric: 'حصلت مشكلة. حاول تاني.',
      retry: 'حاول تاني', updated: 'آخر تحديث', close: 'إغلاق',
      left: 'فاضل {n} من {m} سؤال النهاردة',
      nav: ['الرئيسية', 'التاريخ', 'التصوير', 'اسأل حورس'],
      home: 'ar.html', history: 'ar-history.html', photography: 'ar-photography.html'
    },
    de: {
      sub: 'DEIN WEGWEISER DURCH \u00c4GYPTENS GESCHICHTE', dir: 'ltr',
      welcome: 'Frag nach Geschichte, Denkm\u00e4lern, Museen und den Menschen und Orten dahinter. Jede Antwort kommt mit ihren Quellen.',
      ph: 'Frag Horus alles \u00fcber \u00c4gypten...', send: 'Senden',
      thinking: 'Horus denkt nach...', sources: 'QUELLEN',
      copy: 'Kopieren', copied: 'Kopiert', noSource: 'Für diese Antwort wurde keine Quelle genannt.',
      conf: { established: 'Best\u00e4tigt', disputed: 'Umstritten', unverified: 'Unbest\u00e4tigt' },
      errLimit: 'Du hast die Fragen f\u00fcr heute aufgebraucht. Komm morgen wieder.',
      errBusy: 'Der Assistent ist gerade ausgelastet. Versuche es sp\u00e4ter erneut.',
      errNet: 'Keine Verbindung. Pr\u00fcfe dein Netz und versuche es erneut.',
      errGeneric: 'Etwas ist schiefgelaufen. Versuche es erneut.',
      retry: 'Erneut versuchen', updated: 'Aktualisiert', close: 'Schlie\u00dfen',
      left: 'Noch {n} von {m} Fragen heute',
      nav: ['Start', 'Geschichte', 'Fotografie', 'Fragen'],
      home: 'index.html', history: 'history.html', photography: 'photography.html'
    },
    fr: {
      sub: 'VOTRE GUIDE DE L\u2019HISTOIRE DE L\u2019\u00c9GYPTE', dir: 'ltr',
      welcome: 'Posez une question sur l\u2019histoire, les monuments, les mus\u00e9es, et les gens et les lieux qui les entourent. Chaque r\u00e9ponse vient avec ses sources.',
      ph: 'Demandez \u00e0 Horus tout sur l\u2019\u00c9gypte...', send: 'Envoyer',
      thinking: 'Horus r\u00e9fl\u00e9chit...', sources: 'SOURCES',
      copy: 'Copier', copied: 'Copi\u00e9',
      conf: { established: 'Confirm\u00e9', disputed: 'Contest\u00e9', unverified: 'Non v\u00e9rifi\u00e9' },
      errLimit: 'Vous avez utilis\u00e9 vos questions du jour. Revenez demain.',
      errBusy: 'L\u2019assistant est satur\u00e9 pour le moment. R\u00e9essayez plus tard.',
      errNet: 'Pas de connexion. V\u00e9rifiez votre r\u00e9seau et r\u00e9essayez.',
      errGeneric: 'Une erreur est survenue. R\u00e9essayez.',
      retry: 'R\u00e9essayer', updated: 'Mis \u00e0 jour', close: 'Fermer',
      left: '{n} questions sur {m} restantes aujourd\u2019hui',
      nav: ['Accueil', 'Histoire', 'Photographie', 'Demander'],
      home: 'index.html', history: 'history.html', photography: 'photography.html'
    },
    zh: {
      sub: '\u4f60\u7684\u57c3\u53ca\u5386\u53f2\u5411\u5bfc', dir: 'ltr',
      welcome: '\u53ef\u4ee5\u95ee\u57c3\u53ca\u7684\u5386\u53f2\u3001\u53e4\u8ff9\u3001\u535a\u7269\u9986\uff0c\u4ee5\u53ca\u5b83\u4eec\u80cc\u540e\u7684\u4eba\u4e0e\u5730\u65b9\u3002\u6bcf\u4e2a\u56de\u7b54\u90fd\u4f1a\u9644\u4e0a\u6765\u6e90\u3002',
      ph: '\u5411\u8377\u9c81\u65af\u63d0\u95ee\u4efb\u4f55\u5173\u4e8e\u57c3\u53ca\u7684\u95ee\u9898\u2026\u2026', send: '\u53d1\u9001',
      thinking: '\u8377\u9c81\u65af\u6b63\u5728\u601d\u8003\u2026\u2026', sources: '\u6765\u6e90',
      copy: '\u590d\u5236', copied: '\u5df2\u590d\u5236',
      conf: { established: '\u5df2\u786e\u8ba4', disputed: '\u6709\u4e89\u8bae', unverified: '\u672a\u6838\u5b9e' },
      errLimit: '\u4eca\u5929\u7684\u63d0\u95ee\u6b21\u6570\u5df2\u7528\u5b8c\uff0c\u660e\u5929\u518d\u6765\u3002',
      errBusy: '\u52a9\u624b\u76ee\u524d\u5df2\u6ee1\u8f7d\uff0c\u8bf7\u7a0d\u540e\u518d\u8bd5\u3002',
      errNet: '\u7f51\u7edc\u672a\u8fde\u63a5\uff0c\u8bf7\u68c0\u67e5\u540e\u91cd\u8bd5\u3002',
      errGeneric: '\u51fa\u4e86\u70b9\u95ee\u9898\uff0c\u8bf7\u91cd\u8bd5\u3002',
      retry: '\u91cd\u8bd5', updated: '\u66f4\u65b0\u4e8e', close: '\u5173\u95ed',
      left: '\u4eca\u5929\u5269\u4e0b {n}/{m} \u6b21\u63d0\u95ee',
      nav: ['\u9996\u9875', '\u5386\u53f2', '\u6444\u5f71', '\u63d0\u95ee'],
      home: 'index.html', history: 'history.html', photography: 'photography.html'
    },
    bn: {
      sub: '\u0986\u09aa\u09a8\u09be\u09b0 \u09ae\u09bf\u09b6\u09b0\u09c7\u09b0 \u0987\u09a4\u09bf\u09b9\u09be\u09b8 \u0997\u09be\u0987\u09a1', dir: 'ltr',
      welcome: '\u09ae\u09bf\u09b6\u09b0\u09c7\u09b0 \u0987\u09a4\u09bf\u09b9\u09be\u09b8, \u09b8\u09cd\u09ae\u09c3\u09a4\u09bf\u09b8\u09cd\u09a4\u09ae\u09cd\u09ad, \u099c\u09be\u09a6\u09c1\u0998\u09b0 \u098f\u09ac\u0982 \u09a4\u09be\u09b0 \u09aa\u09c7\u099b\u09a8\u09c7\u09b0 \u09ae\u09be\u09a8\u09c1\u09b7 \u0993 \u099c\u09be\u09df\u0997\u09be \u09a8\u09bf\u09df\u09c7 \u099c\u09bf\u099c\u09cd\u099e\u09be\u09b8\u09be \u0995\u09b0\u09c1\u09a8\u0964 \u09aa\u09cd\u09b0\u09a4\u09bf\u099f\u09bf \u0989\u09a4\u09cd\u09a4\u09b0\u09c7\u09b0 \u09b8\u0999\u09cd\u0997\u09c7 \u09b8\u09c2\u09a4\u09cd\u09b0 \u09a5\u09be\u0995\u09c7\u0964',
      ph: '\u09ae\u09bf\u09b6\u09b0 \u09b8\u09ae\u09cd\u09aa\u09b0\u09cd\u0995\u09c7 \u09b9\u09cb\u09b0\u09be\u09b8\u0995\u09c7 \u09af\u09be \u0996\u09c1\u09b6\u09bf \u099c\u09bf\u099c\u09cd\u099e\u09be\u09b8\u09be \u0995\u09b0\u09c1\u09a8...', send: '\u09aa\u09be\u09a0\u09be\u09a8',
      thinking: '\u09b9\u09cb\u09b0\u09be\u09b8 \u09ad\u09be\u09ac\u099b\u09c7...', sources: '\u09b8\u09c2\u09a4\u09cd\u09b0',
      copy: '\u0995\u09aa\u09bf', copied: '\u0995\u09aa\u09bf \u09b9\u09df\u09c7\u099b\u09c7',
      conf: { established: '\u09a8\u09bf\u09b6\u09cd\u099a\u09bf\u09a4', disputed: '\u09ac\u09bf\u09a4\u09b0\u09cd\u0995\u09bf\u09a4', unverified: '\u09af\u09be\u099a\u09be\u0987 \u09b9\u09df\u09a8\u09bf' },
      errLimit: '\u0986\u099c\u0995\u09c7\u09b0 \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8 \u09b6\u09c7\u09b7\u0964 \u0995\u09be\u09b2 \u0986\u09ac\u09be\u09b0 \u0986\u09b8\u09c1\u09a8\u0964',
      errBusy: '\u09b8\u09b9\u09be\u09df\u0995 \u098f\u0996\u09a8 \u09ac\u09cd\u09af\u09b8\u09cd\u09a4\u0964 \u0995\u09bf\u099b\u09c1\u0995\u09cd\u09b7\u09a3 \u09aa\u09b0\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964',
      errNet: '\u0987\u09a8\u09cd\u099f\u09be\u09b0\u09a8\u09c7\u099f \u09b8\u0982\u09af\u09cb\u0997 \u09a8\u09c7\u0987\u0964 \u09a8\u09c7\u099f\u0993\u09df\u09be\u09b0\u09cd\u0995 \u09a6\u09c7\u0996\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964',
      errGeneric: '\u0995\u09bf\u099b\u09c1 \u09ad\u09c1\u09b2 \u09b9\u09df\u09c7\u099b\u09c7\u0964 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964',
      retry: '\u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be', updated: '\u09b9\u09be\u09b2\u09a8\u09be\u0997\u09be\u09a6', close: '\u09ac\u09a8\u09cd\u09a7',
      left: '\u0986\u099c \u09ac\u09be\u0995\u09bf {n}/{m} \u099f\u09bf \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8',
      nav: ['\u09b9\u09cb\u09ae', '\u0987\u09a4\u09bf\u09b9\u09be\u09b8', '\u09ab\u099f\u09cb\u0997\u09cd\u09b0\u09be\u09ab\u09bf', '\u099c\u09bf\u099c\u09cd\u099e\u09be\u09b8\u09be'],
      home: 'index.html', history: 'history.html', photography: 'photography.html'
    }
  };

  /* the three translations written after the table, to keep the escapes readable */
  T.fr.noSource = 'Aucune source n’a été citée pour cette réponse.';
  T.zh.noSource = '此回答未标注来源。';
  T.bn.noSource = 'এই উত্তরে কোনো সূত্র উল্লেখ করা হয়নি।';

  /* ---------- privacy notice, verification label, and the rate-limit wording ----------
     Kept out of the table above so the table stays readable. Every language the
     panel speaks gets the same notice: the question goes to Google, the free tier
     may use it to improve Google's products, so nothing sensitive. */
  var PRIVACY = {
    en: 'Your question goes to Google\u2019s Gemini service. On the free version Google may use it to improve its products, so don\u2019t type anything sensitive: passwords, card numbers or private personal details.',
    ar: '\u0633\u0624\u0627\u0644\u0643 \u0628\u064a\u062a\u0628\u0639\u062a \u0644\u062e\u062f\u0645\u0629 Gemini \u0645\u0646 \u062c\u0648\u062c\u0644. \u0641\u064a \u0627\u0644\u0646\u0633\u062e\u0629 \u0627\u0644\u0645\u062c\u0627\u0646\u064a\u0629 \u062c\u0648\u062c\u0644 \u0645\u0645\u0643\u0646 \u062a\u0633\u062a\u062e\u062f\u0645\u0647 \u0641\u064a \u062a\u062d\u0633\u064a\u0646 \u0645\u0646\u062a\u062c\u0627\u062a\u0647\u0627\u060c \u0641\u0645\u062a\u0643\u062a\u0628\u0634 \u0623\u064a \u062d\u0627\u062c\u0629 \u062d\u0633\u0627\u0633\u0629: \u0643\u0644\u0645\u0627\u062a \u0633\u0631\u060c \u0623\u0631\u0642\u0627\u0645 \u0643\u0631\u0648\u062a\u060c \u0623\u0648 \u062a\u0641\u0627\u0635\u064a\u0644 \u0634\u062e\u0635\u064a\u0629.',
    de: 'Deine Frage geht an Googles Dienst Gemini. In der kostenlosen Version kann Google sie zur Verbesserung seiner Produkte verwenden. Schreibe deshalb nichts Sensibles: Passw\u00f6rter, Kartennummern oder private Angaben.',
    fr: 'Votre question est envoy\u00e9e au service Gemini de Google. Dans la version gratuite, Google peut l\u2019utiliser pour am\u00e9liorer ses produits. N\u2019\u00e9crivez donc rien de sensible : mots de passe, num\u00e9ros de carte ou donn\u00e9es personnelles.',
    zh: '\u4f60\u7684\u95ee\u9898\u4f1a\u53d1\u9001\u7ed9 Google \u7684 Gemini \u670d\u52a1\u3002\u5728\u514d\u8d39\u7248\u4e2d\uff0cGoogle \u53ef\u80fd\u7528\u5b83\u6765\u6539\u8fdb\u4ea7\u54c1\uff0c\u6240\u4ee5\u4e0d\u8981\u8f93\u5165\u654f\u611f\u5185\u5bb9\uff1a\u5bc6\u7801\u3001\u5361\u53f7\u6216\u4e2a\u4eba\u9690\u79c1\u3002',
    bn: '\u0986\u09aa\u09a8\u09be\u09b0 \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8 Google-\u098f\u09b0 Gemini \u09b8\u09c7\u09ac\u09be\u09df \u09aa\u09be\u09a0\u09be\u09a8\u09cb \u09b9\u09df\u0964 \u09ac\u09bf\u09a8\u09be\u09ae\u09c2\u09b2\u09cd\u09af\u09c7\u09b0 \u09b8\u0982\u09b8\u09cd\u0995\u09b0\u09a3\u09c7 Google \u098f\u099f\u09bf \u09a4\u09be\u09b0 \u09aa\u09a3\u09cd\u09af \u0989\u09a8\u09cd\u09a8\u09a4 \u0995\u09b0\u09a4\u09c7 \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 \u0995\u09b0\u09a4\u09c7 \u09aa\u09be\u09b0\u09c7, \u09a4\u09be\u0987 \u09b8\u0982\u09ac\u09c7\u09a6\u09a8\u09b6\u09c0\u09b2 \u0995\u09bf\u099b\u09c1 \u09b2\u09bf\u0996\u09ac\u09c7\u09a8 \u09a8\u09be: \u09aa\u09be\u09b8\u0993\u09df\u09be\u09b0\u09cd\u09a1, \u0995\u09be\u09b0\u09cd\u09a1 \u09a8\u09ae\u09cd\u09ac\u09b0 \u09ac\u09be \u09ac\u09cd\u09af\u0995\u09cd\u09a4\u09bf\u0997\u09a4 \u09a4\u09a5\u09cd\u09af\u0964'
  };
  var VERIFIED = {
    en: 'Verified', ar: '\u0622\u062e\u0631 \u062a\u062d\u0642\u0642', de: 'Gepr\u00fcft',
    fr: 'V\u00e9rifi\u00e9 le', zh: '\u6838\u5bf9\u4e8e', bn: '\u09af\u09be\u099a\u09be\u0987'
  };
  var SOON = {
    en: 'shortly', ar: '\u0634\u0648\u064a\u0629', de: 'kurz',
    fr: 'bient\u00f4t', zh: '\u7a0d\u540e', bn: '\u09b6\u09c0\u0998\u09cd\u09b0\u0987'
  };
  var MSG = {
    en: {
      errMinute: 'Too many questions in a row. Wait {n} seconds and try again.',
      errVisitor: 'You have used today\u2019s questions. Come back after {time}.',
      errBusy: 'Lots of questions right now. It will be back around {time}.',
      errGlobal: 'The service has reached its daily ceiling. Try again tomorrow.',
      errCaptcha: 'The security check did not pass. Please try once more.',
      errOrigin: 'The assistant cannot be reached from this site right now.',
      errUpstream: 'The assistant is not answering right now. Try again in a little while.'
    },
    ar: {
      errMinute: '\u0641\u064a\u0647 \u0623\u0633\u0626\u0644\u0629 \u0643\u062a\u064a\u0631 \u0648\u0631\u0627 \u0628\u0639\u0636. \u0627\u0633\u062a\u0646\u0649 {n} \u062b\u0627\u0646\u064a\u0629 \u0648\u062d\u0627\u0648\u0644 \u062a\u0627\u0646\u064a.',
      errVisitor: '\u062e\u0644\u0635\u062a \u0623\u0633\u0626\u0644\u062a\u0643 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629\u060c \u062a\u0631\u062c\u0639 \u0628\u0639\u062f {time}.',
      errBusy: '\u0641\u064a \u0623\u0633\u0626\u0644\u0629 \u0643\u062a\u064a\u0631 \u062f\u0644\u0648\u0642\u062a\u064a\u060c \u0647\u064a\u0631\u062c\u0639 \u062d\u0648\u0627\u0644\u064a {time}.',
      errGlobal: '\u0627\u0644\u062e\u062f\u0645\u0629 \u0648\u0635\u0644\u062a \u0633\u0642\u0641\u0647\u0627 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629. \u062d\u0627\u0648\u0644 \u062a\u0627\u0646\u064a \u0628\u0643\u0631\u0629.',
      errCaptcha: '\u0641\u062d\u0635 \u0627\u0644\u0623\u0645\u0627\u0646 \u0645\u0645\u0631\u0634. \u062d\u0627\u0648\u0644 \u0645\u0631\u0629 \u0643\u0645\u0627\u0646.',
      errOrigin: '\u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0634 \u0642\u0627\u062f\u0631 \u064a\u0648\u0635\u0644 \u0644\u0644\u0645\u0633\u0627\u0639\u062f \u062f\u0644\u0648\u0642\u062a\u064a.',
      errUpstream: '\u0627\u0644\u0645\u0633\u0627\u0639\u062f \u0645\u0634 \u0628\u064a\u0631\u062f \u062f\u0644\u0648\u0642\u062a\u064a. \u062d\u0627\u0648\u0644 \u062a\u0627\u0646\u064a \u0628\u0639\u062f \u0634\u0648\u064a\u0629.'
    },
    de: {
      errMinute: 'Zu viele Fragen hintereinander. Warte {n} Sekunden und versuche es erneut.',
      errVisitor: 'Du hast die Fragen f\u00fcr heute aufgebraucht. Komm nach {time} wieder.',
      errBusy: 'Gerade sind viele Fragen unterwegs. Gegen {time} geht es weiter.',
      errGlobal: 'Der Dienst hat heute sein Tageslimit erreicht. Versuche es morgen erneut.',
      errCaptcha: 'Die Sicherheitspr\u00fcfung war nicht erfolgreich. Versuche es bitte noch einmal.',
      errOrigin: 'Der Assistent ist von dieser Seite gerade nicht erreichbar.',
      errUpstream: 'Der Assistent antwortet gerade nicht. Versuche es gleich noch einmal.'
    },
    fr: {
      errMinute: 'Trop de questions d\u2019affil\u00e9e. Attendez {n} secondes et r\u00e9essayez.',
      errVisitor: 'Vous avez utilis\u00e9 les questions du jour. Revenez apr\u00e8s {time}.',
      errBusy: 'Beaucoup de questions en ce moment. \u00c7a revient vers {time}.',
      errGlobal: 'Le service a atteint son plafond du jour. R\u00e9essayez demain.',
      errCaptcha: 'La v\u00e9rification de s\u00e9curit\u00e9 n\u2019a pas abouti. R\u00e9essayez une fois.',
      errOrigin: 'L\u2019assistant n\u2019est pas joignable depuis ce site pour le moment.',
      errUpstream: 'L\u2019assistant ne r\u00e9pond pas pour le moment. R\u00e9essayez dans un instant.'
    },
    zh: {
      errMinute: '\u8fde\u7eed\u63d0\u95ee\u592a\u591a\uff0c\u8bf7\u7b49 {n} \u79d2\u540e\u518d\u8bd5\u3002',
      errVisitor: '\u4eca\u5929\u7684\u63d0\u95ee\u6b21\u6570\u5df2\u7528\u5b8c\uff0c{time} \u4e4b\u540e\u518d\u56de\u6765\u3002',
      errBusy: '\u73b0\u5728\u63d0\u95ee\u5f88\u591a\uff0c{time} \u5de6\u53f3\u6062\u590d\u3002',
      errGlobal: '\u670d\u52a1\u4eca\u5929\u5df2\u8fbe\u5230\u4e0a\u9650\uff0c\u8bf7\u660e\u5929\u518d\u8bd5\u3002',
      errCaptcha: '\u5b89\u5168\u9a8c\u8bc1\u6ca1\u6709\u901a\u8fc7\uff0c\u8bf7\u518d\u8bd5\u4e00\u6b21\u3002',
      errOrigin: '\u5f53\u524d\u65e0\u6cd5\u4ece\u6b64\u7ad9\u70b9\u8fde\u63a5\u5230\u52a9\u624b\u3002',
      errUpstream: '\u52a9\u624b\u6682\u65f6\u6ca1\u6709\u54cd\u5e94\uff0c\u8bf7\u7a0d\u540e\u518d\u8bd5\u3002'
    },
    bn: {
      errMinute: '\u09aa\u09b0\u09aa\u09b0 \u0985\u09a8\u09c7\u0995 \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8 \u098f\u09b8\u09c7\u099b\u09c7\u0964 {n} \u09b8\u09c7\u0995\u09c7\u09a8\u09cd\u09a1 \u0985\u09aa\u09c7\u0995\u09cd\u09b7\u09be \u0995\u09b0\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964',
      errVisitor: '\u0986\u099c\u0995\u09c7\u09b0 \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8 \u09b6\u09c7\u09b7\u0964 {time}-\u098f\u09b0 \u09aa\u09b0\u09c7 \u0986\u09ac\u09be\u09b0 \u0986\u09b8\u09c1\u09a8\u0964',
      errBusy: '\u098f\u0996\u09a8 \u0985\u09a8\u09c7\u0995 \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8 \u0986\u09b8\u099b\u09c7\u0964 {time}-\u098f\u09b0 \u09a6\u09bf\u0995\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964',
      errGlobal: '\u09b8\u09c7\u09ac\u09be \u0986\u099c\u0995\u09c7\u09b0 \u09b8\u09c0\u09ae\u09be\u09df \u09aa\u09cc\u0981\u099b\u09c7 \u0997\u09c7\u099b\u09c7\u0964 \u0995\u09be\u09b2 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964',
      errCaptcha: '\u09a8\u09bf\u09b0\u09be\u09aa\u09a4\u09cd\u09a4\u09be \u09af\u09be\u099a\u09be\u0987 \u09b8\u09ae\u09cd\u09aa\u09a8\u09cd\u09a8 \u09b9\u09df\u09a8\u09bf\u0964 \u0986\u09b0\u09c7\u0995\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964',
      errOrigin: '\u098f\u0987 \u09b8\u09be\u0987\u099f \u09a5\u09c7\u0995\u09c7 \u098f\u0996\u09a8 \u09b8\u09b9\u09be\u09df\u0995\u09c7 \u09aa\u09cc\u0981\u099b\u09be\u09a8\u09cb \u09af\u09be\u099a\u09cd\u099b\u09c7 \u09a8\u09be\u0964',
      errUpstream: '\u09b8\u09b9\u09be\u09df\u0995 \u098f\u0996\u09a8 \u0989\u09a4\u09cd\u09a4\u09b0 \u09a6\u09bf\u099a\u09cd\u099b\u09c7 \u09a8\u09be\u0964 \u098f\u0995\u099f\u09c1 \u09aa\u09b0\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09c1\u09a8\u0964'
    }
  };
  var CHECK = {
    en: 'Please finish the security check first.',
    ar: 'خلّص فحص الأمان الأول.',
    de: 'Bitte schließe zuerst die Sicherheitsprüfung ab.',
    fr: 'Terminez d’abord la vérification de sécurité.',
    zh: '请先完成安全验证。',
    bn: 'আগে নিরাপত্তা যাচাই শেষ করুন।'
  };
  Object.keys(T).forEach(function (k) {
    T[k].privacy = PRIVACY[k] || PRIVACY.en;
    T[k].verified = VERIFIED[k] || VERIFIED.en;
    T[k].soon = SOON[k] || SOON.en;
    T[k].errCheck = CHECK[k] || CHECK.en;
    var m = MSG[k] || MSG.en;
    Object.keys(m).forEach(function (key) { T[k][key] = m[key]; });
  });

  function lang(x) { return T[x] ? x : 'en'; }
  function siteLang() { return lang((document.documentElement.lang || 'en').toLowerCase().slice(0, 2)); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function icon(name) {
    var svg = {
      home: '<path d="M3 10.5 12 3l9 7.5V21H3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
      history: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5.5l3.5 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      photography: '<rect x="3" y="6" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 6l1.5-2h5L16 6" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      chat: '<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
      close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      send: '<path d="M3 11.5 21 3l-8.5 18-2.2-7.3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
    }[name] || '';
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = svg;
    return s;
  }

  /* ---------- captcha: Cloudflare Turnstile ----------
     The widget renders into the panel's .ah-turnstile slot. The sitekey is public;
     the secret lives on the Worker, which verifies the token. A token is spent once,
     so the widget is reset after every request and on a 403 captcha. */
  var TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  var TURNSTILE_SITEKEY = '0x4AAAAAAHMu-fDo93ujzXxA';

  function turnstileReady() {
    return !!(window.turnstile && typeof window.turnstile.render === 'function');
  }
  function loadTurnstile(cb) {
    if (turnstileReady()) { cb(); return; }
    var s = document.querySelector('script[data-ah-turnstile]');
    if (!s) {
      s = document.createElement('script');
      s.src = TURNSTILE_SRC; s.async = true; s.defer = true;
      s.setAttribute('data-ah-turnstile', '1');
      document.head.appendChild(s);
    }
    s.addEventListener('load', function () { if (turnstileReady()) cb(); });
    var tries = 0;
    (function wait() {
      if (turnstileReady()) { cb(); return; }
      if (++tries > 40) return;              /* ~6s, then the slot stays empty */
      setTimeout(wait, 150);
    })();
  }
  function mountTurnstile(panel, langCode) {
    var slot = panel.querySelector('.ah-turnstile');
    if (!slot) return;
    slot.setAttribute('data-sitekey', TURNSTILE_SITEKEY);
    loadTurnstile(function () {
      if (!turnstileReady() || slot._ahMounted) return;
      try {
        /* this Turnstile build returns no widget id, so the slot keeps its own flag
           and the token is read without an id (one widget per panel) */
        slot._ahWidget = window.turnstile.render(slot, {
          sitekey: TURNSTILE_SITEKEY,
          theme: 'dark',
          size: 'flexible',
          language: langCode
        });
        slot._ahMounted = true;
      } catch (e) {}
    });
  }
  function hasTurnstileWidget(panel) {
    var slot = panel && panel.querySelector('.ah-turnstile');
    if (!slot || !turnstileReady()) return false;
    return !!(slot._ahMounted || slot.querySelector('input[name="cf-turnstile-response"]'));
  }
  function turnstileToken(panel) {
    var slot = panel && panel.querySelector('.ah-turnstile');
    if (!slot || !turnstileReady()) return '';
    try {
      return (slot._ahWidget != null ? window.turnstile.getResponse(slot._ahWidget)
                                    : window.turnstile.getResponse()) || '';
    } catch (e) { return ''; }
  }
  function resetTurnstile(panel) {
    var slot = panel && panel.querySelector('.ah-turnstile');
    if (!slot || !turnstileReady()) return;
    try {
      if (slot._ahWidget != null) window.turnstile.reset(slot._ahWidget);
      else window.turnstile.reset();
    } catch (e) {}
  }

  /* ---------- answer formatting (no HTML from the model is trusted) ---------- */
  function inline(node, text) {
    var parts = String(text).split('**');
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      if (i % 2) { node.appendChild(el('strong', null, parts[i])); }
      else { node.appendChild(document.createTextNode(parts[i])); }
    }
    return node;
  }
  function body(text) {
    var wrap = el('div', 'ah-body');
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    var list = null, para = null;
    function flush() {
      if (para && para.textContent.trim()) wrap.appendChild(para);
      para = null;
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var bullet = /^\s*(?:[-*\u2022]|\d+[.)])\s+(.*)$/.exec(line);
      if (bullet) {
        flush();
        if (!list) { list = el('ul'); }
        list.appendChild(inline(el('li'), bullet[1]));
        continue;
      }
      if (list) { wrap.appendChild(list); list = null; }
      if (!line.trim()) { flush(); continue; }
      if (!para) para = el('p');
      else para.appendChild(document.createTextNode(' '));
      inline(para, line.trim());
    }
    if (list) wrap.appendChild(list);
    flush();
    return wrap;
  }
  function domain(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
  }
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? u : null; }

  /* ---------- panel ---------- */
  function buildPanel(langCode, opts) {
    var s = T[langCode], inline = !!(opts && opts.inline);
    var panel = el('div', 'ah-panel' + (inline ? ' ah-panel--page' : ''));
    panel.setAttribute('dir', s.dir);
    panel.setAttribute('lang', langCode);
    if (!inline) { panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); }
    panel.setAttribute('aria-label', 'Ask Horus');

    var head = el('div', 'ah-head');
    var mark = el('img', 'ah-mark');
    mark.src = MARK; mark.alt = ''; mark.width = 44; mark.height = 44;
    var ht = el('div', 'ah-headtext');
    ht.appendChild(el('h2', 'ah-title', 'Ask Horus'));
    ht.appendChild(el('div', 'ah-sub', s.sub));
    var sel = el('select', 'ah-lang');
    sel.setAttribute('aria-label', 'Language');
    LANGS.forEach(function (code) {
      var o = el('option', null, code.toUpperCase());
      o.value = code;
      if (code === langCode) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () {
      if (inline) { window.location.href = PAGE[sel.value]; return; }
      swap(sel.value);
    });
    var spacer = el('span', 'ah-spacer');
    head.appendChild(mark); head.appendChild(ht); head.appendChild(spacer); head.appendChild(sel);
    if (!inline) {
      var x = el('button', 'ah-iconbtn');
      x.type = 'button'; x.setAttribute('aria-label', s.close);
      x.appendChild(icon('close'));
      x.addEventListener('click', close);
      head.appendChild(x);
    }
    panel.appendChild(head);

    var log = el('div', 'ah-log');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');
    log.appendChild(el('div', 'ah-welcome', s.welcome));
    panel.appendChild(log);

    var form = el('form', 'ah-form');
    var input = el('input', 'ah-input');
    input.type = 'text'; input.placeholder = s.ph; input.setAttribute('aria-label', s.ph);
    input.setAttribute('autocomplete', 'off');
    var sendBtn = el('button', 'ah-send');
    sendBtn.type = 'submit'; sendBtn.setAttribute('aria-label', s.send);
    sendBtn.appendChild(icon('send'));
    /* the captcha slot sits above the question box, where the eye lands first */
    var tsSlot = el('div', 'ah-turnstile');
    tsSlot.setAttribute('data-sitekey', TURNSTILE_SITEKEY);
    panel.appendChild(tsSlot);

    form.appendChild(input); form.appendChild(sendBtn);
    panel.appendChild(form);

    var priv = el('p', 'ah-privacy', s.privacy);
    panel.appendChild(priv);

    var note = el('p', 'ah-note');
    panel.appendChild(note);

    var bottom = el('div', 'ah-bottom');
    var links = [
      { href: s.home, label: s.nav[0], ic: 'home' },
      { href: s.history, label: s.nav[1], ic: 'history' },
      { href: s.photography, label: s.nav[2], ic: 'photography' },
      { href: inline ? PAGE[langCode] : null, label: s.nav[3], ic: 'chat', on: true }
    ];
    links.forEach(function (l) {
      var a = el('a', l.on ? 'on' : null);
      a.href = l.href || '#';
      if (l.on) a.setAttribute('aria-current', 'page');
      a.appendChild(icon(l.ic));
      a.appendChild(el('span', null, l.label));
      if (!l.href) a.addEventListener('click', function (e) { e.preventDefault(); input.focus(); });
      bottom.appendChild(a);
    });
    panel.appendChild(bottom);

    /* ---- state ---- */
    var busy = false, lastQ = null, lastQEl = null;
    setTimeout(function () { mountTurnstile(panel, langCode); }, 0);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      ask(input.value.trim());
    });

    function clearWelcome() {
      var w = log.querySelector('.ah-welcome');
      if (w) w.remove();
    }

    function ask(q, isRetry) {
      if (!q || busy) return;
      lastQ = q;
      clearWelcome();
      /* a retry after a spent captcha token re-asks the same question: keep the
         bubble that is already there instead of printing it twice */
      if (!isRetry) {
        lastQEl = el('div', 'ah-q', q);
        log.appendChild(lastQEl);
        input.value = '';
      }
      busy = true; sendBtn.disabled = true;
      var th = el('div', 'ah-thinking');
      th.appendChild(el('i')); th.appendChild(el('i')); th.appendChild(el('i'));
      th.appendChild(el('span', null, s.thinking));
      log.appendChild(th);
      log.scrollTop = log.scrollHeight;

      /* the widget needs a moment after the panel opens: give it a few seconds
         before deciding the visitor has not finished the check */
      waitForToken(function (token) {
        if (token === null) {
          busy = false; sendBtn.disabled = false;
          th.remove();
          log.appendChild(el('div', 'ah-err', s.errCheck));
          log.scrollTop = log.scrollHeight;
          return;
        }
        sendRequest(q, token, isRetry, th);
      });

      function waitForToken(done) {
        var tries = 0;
        (function poll() {
          var token = turnstileToken(panel);
          if (token) { done(token); return; }
          /* no widget on the page (script blocked): send without a token and let
             the Worker answer; otherwise wait up to ~3s for the check to pass */
          if (!hasTurnstileWidget(panel)) { done(''); return; }
          if (++tries > 80) { done(null); return; }   /* up to ~12s: the managed check can take a few seconds */
          setTimeout(poll, 150);
        })();
      }

      function sendRequest(q, token, isRetry, th) {
      var ctrl = ('AbortController' in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ q: q, lang: langCode, turnstile: token }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        return r.text().then(function (t) { return { ok: r.ok, status: r.status, text: t }; });
      }).then(function (res) {
        clearTimeout(timer);
        var data = null;
        try { data = JSON.parse(res.text); } catch (e) {}
        th.remove();
        resetTurnstile(panel);
        if (res.ok && data && data.answer) { renderAnswer(data); }
        else if (res.status === 403 && data && String(data.error).toLowerCase() === 'captcha' && !isRetry) {
          /* the token was spent or stale: one more try, then stop */
          busy = false; sendBtn.disabled = false;
          setTimeout(function () { ask(q, true); }, 900);
        } else { renderError(res.status, data, q); }
      }).catch(function () {
        clearTimeout(timer);
        th.remove();
        resetTurnstile(panel);
        renderError(0, null, q);
      }).then(function () {
        busy = false; sendBtn.disabled = false;
        input.focus();
      });
      }
    }

    function renderAnswer(d) {
      var a = el('div', 'ah-a');
      var c = (d.confidence || '').toLowerCase();
      var word = s.conf[c] || (c ? c : '');
      if (word) {
        var conf = el('div', 'ah-conf');
        conf.appendChild(el('span', null, word));
        conf.appendChild(el('span', 'ah-dot'));
        a.appendChild(conf);
      }
      a.appendChild(body(d.answer));

      var srcs = (d.sources || []).filter(function (x) { return x && safeUrl(x.url); });
      /* the sources block is always present: an answer without a citation says so
         rather than looking as if it simply has no sources */
      var box = el('div', 'ah-src');
      box.appendChild(el('h4', null, s.sources));
      if (srcs.length) {
        var ol = el('ol');
        srcs.forEach(function (x) {
          var li = el('li');
          var link = el('a', null, x.title || domain(x.url));
          link.href = x.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
          li.appendChild(link);
          li.appendChild(el('span', 'ah-dom', domain(x.url)));
          ol.appendChild(li);
        });
        box.appendChild(ol);
      } else {
        box.appendChild(el('p', 'ah-nosrc', s.noSource));
      }
      a.appendChild(box);

      var meta = el('div', 'ah-meta');
      var copy = el('button', 'ah-copy', s.copy);
      copy.type = 'button';
      copy.addEventListener('click', function () {
        var text = d.answer + (srcs.length ? '\n\n' + s.sources + '\n' + srcs.map(function (x, i) {
          return (i + 1) + '. ' + (x.title || '') + ' ' + x.url;
        }).join('\n') : '');
        var done = function () {
          copy.textContent = s.copied;
          setTimeout(function () { copy.textContent = s.copy; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, done);
        } else {
          var ta = el('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          ta.remove(); done();
        }
      });
      meta.appendChild(copy);
      if (d.updatedAt) meta.appendChild(el('span', 'ah-updated', s.verified + ' ' + fmtDate(d.updatedAt)));
      a.appendChild(meta);
      log.appendChild(a);

      (d.followups || []).slice(0, 3).forEach(function (f) {
        var fu = el('div', 'ah-fu');
        var b = el('button', null, f);
        b.type = 'button';
        b.addEventListener('click', function () { ask(f); });
        fu.appendChild(b);
        log.appendChild(fu);
      });

      if (typeof d.remaining === 'number' && typeof d.limit === 'number') {
        note.textContent = s.left.replace('{n}', d.remaining).replace('{m}', d.limit);
      }
      /* start the reader at their own question, so the exchange reads in order */
      var anchor = lastQEl || a;
      log.scrollTop = Math.max(0, anchor.offsetTop - log.offsetTop - 6);
    }

    function fill(tpl, key, val) { return String(tpl || '').replace(key, val); }
    function fmtDate(v) {
      if (!v) return '';
      var d = new Date(v);
      if (isNaN(d.getTime())) return String(v);
      try { return d.toLocaleDateString(); } catch (e) { return String(v); }
    }
    function secondsLeft(d) {
      var n = d && (d.retryAfter || d.retry_after || d.retryIn || d.retry_in);
      n = parseInt(n, 10);
      return (n > 0) ? n : 60;
    }
    /* the reset moment: an ISO stamp, or a number of seconds from now */
    function resetTime(d) {
      var raw = d && (d.resetAt || d.resetsAt || d.reset || d.until || d.retryAt);
      if (raw != null && raw !== '') {
        var when = null;
        if (/^\d+$/.test(String(raw))) when = new Date(Date.now() + parseInt(raw, 10) * 1000);
        else when = new Date(raw);
        if (when && !isNaN(when.getTime())) {
          try { return when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) {}
        }
      }
      return s.soon;
    }

    /* status -> what the visitor reads. Only 502/504 offer a retry button. */
    function renderError(status, data, q) {
      var code = String((data && (data.error || data.code)) || '').toLowerCase();
      var scope = String((data && data.scope) || '').toLowerCase();
      var msg = s.errGeneric, retryable = false;
      if (!status) {
        msg = s.errNet;
      } else if (status === 403) {
        if (code === 'captcha') { msg = s.errCaptcha; resetTurnstile(); }
        else if (code === 'origin') { msg = s.errOrigin; }
      } else if (status === 429) {
        if (scope === 'minute') msg = fill(s.errMinute, '{n}', secondsLeft(data));
        else if (scope === 'visitor') msg = fill(s.errVisitor, '{time}', resetTime(data));
        else if (scope === 'global') msg = s.errGlobal;
        else if (code === 'busy') msg = fill(s.errBusy, '{time}', resetTime(data));
        else if (/quota|upstream/.test(code)) msg = fill(s.errBusy, '{time}', resetTime(data));
        else msg = fill(s.errBusy, '{time}', resetTime(data));
      } else if (status === 502 || status === 504) {
        msg = s.errUpstream;
        retryable = true;
      }
      var box = el('div', 'ah-err', msg);
      if (retryable) {
        var again = el('button', null, s.retry);
        again.type = 'button';
        again.addEventListener('click', function () { box.remove(); ask(q); });
        box.appendChild(document.createElement('br'));
        box.appendChild(again);
      }
      log.appendChild(box);
      log.scrollTop = log.scrollHeight;
    }

    function renderAnswer(d) {
      var a = el('div', 'ah-a');
      var c = (d.confidence || '').toLowerCase();
      var word = s.conf[c] || (c ? c : '');
      if (word) {
        var conf = el('div', 'ah-conf');
        conf.appendChild(el('span', null, word));
        conf.appendChild(el('span', 'ah-dot'));
        a.appendChild(conf);
      }
      a.appendChild(body(d.answer));

      var srcs = (d.sources || []).filter(function (x) { return x && safeUrl(x.url); });
      /* the sources block is always present: an answer without a citation says so
         rather than looking as if it simply has no sources */
      var box = el('div', 'ah-src');
      box.appendChild(el('h4', null, s.sources));
      if (srcs.length) {
        var ol = el('ol');
        srcs.forEach(function (x) {
          var li = el('li');
          var link = el('a', null, x.title || domain(x.url));
          link.href = x.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
          li.appendChild(link);
          li.appendChild(el('span', 'ah-dom', domain(x.url)));
          ol.appendChild(li);
        });
        box.appendChild(ol);
      } else {
        box.appendChild(el('p', 'ah-nosrc', s.noSource));
      }
      a.appendChild(box);

      var meta = el('div', 'ah-meta');
      var copy = el('button', 'ah-copy', s.copy);
      copy.type = 'button';
      copy.addEventListener('click', function () {
        var text = d.answer + (srcs.length ? '\n\n' + s.sources + '\n' + srcs.map(function (x, i) {
          return (i + 1) + '. ' + (x.title || '') + ' ' + x.url;
        }).join('\n') : '');
        var done = function () {
          copy.textContent = s.copied;
          setTimeout(function () { copy.textContent = s.copy; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, done);
        } else {
          var ta = el('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          ta.remove(); done();
        }
      });
      meta.appendChild(copy);
      if (d.updatedAt) meta.appendChild(el('span', 'ah-updated', s.verified + ' ' + fmtDate(d.updatedAt)));
      a.appendChild(meta);
      log.appendChild(a);

      (d.followups || []).slice(0, 3).forEach(function (f) {
        var fu = el('div', 'ah-fu');
        var b = el('button', null, f);
        b.type = 'button';
        b.addEventListener('click', function () { ask(f); });
        fu.appendChild(b);
        log.appendChild(fu);
      });

      if (typeof d.remaining === 'number' && typeof d.limit === 'number') {
        note.textContent = s.left.replace('{n}', d.remaining).replace('{m}', d.limit);
      }
      /* start the reader at their own question, so the exchange reads in order */
      var anchor = lastQEl || a;
      log.scrollTop = Math.max(0, anchor.offsetTop - log.offsetTop - 6);
    }

    function renderError(status, data, q) {
      var code = (data && (data.error || data.code)) || '';
      var msg = s.errGeneric;
      if (!status) msg = s.errNet;
      else if (status === 429) msg = s.errLimit;
      else if (status === 503) msg = s.errBusy;
      else if (/limit/i.test(code)) msg = s.errLimit;
      else if (/quota|busy|overload/i.test(code)) msg = s.errBusy;
      var box = el('div', 'ah-err', msg);
      var again = el('button', null, s.retry);
      again.type = 'button';
      again.addEventListener('click', function () { box.remove(); ask(q); });
      box.appendChild(document.createElement('br'));
      box.appendChild(again);
      log.appendChild(box);
      log.scrollTop = log.scrollHeight;
    }

    if (opts && opts.q) {
      input.value = opts.q;
      if (opts.send) ask(opts.q);
    }
    panel._ah = { input: input, ask: ask, log: log };
    return panel;
  }

  /* ---------- overlay shell ---------- */
  var overlay = null;

  function swap(langCode) {
    if (!overlay) return;
    var fresh = buildPanel(langCode, { inline: false });
    overlay.replaceChild(fresh, overlay.firstChild);
    overlay._lang = langCode;
    fresh._ah.input.focus();
  }

  function open(langCode, opts) {
    if (!overlay) {
      overlay = el('div', 'ah-overlay');
      overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
      document.body.appendChild(overlay);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && overlay && overlay.classList.contains('open')) close();
      });
    }
    var lc = langCode || overlay._lang || siteLang();
    var fresh = buildPanel(lc, { inline: false, q: opts && opts.q, send: opts && opts.send });
    if (overlay.firstChild) overlay.replaceChild(fresh, overlay.firstChild);
    else overlay.appendChild(fresh);
    overlay._lang = lc;
    overlay.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { fresh._ah.input.focus(); }, 60);
    return fresh;
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.documentElement.style.overflow = '';
  }

  /* ---------- nav entry, next to the other menu items ---------- */
  function injectNav() {
    var lc = siteLang();
    var s = T[lc];
    var targets = document.querySelectorAll('.nav, .mobile-nav');
    Array.prototype.forEach.call(targets, function (nav) {
      if (nav.querySelector('.ah-navlink')) return;
      /* pages carry the entry in their own HTML: use that link, do not add a second */
      var a = nav.querySelector('a.nav-ask');
      if (!a) {
        a = el('a', 'ah-navlink');
        a.href = PAGE[lc];
        var img = el('img', 'ah-navicon');
        img.src = ICON; img.alt = ''; img.width = 22; img.height = 22;
        a.appendChild(img);
        a.appendChild(el('span', null, 'Ask Horus'));
        nav.appendChild(a);
      }
      a.setAttribute('aria-label', 'Ask Horus');
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        open(lc);
        var mn = document.getElementById('mobile-nav');
        if (mn) mn.classList.remove('open');
      });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    var host = document.querySelector('[data-ah-inline]');
    if (host) {
      var lc = lang(host.getAttribute('data-ah-lang') || siteLang());
      var hp = new URLSearchParams(window.location.search);
      host.appendChild(buildPanel(lc, {
        inline: true,
        q: hp.get('q') || '',
        send: hp.get('send') === '1'
      }));
      return;
    }
    injectNav();
    var params = new URLSearchParams(window.location.search);
    if (params.get('ask') === '1' || window.location.hash === '#ask') {
      open(siteLang(), { q: params.get('q') || '', send: params.get('send') === '1' });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.AskHorus = { open: open, close: close };
})();
