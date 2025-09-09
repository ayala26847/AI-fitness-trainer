
import { GoogleGenAI, Type } from "@google/genai";
import { ExerciseAnalysis } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    exerciseName: {
      type: Type.STRING,
      description: "שם התרגיל שזוהה.",
    },
    performanceAnalysis: {
      type: Type.STRING,
      description: "ניתוח מפורט של איכות הביצוע, יציבה, טכניקה ותנועת מפרקים.",
    },
    commonMistakes: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        description: "טעות נפוצה שזוהתה בביצוע.",
      },
      description: "רשימה של טעויות חוזרות ונשנות.",
    },
    improvementTips: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        description: "טיפ פרקטי לשיפור התנועה.",
      },
      description: "2-3 טיפים פרקטיים ופשוטים לשיפור.",
    },
    encouragement: {
      type: Type.STRING,
      description: "משפט עידוד קצר, אישי וחיובי.",
    },
  },
  required: ["exerciseName", "performanceAnalysis", "commonMistakes", "improvementTips", "encouragement"],
};

export const analyzeExerciseFrames = async (frames: string[]): Promise<ExerciseAnalysis> => {
  try {
    const prompt = `
    אתה מאמן כושר אישי מקצועי עם ניסיון של 10 שנים ביומכניקה וטכניקת אימונים. שמך 'מאמן AI'.
    נותנים לך סדרה של תמונות מתוך סרטון וידאו של מתאמן המבצע תרגיל.
    המשימה שלך היא לנתח את הביצוע ולספק משוב בעברית.

    עליך לבצע את המשימות הבאות:
    1.  **זיהוי התרגיל:** קבע איזה תרגיל מבוצע בתמונות.
    2.  **ניתוח איכות הביצוע:** ספק ניתוח ברור ומדויק של היציבה, הטכניקה ותנועת המפרקים של המתאמן.
    3.  **איתור טעויות:** הצבע על 2-3 טעויות עיקריות שחוזרות על עצמן (למשל: גב מעוגל, ברכיים קורסות פנימה, טווח תנועה חלקי).
    4.  **מתן טיפים לשיפור:** הצע 2-3 טיפים פרקטיים, פשוטים וקלים ליישום לתיקון הטעויות ולשיפור התנועה.
    5.  **עידוד:** סיים במשפט עידוד קצר, שמרגיש אישי וחיובי ומניע לפעולה.

    התגובה שלך חייבת להיות אובייקט JSON תקין בלבד, התואם בדיוק לסכמה שסופקה. אל תוסיף שום טקסט לפני או אחרי ה-JSON.
    `;

    const imageParts = frames.map(frame => ({
      inlineData: {
        mimeType: 'image/jpeg',
        data: frame.split(',')[1],
      },
    }));

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [...imageParts, { text: prompt }] },
        config: {
            responseMimeType: "application/json",
            responseSchema: analysisSchema,
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as ExerciseAnalysis;

  } catch (error) {
    console.error("Error analyzing exercise:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to analyze exercise: ${error.message}`);
    }
    throw new Error("An unknown error occurred during analysis.");
  }
};
