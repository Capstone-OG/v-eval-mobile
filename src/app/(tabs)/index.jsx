import React from 'react';
import { useSession } from '../../context/SessionContext';
import StudentProgressScreen from '../../screens/student/StudentProgressScreen';
import ParentChildrenScreen from '../../screens/parent/ParentChildrenScreen';

export default function ProgressRoute() {
  const { user } = useSession();
  return user.role === 'parent' ? <ParentChildrenScreen /> : <StudentProgressScreen />;
}
