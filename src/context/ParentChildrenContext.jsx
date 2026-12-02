import React, { createContext, useContext } from 'react';
import { useSession } from './SessionContext';
import { useResource } from '../hooks/useResource';

const ParentChildrenContext = createContext(null);

export function ParentChildrenProvider({ children }) {
  const { user, api } = useSession();
  return <ParentChildrenState key={`${user?.id}:${user?.role}`} user={user} api={api}>{children}</ParentChildrenState>;
}

function ParentChildrenState({ children, user, api }) {
  const resource = useResource(() => user?.role === 'parent' ? api.children(user.id) : null, `${user?.id}:parent-children`);
  const linkedChildren = Array.isArray(resource.data?.children) ? resource.data.children : [];
  return <ParentChildrenContext.Provider value={{ resource, linkedChildren }}>{children}</ParentChildrenContext.Provider>;
}

export const useParentChildren = () => useContext(ParentChildrenContext);
