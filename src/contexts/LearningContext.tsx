import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { mockCourses, MockCourse } from '@/data/courses';

export type ActivityLog = {
  day: string;
  hours: number;
};

export type CourseProgress = {
  id: string;
  progress: number;
  status: 'all' | 'in_progress' | 'completed' | 'recommended';
  startedAt: string;
  completedAt?: string;
  hoursSpent: number;
};

export type UserInterest = {
  name: string;
  value: number;
  category: string;
};

interface LearningContextType {
  enrolledCourses: CourseProgress[];
  interests: UserInterest[];
  activityLogs: ActivityLog[];
  enrollCourse: (courseId: string) => void;
  updateProgress: (courseId: string, progress: number, hoursToAdd?: number) => void;
  getCourseData: (courseId: string) => MockCourse | undefined;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

// Initial interests based on course categories
const DEFAULT_INTERESTS: UserInterest[] = [
  { name: 'Web Dev', value: 35, category: 'web-development' },
  { name: 'AI/ML', value: 25, category: 'ai-ml' },
  { name: 'Data Science', value: 15, category: 'data-science' },
  { name: 'Business', value: 10, category: 'business' },
  { name: 'Finance', value: 10, category: 'finance' },
  { name: 'Design', value: 5, category: 'design' },
];

const DEFAULT_ACTIVITY: ActivityLog[] = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 1.8 },
  { day: 'Wed', hours: 3.2 },
  { day: 'Thu', hours: 0.5 },
  { day: 'Fri', hours: 2.0 },
  { day: 'Sat', hours: 4.1 },
  { day: 'Sun', hours: 3.0 },
];

export const LearningProvider = ({ children }: { children: ReactNode }) => {
  const [enrolledCourses, setEnrolledCourses] = useState<CourseProgress[]>(() => {
    const saved = localStorage.getItem('enrolledCourses');
    return saved ? JSON.parse(saved) : [
      { id: 'ds-dev-1', progress: 45, status: 'in_progress', startedAt: '2026-03-20', hoursSpent: 12.5 },
      { id: 'ds-dev-2', progress: 20, status: 'in_progress', startedAt: '2026-03-22', hoursSpent: 4.6 },
      { id: '1', progress: 100, status: 'completed', startedAt: '2026-02-01', completedAt: '2026-03-15', hoursSpent: 40 },
    ];
  });

  const [interests] = useState<UserInterest[]>(DEFAULT_INTERESTS);
  const [activityLogs] = useState<ActivityLog[]>(DEFAULT_ACTIVITY);

  useEffect(() => {
    localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
  }, [enrolledCourses]);

  const enrollCourse = (courseId: string) => {
    if (enrolledCourses.find(c => c.id === courseId)) return;
    
    const newEnrollment: CourseProgress = {
      id: courseId,
      progress: 0,
      status: 'in_progress',
      startedAt: new Date().toISOString().split('T')[0],
      hoursSpent: 0
    };
    setEnrolledCourses([...enrolledCourses, newEnrollment]);
  };

  const updateProgress = (courseId: string, progress: number, hoursToAdd: number = 0) => {
    setEnrolledCourses(prev => prev.map(c => {
      if (c.id === courseId) {
        const isCompleted = progress >= 100;
        return {
          ...c,
          progress,
          hoursSpent: c.hoursSpent + hoursToAdd,
          status: isCompleted ? 'completed' : 'in_progress',
          completedAt: isCompleted ? new Date().toISOString().split('T')[0] : c.completedAt
        };
      }
      return c;
    }));
  };

  const getCourseData = (courseId: string) => {
    return mockCourses.find(c => c.id === courseId);
  };

  return (
    <LearningContext.Provider value={{ enrolledCourses, interests, activityLogs, enrollCourse, updateProgress, getCourseData }}>
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const context = useContext(LearningContext);
  if (!context) throw new Error('useLearning must be used within LearningProvider');
  return context;
};
