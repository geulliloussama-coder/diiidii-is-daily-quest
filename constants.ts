
import { DailyTask } from './types';

export const APP_NAME = "Diiidii Daily Quest";
export const PENALTY_DURATION_MINUTES = 10;
export const LOVE_MESSAGE = "i love you benti dalo3tii";
export const FINAL_SUCCESS_MESSAGE = "from your lovely husband oussi kmaltihooooooooom nmot 3liiiiik benti dalo3tiiiiiiiiiiii ❤️";

export const PUNISHMENT_TASKS = [
  "شرب كأس ماء ببطء وهدوء 💧",
  "قراءة صفحة واحدة من كتابك المفضل 📖",
  "أخذ 5 أنفاس عميقة بتركيز 🧘‍♀️",
  "القيام بتمارين تمدد بسيطة لمدة دقيقة 🤸‍♀️",
  "ترتيب مكتبك أو مكان جلوسك الحالي ✨",
  "كتابة 3 أشياء أنتِ ممتنة لها اليوم 📝"
];

export const FIXED_DAILY_TASKS: DailyTask[] = [
  {
    id: 't1',
    title: 'reading Quran & Prayer',
    description: 'ابدئي يومك بالاتصال الروحي والهدوء.',
    startTime: '05:30',
    endTime: '06:15',
  },
  {
    id: 't2',
    title: 'Healthy Breakfast',
    description: 'تغذية جيدة لبداية يوم مليء بالطاقة.',
    startTime: '06:30',
    endTime: '07:15',
  },
  {
    id: 't3',
    title: 'Deep Study Session',
    description: 'تركيز كامل على هدفك التعليمي الأساسي.',
    startTime: '09:00',
    endTime: '11:00',
  },
  {
    id: 't4',
    title: 'Light Exercise / Stretch',
    description: 'حافظي على نشاط جسمك وحيويته.',
    startTime: '11:30',
    endTime: '12:00',
  },
  {
    id: 't5',
    title: 'Lunch & Rest',
    description: 'وقت الراحة وتجديد الطاقة لفترة المساء.',
    startTime: '13:00',
    endTime: '14:00',
  },
  {
    id: 't6',
    title: 'Productivity Blocks',
    description: 'إنجاز المهام المعلقة أو العمل الإبداعي.',
    startTime: '14:30',
    endTime: '16:30',
  },
  {
    id: 't7',
    title: 'Reading Time',
    description: 'قراءة 10 صفحات على الأقل من كتاب مفيد.',
    startTime: '19:00',
    endTime: '19:50',
  },
  {
    id: 't8',
    title: 'Skincare & Planning',
    description: 'العناية بالنفس والتخطيط ليوم غد.',
    startTime: '21:00',
    endTime: '22:00',
  }
];
