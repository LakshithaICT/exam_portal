"use client";

import {
 createContext,
 useContext,
 useReducer,
 useCallback,
 type ReactNode,
} from "react";
import { exams, type Exam, type Question } from "@/data/examData";

type AnswerMap = Record<number, string | string[]>;

export interface ProctorFlag {
 id: string;
 type: string;
 message: string;
 timestamp: number;
 severity: "low" | "medium" | "high" | "critical";
}

interface ExamState {
 currentExam: Exam | null;
 currentSectionIndex: number;
 currentQuestionIndex: number;
 answers: AnswerMap;
 flaggedQuestions: number[];
 startTime: number | null;
 endTime: number | null;
 isCompleted: boolean;
 proctorFlags: ProctorFlag[];
}

type ExamAction =
 | { type: "START_EXAM"; examId: string }
 | { type: "ANSWER_QUESTION"; questionId: number; answer: string | string[] }
 | { type: "TOGGLE_FLAG"; questionId: number }
 | { type: "SET_SECTION"; index: number }
 | { type: "SET_QUESTION"; index: number }
 | { type: "NEXT_QUESTION" }
 | { type: "PREV_QUESTION" }
 | { type: "COMPLETE_EXAM" }
 | { type: "ADD_PROCTOR_FLAG"; flag: ProctorFlag }
 | { type: "RESET" };

function getInitialState(): ExamState {
 return {
 currentExam: null,
 currentSectionIndex: 0,
 currentQuestionIndex: 0,
 answers: {},
 flaggedQuestions: [],
 startTime: null,
 endTime: null,
 isCompleted: false,
 proctorFlags: [],
 };
}

function calculateScore(exam: Exam, answers: AnswerMap): number {
 let correct = 0;
 let total = 0;

 for (const section of exam.sections) {
 for (const q of section.questions) {
 total++;
 const userAnswer = answers[q.id];
 if (!userAnswer) continue;

 if (Array.isArray(q.correctAnswer)) {
 if (
 Array.isArray(userAnswer) &&
 q.correctAnswer.length === userAnswer.length &&
 q.correctAnswer.every((a) => userAnswer.includes(a))
 ) {
 correct++;
 }
 } else {
 if (userAnswer === q.correctAnswer) {
 correct++;
 }
 }
 }
 }

 return Math.round((correct / total) * 100);
}

function examReducer(state: ExamState, action: ExamAction): ExamState {
 switch (action.type) {
 case "START_EXAM": {
 const exam = exams.find((e) => e.id === action.examId);
 if (!exam) return state;
 return {
 ...state,
 currentExam: exam,
 currentSectionIndex: 0,
 currentQuestionIndex: 0,
 answers: {},
 flaggedQuestions: [],
 startTime: Date.now(),
 endTime: null,
 isCompleted: false,
 };
 }
 case "ANSWER_QUESTION":
 return {
 ...state,
 answers: { ...state.answers, [action.questionId]: action.answer },
 };
 case "TOGGLE_FLAG": {
 const flagged = state.flaggedQuestions.includes(action.questionId)
 ? state.flaggedQuestions.filter((id) => id !== action.questionId)
 : [...state.flaggedQuestions, action.questionId];
 return { ...state, flaggedQuestions: flagged };
 }
 case "SET_SECTION":
 return { ...state, currentSectionIndex: action.index, currentQuestionIndex: 0 };
 case "SET_QUESTION":
 return { ...state, currentQuestionIndex: action.index };
 case "NEXT_QUESTION":
 return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1 };
 case "PREV_QUESTION":
 return { ...state, currentQuestionIndex: Math.max(0, state.currentQuestionIndex - 1) };
 case "COMPLETE_EXAM":
 return { ...state, endTime: Date.now(), isCompleted: true };
 case "ADD_PROCTOR_FLAG":
 return { ...state, proctorFlags: [...state.proctorFlags, action.flag] };
 case "RESET":
 return getInitialState();
 default:
 return state;
 }
}

interface ExamContextValue {
 state: ExamState;
 startExam: (examId: string) => void;
 answerQuestion: (questionId: number, answer: string | string[]) => void;
 toggleFlag: (questionId: number) => void;
 setSection: (index: number) => void;
 setQuestion: (index: number) => void;
 nextQuestion: () => void;
 prevQuestion: () => void;
 completeExam: () => void;
 addProctorFlag: (flag: ProctorFlag) => void;
 reset: () => void;
 getCurrentQuestion: () => Question | null;
 getCurrentSectionQuestions: () => Question[];
 getScore: () => number;
 getTimeRemaining: () => number;
}

const ExamContext = createContext<ExamContextValue | null>(null);

export function ExamProvider({ children }: { children: ReactNode }) {
 const [state, dispatch] = useReducer(examReducer, null, getInitialState);

 const startExam = useCallback((examId: string) => {
 dispatch({ type: "START_EXAM", examId });
 }, []);

 const answerQuestion = useCallback(
 (questionId: number, answer: string | string[]) => {
 dispatch({ type: "ANSWER_QUESTION", questionId, answer });
 },
 []
 );

 const toggleFlag = useCallback((questionId: number) => {
 dispatch({ type: "TOGGLE_FLAG", questionId });
 }, []);

 const setSection = useCallback((index: number) => {
 dispatch({ type: "SET_SECTION", index });
 }, []);

 const setQuestion = useCallback((index: number) => {
 dispatch({ type: "SET_QUESTION", index });
 }, []);

 const nextQuestion = useCallback(() => {
 dispatch({ type: "NEXT_QUESTION" });
 }, []);

 const prevQuestion = useCallback(() => {
 dispatch({ type: "PREV_QUESTION" });
 }, []);

 const completeExam = useCallback(() => {
 dispatch({ type: "COMPLETE_EXAM" });
 }, []);

 const addProctorFlag = useCallback((flag: ProctorFlag) => {
 dispatch({ type: "ADD_PROCTOR_FLAG", flag });
 }, []);

 const reset = useCallback(() => {
 dispatch({ type: "RESET" });
 }, []);

 const getCurrentQuestion = useCallback((): Question | null => {
 if (!state.currentExam) return null;
 const section = state.currentExam.sections[state.currentSectionIndex];
 if (!section) return null;
 return section.questions[state.currentQuestionIndex] ?? null;
 }, [state.currentExam, state.currentSectionIndex, state.currentQuestionIndex]);

 const getCurrentSectionQuestions = useCallback((): Question[] => {
 if (!state.currentExam) return [];
 const section = state.currentExam.sections[state.currentSectionIndex];
 return section?.questions ?? [];
 }, [state.currentExam, state.currentSectionIndex]);

 const getScore = useCallback((): number => {
 if (!state.currentExam) return 0;
 return calculateScore(state.currentExam, state.answers);
 }, [state.currentExam, state.answers]);

 const getTimeRemaining = useCallback((): number => {
 if (!state.currentExam || !state.startTime) return 0;
 const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
 return Math.max(0, state.currentExam.duration - elapsed);
 }, [state.currentExam, state.startTime]);

 return (
 <ExamContext.Provider
 value={{
 state,
 startExam,
 answerQuestion,
 toggleFlag,
 setSection,
 setQuestion,
 nextQuestion,
 prevQuestion,
 completeExam,
 addProctorFlag,
 reset,
 getCurrentQuestion,
 getCurrentSectionQuestions,
 getScore,
 getTimeRemaining,
 }}
 >
 {children}
 </ExamContext.Provider>
 );
}

export function useExam(): ExamContextValue {
 const ctx = useContext(ExamContext);
 if (!ctx) throw new Error("useExam must be used within ExamProvider");
 return ctx;
}
