import { useEffect, useState } from 'react';
import './App.css';
import gameRegistry from './games/gameRegistry';

const titleWords = ['החג', 'של', 'החגים'];

const studentPrompt = `צור עבורי משחק דפדפן בהתאם לתיאור שאכתוב בסוף ההוראה.

דרישות חובה:

1. המשחק ייכתב באמצעות HTML, CSS ו-JavaScript רגילים בלבד.
2. כל הקוד חייב להופיע בקובץ יחיד בשם index.html.
3. יש להכניס את כל קוד ה-CSS בתוך תגית <style> בקובץ.
4. יש להכניס את כל קוד ה-JavaScript בתוך תגית <script> בקובץ.
5. אין להשתמש ב-React, ב-npm, בשרת, בספריות חיצוניות או בקבצים נוספים.
6. המשחק חייב לפעול כאשר שומרים את הקוד כ-index.html ופותחים אותו ישירות בדפדפן.
7. המשחק צריך להיות מותאם למסך מחשב ולטלפון נייד.
8. יש להוסיף הוראות משחק ברורות, משוב לשחקן וכפתור להתחלת משחק חדש.
9. יש לוודא שאפשר להשתמש במשחק גם באמצעות מקלדת, ככל שהדבר מתאים לסוג המשחק.
10. אין להשתמש בתמונות, בגופנים או בצלילים שמגיעים מכתובות אינטרנט חיצוניות. ניתן להשתמש בצורות CSS או ב-SVG המוטמע ישירות בתוך ה-HTML.
11. החזר את הקוד המלא בתוך בלוק קוד אחד בלבד, בלי לפצל אותו למספר קבצים.

המשחק שאני רוצה ליצור הוא:
[כתבו כאן תיאור מפורט של המשחק]`;

function App({ gameComponents = gameRegistry }) {
  const [activeGame, setActiveGame] = useState(null);
  const [showGameMessage, setShowGameMessage] = useState(false);
  const [copyStatus, setCopyStatus] = useState('idle');
  const [showTitleHint, setShowTitleHint] = useState(true);
  let gameNumber = 0;

  useEffect(() => {
    if (!activeGame || !showGameMessage) {
      return undefined;
    }

    const messageTimer = window.setTimeout(() => {
      setShowGameMessage(false);
    }, 15000);

    return () => window.clearTimeout(messageTimer);
  }, [activeGame, showGameMessage]);

  useEffect(() => {
    if (copyStatus === 'idle') {
      return undefined;
    }

    const feedbackTimer = window.setTimeout(() => {
      setCopyStatus('idle');
    }, 2500);

    return () => window.clearTimeout(feedbackTimer);
  }, [copyStatus]);

  useEffect(() => {
    if (!showTitleHint) {
      return undefined;
    }

    const hintTimer = window.setTimeout(() => {
      setShowTitleHint(false);
    }, 7200);

    return () => window.clearTimeout(hintTimer);
  }, [showTitleHint]);

  const openGame = (number) => {
    setActiveGame(number);
    setShowGameMessage(!gameComponents[number]);
    setCopyStatus('idle');
  };

  const returnHome = () => {
    setActiveGame(null);
    setShowGameMessage(false);
    setCopyStatus('idle');
  };

  const copyPromptWithFallback = () => {
    const textArea = document.createElement('textarea');
    textArea.value = studentPrompt;
    textArea.setAttribute('readonly', '');
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textArea);

    if (!copied) {
      throw new Error('Copy command failed');
    }
  };

  const copyStudentPrompt = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(studentPrompt);
      } else {
        copyPromptWithFallback();
      }
      setCopyStatus('success');
    } catch {
      try {
        copyPromptWithFallback();
        setCopyStatus('success');
      } catch {
        setCopyStatus('error');
      }
    }
  };

  if (activeGame) {
    const ActiveGameComponent = gameComponents[activeGame];

    return (
      <main className="game-page" dir="rtl">
        <div className="game-page__shade" aria-hidden="true" />

        <section className="game-screen" aria-labelledby="game-page-title">
          <h1 id="game-page-title" className="screen-reader-only">
            עמוד משחק
          </h1>

          <button
            className="back-button"
            type="button"
            onClick={returnHome}
            aria-label="חזרה למסך הראשי"
            autoFocus
          >
            <span aria-hidden="true">&lt;&lt;</span>
            <span>חזור</span>
          </button>

          {ActiveGameComponent ? (
            <div className="game-component-host" data-game-id={activeGame}>
              <ActiveGameComponent />
            </div>
          ) : (
            <div
              className="game-slot"
              data-game-id={activeGame}
              aria-label="אזור המשחק"
            >
              {showGameMessage && (
                <button
                  className="game-placeholder"
                  type="button"
                  onClick={() => setShowGameMessage(false)}
                  aria-label="המשחק יתווסף בקרוב. לחיצה לסגירה"
                >
                  <span role="status" aria-live="polite">
                    המשחק יתווסף בקרוב
                  </span>
                </button>
              )}

              <section
                className="student-instructions"
                aria-labelledby="student-instructions-title"
              >
                <div className="student-instructions__header">
                  <h2 id="student-instructions-title">תלמידים יקרים,</h2>
                  <button
                    className="copy-prompt-button"
                    type="button"
                    onClick={copyStudentPrompt}
                    aria-label="העתקת הפרומפט ללוח ההעתקה"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      width="20"
                      height="20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="9" y="9" width="11" height="11" rx="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <span aria-live="polite">
                      {copyStatus === 'success'
                        ? 'הועתק!'
                        : copyStatus === 'error'
                          ? 'ההעתקה נכשלה'
                          : 'העתק פרומפט'}
                    </span>
                  </button>
                </div>
                <p>
                  העתיקו את ההוראה הבאה והדביקו אותה כפרומפט בכלי AI
                  שתבחרו. בסוף ההוראה החליפו את הטקסט שבסוגריים בתיאור
                  מפורט של המשחק שתרצו ליצור.
                </p>

                <pre className="student-prompt">
                  <code>{studentPrompt}</code>
                </pre>
              </section>
            </div>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="festival-page" dir="rtl">
      <div className="festival-page__shade" aria-hidden="true" />

      <section className="hero" aria-labelledby="festival-title">
        <h1
          id="festival-title"
          className="interactive-title"
          aria-label="החג של החגים"
        >
          {titleWords.map((word, wordIndex) => (
            <span className="interactive-title__group" key={word}>
              <span className="interactive-title__word">
                {[...word].map((letter, letterIndex) => {
                  gameNumber += 1;
                  const currentGame = gameNumber;

                  return (
                    <button
                      className="letter-button"
                      type="button"
                      key={`${word}-${letterIndex}`}
                      style={{
                        '--letter-delay': `${260 + (currentGame - 1) * 105}ms`,
                      }}
                      aria-label={`פתיחת משחק ${currentGame}, האות ${letter}`}
                      onClick={() => openGame(currentGame)}
                    >
                      {letter}
                    </button>
                  );
                })}
              </span>
              {wordIndex === 0 && (
                <span
                  className="interactive-title__desktop-break"
                  aria-hidden="true"
                />
              )}
            </span>
          ))}
        </h1>

        {showTitleHint && (
          <p className="title-hint">עשרה משחקים מסתתרים באותיות ✨</p>
        )}

        <p className="screen-reader-only">
          כל אות בכותרת פותחת משחק אחר.
        </p>
      </section>
    </main>
  );
}

export default App;
